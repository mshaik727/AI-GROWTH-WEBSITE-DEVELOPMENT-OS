#!/usr/bin/env python3
"""Local, zero-provider-fee query adapters for Overture Maps and FSQ OS Places.

Bind to loopback only. The service never persists dataset rows or credentials.
"""
from __future__ import annotations

import json
import logging
import math
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

HOST = os.getenv("DATASET_ADAPTER_HOST", "127.0.0.1")
PORT = int(os.getenv("DATASET_ADAPTER_PORT", "3002"))
MAX_BODY_BYTES = 64 * 1024
MAX_RADIUS_METERS = 50_000
MAX_LIMIT = 100
DEFAULT_OVERTURE_RELEASE = "2026-12-16.0"
FSQ_CATALOG_ENDPOINT = "https://catalog.h3-hub.foursquare.com/iceberg"
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO").upper(), format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("dataset-adapter")


class RequestError(ValueError):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


def duckdb_connection():
    try:
        import duckdb
    except ImportError as exc:
        raise RuntimeError("DuckDB is not installed. Run pip install -r requirements.txt.") from exc
    connection = duckdb.connect(":memory:")
    connection.execute("SET threads = 2")
    connection.execute("SET enable_progress_bar = false")
    return connection


def validate_payload(payload: Any) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise RequestError("Request body must be a JSON object.")
    try:
        latitude = float(payload["latitude"])
        longitude = float(payload["longitude"])
        radius = int(payload.get("radius_meters", 5000))
        limit = int(payload.get("limit", 20))
    except (KeyError, TypeError, ValueError):
        raise RequestError("latitude, longitude, radius_meters and limit must be valid numbers.")
    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        raise RequestError("latitude or longitude is outside its valid range.")
    if not 50 <= radius <= MAX_RADIUS_METERS:
        raise RequestError("radius_meters must be between 50 and 50000.")
    if not 1 <= limit <= MAX_LIMIT:
        raise RequestError("limit must be between 1 and 100.")
    city = str(payload.get("city") or "").strip()[:100]
    country = str(payload.get("country") or "India").strip()[:80]
    category = str(payload.get("category") or "").strip()[:80]
    search_term = str(payload.get("search_term") or "").strip()[:100]
    if search_term.lower() in {"business", "all", "any", "*"}:
        search_term = ""
    if not search_term and category.lower() not in {"business", "all", "any", "*"}:
        search_term = category
    lat_delta = radius / 111_320.0
    lon_scale = max(0.01, abs(math.cos(math.radians(latitude))))
    lon_delta = min(180.0, radius / (111_320.0 * lon_scale))
    return {
        "latitude": latitude, "longitude": longitude, "radius_meters": radius,
        "limit": limit, "city": city, "country": country,
        "search_term": search_term, "south": max(-90.0, latitude - lat_delta),
        "north": min(90.0, latitude + lat_delta),
        "west": max(-180.0, longitude - lon_delta),
        "east": min(180.0, longitude + lon_delta),
    }


def country_code(country: str) -> str | None:
    value = country.strip().lower()
    return {"india": "IN", "united states": "US", "usa": "US", "united kingdom": "GB",
            "canada": "CA", "australia": "AU"}.get(value)


def rows_as_dicts(cursor, names: list[str]) -> list[dict[str, Any]]:
    result = []
    for row in cursor.fetchall():
        result.append({name: value for name, value in zip(names, row)})
    return result


def query_overture(payload: dict[str, Any]) -> list[dict[str, Any]]:
    params = validate_payload(payload)
    release = os.getenv("OVERTURE_RELEASE", DEFAULT_OVERTURE_RELEASE).strip()
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}\.\d+", release):
        raise RequestError("OVERTURE_RELEASE must look like YYYY-MM-DD.0.", 500)
    con = duckdb_connection()
    try:
        con.execute("INSTALL httpfs")
        con.execute("LOAD httpfs")
        con.execute("SET s3_region = 'us-west-2'")
        parquet_path = (
            "s3://overturemaps-us-west-2/release/" + release
            + "/theme=places/type=place/*"
        )
        sql = f"""
            SELECT
                id,
                names.primary AS name,
                taxonomy.primary AS category,
                addresses[1].freeform AS address,
                list_extract(phones, 1) AS phone,
                list_extract(websites, 1) AS website,
                list_extract(emails, 1) AS email,
                bbox.ymin AS latitude,
                bbox.xmin AS longitude
            FROM read_parquet('{parquet_path}', hive_partitioning = 1)
            WHERE bbox.xmin BETWEEN ? AND ?
              AND bbox.ymin BETWEEN ? AND ?
              AND names.primary IS NOT NULL
              AND (? = '' OR names.primary ILIKE ? OR taxonomy.primary ILIKE ?)
            ORDER BY confidence DESC NULLS LAST
            LIMIT ?
        """
        term = params["search_term"]
        like = "%" + term + "%"
        cursor = con.execute(sql, [
            params["west"], params["east"], params["south"], params["north"],
            term, like, like, params["limit"],
        ])
        return rows_as_dicts(cursor, [
            "id", "name", "category", "address", "phone", "website", "email",
            "latitude", "longitude",
        ])
    finally:
        con.close()


