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
    database.pragma("journal_mode = WAL");
    database.pragma("foreign_keys = ON");
    database.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dedupe_key TEXT NOT NULL UNIQUE,
        business_name TEXT,
        website TEXT,
        email TEXT,
        phone TEXT,
        city TEXT,
        country TEXT,
        discovery_source TEXT,
        lead_status TEXT,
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
  const domain = norm(lead.website).replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];
  const name = norm(lead.businessName);
  const place = [lead.address, lead.city, lead.state, lead.country].map(norm).filter(Boolean).join("|");
  const phone = norm(lead.phone).replace(/\D/g, "");
  const identity = (domain && name ? "domain|" + domain + "|" + name : "") ||
    (name && place ? "name-place|" + name + "|" + place : "") ||
    (phone ? "phone|" + phone : "") ||
    (lead.discoverySource && lead.sourceRecordId ? "source|" + norm(lead.discoverySource) + "|" + norm(lead.sourceRecordId) : "") ||
    (lead.sourceUrl ? "url|" + norm(lead.sourceUrl) : "") ||
    "record|" + JSON.stringify(lead);
  return createHash("sha256").update(identity).digest("hex");
}

export function saveLeads(db: SqliteDatabase, leads: LeadRecord[]) {
  const insert = db.prepare(`
    INSERT INTO leads (dedupe_key,business_name,website,email,phone,city,country,discovery_source,lead_status,record_json)
    VALUES (@key,@businessName,@website,@email,@phone,@city,@country,@discoverySource,@leadStatus,@recordJson)
    ON CONFLICT(dedupe_key) DO UPDATE SET
      business_name=COALESCE(excluded.business_name,leads.business_name),
      website=COALESCE(excluded.website,leads.website),
      email=COALESCE(excluded.email,leads.email),
      phone=COALESCE(excluded.phone,leads.phone),
      record_json=excluded.record_json,
      lead_status=COALESCE(excluded.lead_status,leads.lead_status),
      last_seen_at=datetime('now')
  `);
  const run = db.transaction((items: LeadRecord[]) => {
    let saved = 0;
    for (const lead of items) {
      const key = keyFor(lead);
      insert.run({
        key, businessName: lead.businessName ?? null, website: lead.website ?? null,
        email: lead.email ?? null, phone: lead.phone ?? null, city: lead.city ?? null,
        country: lead.country ?? null, discoverySource: lead.discoverySource ?? null,
        leadStatus: lead.leadStatus ?? null, recordJson: JSON.stringify(lead)
      });
      saved++;
    }
    return saved;
  });
  return { saved: run(leads), received: leads.length };
}

export function listLeads(db: SqliteDatabase, limit: number, offset: number) {
  return db.prepare("SELECT id,business_name AS businessName,website,email,phone,city,country,discovery_source AS discoverySource,lead_status AS leadStatus,record_json AS recordJson,first_seen_at AS firstSeenAt,last_seen_at AS lastSeenAt FROM leads ORDER BY id DESC LIMIT ? OFFSET ?")
    .all(limit, offset).map((row: any) => ({ ...row, record: JSON.parse(row.recordJson), recordJson: undefined }));
}
