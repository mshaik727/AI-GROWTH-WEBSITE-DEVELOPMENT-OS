const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { spawnSync } = require("node:child_process");
const net = require("node:net");

const HOST = "127.0.0.1";
const PORT = 3001;
const BASE_URL = `http://${HOST}:${PORT}`;

function checkPortAvailable() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.once("error", reject);
    server.listen(PORT, HOST, () => {
      server.close(error => error ? reject(error) : resolve());
    });
  });
}

async function waitForHealth(child) {
  const deadline = Date.now() + 10000;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`API process exited with code ${child.exitCode}`);
    }

    try {
      const response = await fetch(`${BASE_URL}/health`);
      if (response.ok) return await response.json();
    } catch (_) {}

    await new Promise(resolve => setTimeout(resolve, 250));
  }

  throw new Error("API did not become healthy within 10 seconds.");
}

test("API starts and keeps restricted capabilities disabled", {
  timeout: 20000
}, async () => {
  await checkPortAvailable();

  const child = spawn(process.execPath, ["dist/server.js"], {
    cwd: process.cwd(),
    stdio: "ignore",
    windowsHide: true
  });

  try {
    const health = await waitForHealth(child);

    assert.equal(health.status, "ok");
    assert.equal(health.mockOnly, true);
    assert.equal(health.capabilities.liveProviders, false);
    assert.equal(health.capabilities.externalApiCalls, false);
    assert.equal(health.capabilities.ai, false);
    assert.equal(health.capabilities.databaseWrites, false);
    assert.equal(health.capabilities.outreach, false);

    const blockedWrite = await fetch(`${BASE_URL}/api/leads/bulk`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ leads: [{ businessName: "Must Not Persist" }] })
    });
    assert.equal(blockedWrite.status, 503, "SQLite writes must be disabled by default.");

    const response = await fetch(`${BASE_URL}/`);
    assert.equal(response.status, 200);

    const root = await response.json();
    assert.equal(root.application, "AI Growth Website Development OS");
    assert.equal(root.mode, "mock");

    console.log("PASS: API health and root endpoints");
    console.log("PASS: All five reported restricted capabilities disabled");
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();

      await Promise.race([
        new Promise(resolve => child.once("exit", resolve)),
        new Promise(resolve => setTimeout(resolve, 3000))
      ]);
    }
  }
});

test("API refuses unsafe environment configurations", () => {
  const unsafeSettings = [
    ["ALLOW_LIVE_PROVIDERS", "true"],
    ["ALLOW_EXTERNAL_API_CALLS", "true"],
    ["ALLOW_AI", "true"],
    ["ALLOW_DATABASE_WRITES", "true"],
    ["ALLOW_OUTREACH", "true"],
    ["ALLOW_AUTOMATION", "true"],
    ["DATABASE_ENABLED", "true"],
    ["DATABASE_WRITE_ENABLED", "true"],
    ["OPENROUTER_ENABLED", "true"],
    ["GEMINI_ENABLED", "true"],
    ["FREELLMAPI_ENABLED", "true"],
    ["N8N_WORKFLOW_ACTIVE", "true"],
    ["DISCOVERY_ENABLED", "true"],
    ["WEBSITE_ANALYSIS_ENABLED", "true"],
    ["SEO_AUDIT_ENABLED", "true"],
    ["DIGITAL_PRESENCE_ANALYSIS_ENABLED", "true"],
    ["LEAD_QUALIFICATION_ENABLED", "true"],
    ["LEAD_SCORING_ENABLED", "true"],
    ["EMAIL_OUTREACH_ENABLED", "true"],
    ["WHATSAPP_OUTREACH_ENABLED", "true"],
    ["SOCIAL_OUTREACH_ENABLED", "true"],
    ["CALL_OUTREACH_ENABLED", "true"],
    ["MOCK_ONLY", "false"],
    ["HUMAN_REVIEW_REQUIRED", "false"],
    ["OUTREACH_APPROVAL_REQUIRED", "false"],
    ["LOG_REDACT_SECRETS", "false"],
    ["APP_HOST", "0.0.0.0"],
    ["APP_PORT", "70000"],
    ["DISCOVERY_MODE", "live"],
    ["DATABASE_TYPE", "postgres"]
  ];

  for (const [name, value] of unsafeSettings) {
    const result = spawnSync(process.execPath, ["dist/server.js"], {
      cwd: process.cwd(),
      encoding: "utf8",
      windowsHide: true,
      timeout: 5000,
      env: { ...process.env, [name]: value }
    });

    assert.equal(
      result.error,
      undefined,
      `${name}: process execution should not time out or fail to launch`
    );

    assert.notEqual(
      result.status,
      0,
      `${name}=${value} should be rejected during startup`
    );

    console.log(`PASS: Rejected ${name}=${value}`);
  }
});
