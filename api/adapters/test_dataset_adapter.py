#!/usr/bin/env python3
import sys
import types
import unittest
from unittest.mock import patch

import dataset_adapter


class FakeConnection:
    def __init__(self, rows):
        self.rows = rows
        self.calls = []
        self.closed = False

    def execute(self, sql, params=None):
        self.calls.append((sql, params or []))
        return self

    def fetchall(self):
        return self.rows

    def close(self):
        self.closed = True


class DatasetAdapterTests(unittest.TestCase):
    def setUp(self):
        self.payload = {
            "city": "Bengaluru",
            "state": "Karnataka",
            "country": "India",
            "latitude": 12.9716,
            "longitude": 77.5946,
            "radius_meters": 5000,
            "limit": 20,
            "category": "business",
            "search_term": "business",
        }

    def test_validates_and_calculates_bounding_box(self):
        result = dataset_adapter.validate_payload(self.payload)
        self.assertLess(result["south"], result["latitude"])
        self.assertGreater(result["north"], result["latitude"])
        self.assertLess(result["west"], result["longitude"])
        self.assertGreater(result["east"], result["longitude"])
        self.assertEqual(result["search_term"], "")

    def test_rejects_invalid_coordinates(self):
        invalid = dict(self.payload, latitude=100)
        with self.assertRaises(dataset_adapter.RequestError):
            dataset_adapter.validate_payload(invalid)

    def test_rejects_oversized_radius(self):
        invalid = dict(self.payload, radius_meters=100000)
        with self.assertRaises(dataset_adapter.RequestError):
            dataset_adapter.validate_payload(invalid)

    def test_overture_query_uses_bbox_and_returns_normalized_fields(self):
        row = ("ov-1", "Example Cafe", "cafe", "MG Road", "+9112345",
               "https://example.test", "hello@example.test", 12.97, 77.59)
        connection = FakeConnection([row])
        fake_module = types.SimpleNamespace(connect=lambda _: connection)
        with patch.dict(sys.modules, {"duckdb": fake_module}), patch.dict(
            "os.environ", {"OVERTURE_RELEASE": "2026-12-16.0"}
        ):
            result = dataset_adapter.query_overture(self.payload)
        self.assertEqual(result[0]["id"], "ov-1")
        self.assertEqual(result[0]["email"], "hello@example.test")
        select_call = next(call for call in connection.calls if "read_parquet" in call[0])
        self.assertIn("bbox.xmin BETWEEN", select_call[0])
        self.assertIn("2026-12-16.0", select_call[0])
        self.assertTrue(connection.closed)

    def test_foursquare_query_uses_portal_catalog_and_keeps_email(self):
        row = ("fsq-1", "Example Shop", "Retail > Shop", "MG Road", "Bengaluru",
               "Karnataka", "IN", "+9112345", "https://shop.test",
               "shop@example.test", 12.97, 77.59)
        connection = FakeConnection([row])
        fake_module = types.SimpleNamespace(connect=lambda _: connection)
        with patch.dict(sys.modules, {"duckdb": fake_module}):
            result = dataset_adapter.query_fsq_os(self.payload, "portal-token")
        sql_calls = [call[0] for call in connection.calls]
        self.assertTrue(any("catalog.h3-hub.foursquare.com/iceberg" in sql for sql in sql_calls))
        self.assertTrue(any("X-Iceberg-Access-Delegation" in sql for sql in sql_calls))
        self.assertTrue(any("places.datasets.places_os" in sql for sql in sql_calls))
        self.assertTrue(any("TOKEN 'portal-token'" in sql for sql in sql_calls))
        self.assertEqual(result[0]["fsq_place_id"], "fsq-1")
        self.assertEqual(result[0]["email"], "shop@example.test")
        self.assertTrue(connection.closed)

    def test_foursquare_rejects_missing_portal_token_before_loading_duckdb(self):
        with self.assertRaises(dataset_adapter.RequestError) as context:
            dataset_adapter.query_fsq_os(self.payload, "")
        self.assertEqual(context.exception.status, 401)

    def test_token_is_sql_escaped(self):
        connection = FakeConnection([])
        fake_module = types.SimpleNamespace(connect=lambda _: connection)
        with patch.dict(sys.modules, {"duckdb": fake_module}):
            dataset_adapter.query_fsq_os(self.payload, "token'with-quote")
        secret_sql = next(sql for sql, _ in connection.calls if "CREATE SECRET" in sql)
        self.assertIn("token''with-quote", secret_sql)


if __name__ == "__main__":
    unittest.main()
