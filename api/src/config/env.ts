function readBoolean(name: string, fallback = false): boolean {
  const value = process.env[name];

  if (value === undefined || value.trim() === "") {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === "true") return true;
  if (normalized === "false") return false;

  throw new Error(`Invalid boolean environment setting: ${name}`);
}

function readPort(name: string, fallback: number): number {
  const raw = process.env[name];

  if (raw === undefined || raw.trim() === "") return fallback;

  const value = Number(raw);

  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`Invalid port configuration: ${name}`);
  }

  return value;
}

const restrictedSwitches = [
  "ALLOW_LIVE_PROVIDERS",
  "ALLOW_EXTERNAL_API_CALLS",
  "ALLOW_AI",
  "ALLOW_DATABASE_WRITES",
  "ALLOW_OUTREACH",
  "ALLOW_AUTOMATION",
  "DATABASE_ENABLED",
  "DATABASE_WRITE_ENABLED",
  "OPENROUTER_ENABLED",
  "GEMINI_ENABLED",
  "FREELLMAPI_ENABLED",
  "N8N_WORKFLOW_ACTIVE",
  "DISCOVERY_ENABLED",
  "WEBSITE_ANALYSIS_ENABLED",
  "SEO_AUDIT_ENABLED",
  "DIGITAL_PRESENCE_ANALYSIS_ENABLED",
  "LEAD_QUALIFICATION_ENABLED",
  "LEAD_SCORING_ENABLED",
  "EMAIL_OUTREACH_ENABLED",
  "WHATSAPP_OUTREACH_ENABLED",
  "SOCIAL_OUTREACH_ENABLED",
  "CALL_OUTREACH_ENABLED"
] as const;

const host = process.env.APP_HOST ?? "127.0.0.1";

if (host !== "127.0.0.1" && host !== "::1") {
  throw new Error("Safety validation failed: API must bind to loopback only.");
}

const config = Object.freeze({
  appName: process.env.APP_NAME ?? "AI Growth Website Development OS",
  host,
  port: readPort("APP_PORT", 3001),
  mode: process.env.APP_MODE ?? "mock",
  mockOnly: readBoolean("MOCK_ONLY", true),

  allowLiveProviders: readBoolean("ALLOW_LIVE_PROVIDERS"),
  allowExternalApiCalls: readBoolean("ALLOW_EXTERNAL_API_CALLS"),
  allowAI: readBoolean("ALLOW_AI"),
  allowDatabaseWrites: readBoolean("ALLOW_DATABASE_WRITES"),
  allowOutreach: readBoolean("ALLOW_OUTREACH"),

  humanReviewRequired: readBoolean("HUMAN_REVIEW_REQUIRED", true),
  outreachApprovalRequired: readBoolean("OUTREACH_APPROVAL_REQUIRED", true),
  logRedactSecrets: readBoolean("LOG_REDACT_SECRETS", true)
});

if (config.mode !== "mock" || !config.mockOnly) {
  throw new Error("Only mock mode is permitted in this API foundation.");
}

for (const name of restrictedSwitches) {
  if (readBoolean(name)) {
    throw new Error(`Safety validation failed: ${name} must remain disabled.`);
  }
}

if (process.env.DATABASE_TYPE && process.env.DATABASE_TYPE !== "sqlite") {
  throw new Error("Only the approved SQLite architecture is permitted.");
}

if ((process.env.DISCOVERY_MODE ?? "mock") !== "mock") {
  throw new Error("Only mock discovery mode is permitted.");
}

if (!config.humanReviewRequired) {
  throw new Error("Human review must remain mandatory.");
}

if (!config.outreachApprovalRequired) {
  throw new Error("Outreach approval must remain mandatory.");
}

if (!config.logRedactSecrets) {
  throw new Error("Secret redaction must remain enabled.");
}

export { config };
