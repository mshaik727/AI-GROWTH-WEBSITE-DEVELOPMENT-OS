const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const net = require("node:net");

const HOST = "127.0.0.1";
const PORT = 3011;
const BASE = `http://${HOST}:${PORT}`;
const TOKEN = "module2-sqlite-test-token";

function portAvailable() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(PORT, HOST, () => server.close(error => error ? reject(error) : resolve()));
  });
}

test("authenticated SQLite lead API saves, deduplicates and reads leads", { timeout: 30000 }, async () => {
  await portAvailable();
  const dir = mkdtempSync(join(tmpdir(), "growth-os-sqlite-"));
  const dbPath = join(dir, "test.sqlite");
  const child = spawn(process.execPath, ["dist/server.js"], {
    cwd: process.cwd(), stdio: "ignore", windowsHide: true,
    env: {
      ...process.env, APP_HOST: HOST, APP_PORT: String(PORT), APP_MODE: "mock", MOCK_ONLY: "true",
      ALLOW_LIVE_PROVIDERS: "false", ALLOW_EXTERNAL_API_CALLS: "false", ALLOW_AI: "false",
      ALLOW_DATABASE_WRITES: "true", DATABASE_ENABLED: "true", DATABASE_WRITE_ENABLED: "true",
      DATABASE_PATH: dbPath, LEAD_API_TOKEN: TOKEN, ALLOW_OUTREACH: "false",
      HUMAN_REVIEW_REQUIRED: "true", OUTREACH_APPROVAL_REQUIRED: "true", LOG_REDACT_SECRETS: "true"
    }
  });
  const wait = async () => {
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) throw new Error(`API exited: ${child.exitCode}`);
      try { if ((await fetch(BASE + "/health")).ok) return; } catch (_) {}
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    throw new Error("SQLite test API did not start.");
  };
  try {
    await wait();
    const unauth = await fetch(BASE + "/api/leads/bulk", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ leads: [{ businessName: "No Auth Cafe" }] })
    });
    assert.equal(unauth.status, 401);

    const payload = { leads: [
      { businessName: "Fixture Cafe", address: "MG Road", city: "Bengaluru", website: "https://fixture.example", discoverySource: "Fixture A", sourceRecordId: "1" },
      { businessName: "Fixture Cafe", address: "MG Road", city: "Bengaluru", website: "https://fixture.example", email: "hello@fixture.example", discoverySource: "Fixture B", sourceRecordId: "2" },
      { sourceRecordId: "id-only-1", discoverySource: "Fixture C" },
      { businessName: "No Website Cafe", city: "Bengaluru", discoverySource: "Fixture D" }
    ] };
    const saved = await fetch(BASE + "/api/leads/bulk", {
      method: "POST", headers: { "content-type": "application/json", "x-lead-api-token": TOKEN },
      body: JSON.stringify(payload)
    });
    assert.equal(saved.status, 201);
    assert.deepEqual(await saved.json(), { status: "saved", saved: 4, received: 4 });

    const read = await fetch(BASE + "/api/leads?limit=20", { headers: { "x-lead-api-token": TOKEN } });
    assert.equal(read.status, 200);
    const body = await read.json();
    assert.equal(body.leads.length, 3);
    const cafe = body.leads.find(lead => lead.businessName === "Fixture Cafe");
    assert.ok(cafe);
    assert.equal(cafe.email, "hello@fixture.example");
    assert.ok(body.leads.some(lead => lead.businessName === "No Website Cafe" && !lead.website));
    assert.ok(body.leads.some(lead => lead.record.sourceRecordId === "id-only-1"));
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await Promise.race([new Promise(resolve => child.once("exit", resolve)), new Promise(resolve => setTimeout(resolve, 2000))]);
    }
    rmSync(dir, { recursive: true, force: true });
  }
});