def query_fsq_os(payload: dict[str, Any], token: str) -> list[dict[str, Any]]:
    params = validate_payload(payload)
    if not token:
        raise RequestError("Foursquare Places Portal bearer token is required.", 401)
    con = duckdb_connection()
    try:
        con.execute("INSTALL httpfs")
        con.execute("LOAD httpfs")
        con.execute("INSTALL iceberg")
        con.execute("LOAD iceberg")
        safe_token = token.replace("'", "''")
        con.execute(
            "CREATE SECRET fsq_portal (TYPE iceberg, TOKEN '" + safe_token + "')"
        )
        con.execute(
            "ATTACH 'places' AS places (TYPE iceberg, SECRET fsq_portal, "
            "ENDPOINT '" + FSQ_CATALOG_ENDPOINT + "', "
            "ACCESS_DELEGATION_MODE 'vended_credentials', "
            "EXTRA_HTTP_HEADERS MAP {'X-Iceberg-Access-Delegation': 'true'}, READ_ONLY)"
        )
        sql = """
            SELECT
                fsq_place_id,
                name,
                fsq_category_labels[1] AS category,
                address,
                locality,
                region,
                country,
                tel AS phone,
                website,
                email,
                latitude,
                longitude
            FROM places.datasets.places_os
            WHERE latitude IS NOT NULL
              AND longitude IS NOT NULL
              AND longitude BETWEEN ? AND ?
              AND latitude BETWEEN ? AND ?
              AND (country = ? OR country IS NULL)
              AND (? = '' OR name ILIKE ? OR fsq_category_labels[1] ILIKE ?)
              AND (unresolved_flags IS NULL OR NOT list_contains(unresolved_flags, 'privatevenue'))
            LIMIT ?
        """
        term = params["search_term"]
        like = "%" + term + "%"
        code = country_code(params["country"])
        cursor = con.execute(sql, [
            params["west"], params["east"], params["south"], params["north"],
            code or "IN", term, like, like, params["limit"],
        ])
        return rows_as_dicts(cursor, [
            "fsq_place_id", "name", "category", "address", "locality", "region",
            "country", "phone", "website", "email", "latitude", "longitude",
        ])
    finally:
        con.close()


class Handler(BaseHTTPRequestHandler):
    server_version = "AI-Growth-Dataset-Adapter/1.0"

    def _send(self, status: int, payload: dict[str, Any]) -> None:
        data = json.dumps(payload, ensure_ascii=False, default=str).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send(200, {
                "status": "ok",
                "service": "local-dataset-adapter",
                "adapters": ["overture", "foursquare-os-places"],
                "duckdbInstalled": self._duckdb_available(),
            })
            return
        self._send(404, {"error": "not_found"})

    @staticmethod
    def _duckdb_available() -> bool:
        try:
            import duckdb  # noqa: F401
            return True
        except ImportError:
            return False

    def do_POST(self) -> None:
        if self.path not in {"/v1/overture/search", "/v1/fsq-os/search"}:
            self._send(404, {"error": "not_found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY_BYTES:
                raise RequestError("Request body is empty or exceeds 64 KB.")
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            if self.path == "/v1/overture/search":
                records = query_overture(payload)
                source = "Overture Maps"
            else:
                auth = self.headers.get("Authorization", "")
                token = auth[7:].strip() if auth.lower().startswith("bearer ") else ""
                records = query_fsq_os(payload, token)
                source = "Foursquare OS Places"
            self._send(200, {"adapterStatus": "ok", "source": source, "results": records})
        except RequestError as exc:
            self._send(exc.status, {"adapterStatus": "error", "error": str(exc)})
        except json.JSONDecodeError:
            self._send(400, {"adapterStatus": "error", "error": "Request body must be valid JSON."})
        except Exception as exc:
            # Avoid logging SQL text, request headers, or the Foursquare bearer token.
            log.error("Dataset query failed (%s).", type(exc).__name__)
            self._send(503, {
                "adapterStatus": "error",
                "error": "Dataset query failed. Check adapter setup, dataset access and server logs.",
            })

    def log_message(self, fmt: str, *args: Any) -> None:
        log.info("%s - %s", self.address_string(), fmt % args)


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    log.info("Dataset adapter listening on http://%s:%s", HOST, PORT)
    log.info("Loopback-only by default. Do not expose this service to the public internet.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log.info("Stopping dataset adapter.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
