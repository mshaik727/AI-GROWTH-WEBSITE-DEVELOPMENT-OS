const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (path: string) => any };
type SqliteDatabase = any;
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { mkdirSync } from "node:fs";

export type LeadRecord = {
  businessName?: string | null; candidateTitle?: string | null; address?: string | null;
  phone?: string | null; email?: string | null; website?: string | null;
  latitude?: number | null; longitude?: number | null; city?: string | null;
  state?: string | null; country?: string | null; category?: string | null;
  discoverySource?: string | null; sourceRecordId?: string | null; sourceUrl?: string | null;
  sourceCount?: number; sourceObservations?: unknown[]; websiteStatus?: string | null;
  leadStatus?: string | null; aiQualification?: unknown; aiStatus?: string | null;
  retrievedAt?: string | null; [key: string]: unknown;
};

let database: SqliteDatabase | undefined;
export function getDatabase(path: string): SqliteDatabase {
  if (!database) {
    const absolute = resolve(path);
    mkdirSync(dirname(absolute), { recursive: true });
    database = new DatabaseSync(absolute);
    database.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
    database.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dedupe_key TEXT NOT NULL UNIQUE,
        business_name TEXT, website TEXT, email TEXT, phone TEXT,
        city TEXT, country TEXT, discovery_source TEXT, lead_status TEXT,
        record_json TEXT NOT NULL,
        first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
        last_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_leads_business_name ON leads(business_name);
      CREATE INDEX IF NOT EXISTS idx_leads_city ON leads(city);
    `);
  }
  return database;
}

function keyFor(lead: LeadRecord): string {
  const norm = (v: unknown) => String(v ?? "").trim().toLowerCase();
  const website = norm(lead.website);\n  const withoutScheme = website.startsWith("https://") ? website.slice(8) : website.startsWith("http://") ? website.slice(7) : website;\n  const host = withoutScheme.startsWith("www.") ? withoutScheme.slice(4) : withoutScheme;\n  const domain = host.split(/[/?#]/)[0];
  const name = norm(lead.businessName);
  const place = [lead.address, lead.city, lead.state, lead.country].map(norm).filter(Boolean).join("|");
  const phone = norm(lead.phone).split("").filter(character => character >= "0" && character <= "9").join("");
  const identity = (domain && name ? "domain|" + domain + "|" + name : "") ||
    (name && place ? "name-place|" + name + "|" + place : "") ||
    (phone ? "phone|" + phone : "") ||
    (lead.discoverySource && lead.sourceRecordId ? "source|" + norm(lead.discoverySource) + "|" + norm(lead.sourceRecordId) : "") ||
    (lead.sourceUrl ? "url|" + norm(lead.sourceUrl) : "") || "record|" + JSON.stringify(lead);
  return createHash("sha256").update(identity).digest("hex");
}

export function saveLeads(db: SqliteDatabase, leads: LeadRecord[]) {
  const insert = db.prepare(`
    INSERT INTO leads (dedupe_key,business_name,website,email,phone,city,country,discovery_source,lead_status,record_json)
    VALUES (?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(dedupe_key) DO UPDATE SET
      business_name=COALESCE(excluded.business_name,leads.business_name),
      website=COALESCE(excluded.website,leads.website),
      email=COALESCE(excluded.email,leads.email),
      phone=COALESCE(excluded.phone,leads.phone),
      record_json=excluded.record_json,
      lead_status=COALESCE(excluded.lead_status,leads.lead_status),
      last_seen_at=datetime('now')
  `);
  let saved = 0;
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const lead of leads) {
      insert.run(keyFor(lead), lead.businessName ?? null, lead.website ?? null, lead.email ?? null,
        lead.phone ?? null, lead.city ?? null, lead.country ?? null, lead.discoverySource ?? null,
        lead.leadStatus ?? null, JSON.stringify(lead));
      saved++;
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return { saved, received: leads.length };
}

export function listLeads(db: SqliteDatabase, limit: number, offset: number) {
  return db.prepare("SELECT id,business_name AS businessName,website,email,phone,city,country,discovery_source AS discoverySource,lead_status AS leadStatus,record_json AS recordJson,first_seen_at AS firstSeenAt,last_seen_at AS lastSeenAt FROM leads ORDER BY id DESC LIMIT ? OFFSET ?")
    .all(limit, offset).map((row: any) => ({ ...row, record: JSON.parse(row.recordJson), recordJson: undefined }));
}
