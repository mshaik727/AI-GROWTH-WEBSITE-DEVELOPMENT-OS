function readBoolean(name: string, fallback = false): boolean {
  const value = process.env[name];
  if (value === undefined || value.trim() === "") return fallback;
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

function provider(name: string, enabledName: string, keyName: string) {
  const enabled = readBoolean(enabledName);
  const apiKey = process.env[keyName]?.trim() ?? "";
  if (enabled && !apiKey) throw new Error(`Provider ${name} is enabled but ${keyName} is missing.`);
  return Object.freeze({ enabled, configured: apiKey.length > 0, apiKey });
}

const host = process.env.APP_HOST ?? "127.0.0.1";
if (host !== "127.0.0.1" && host !== "::1") {
  throw new Error("Safety validation failed: API must bind to loopback only.");
}

const searchProviders = Object.freeze({
  mappls: provider("Mappls", "MAPPLS_ENABLED", "MAPPLS_API_KEY"),
  geoapify: provider("Geoapify", "GEOAPIFY_ENABLED", "GEOAPIFY_API_KEY"),
  foursquare: provider("Foursquare", "FOURSQUARE_ENABLED", "FOURSQUARE_API_KEY"),
  googlePlaces: provider("Google Places", "GOOGLE_PLACES_ENABLED", "GOOGLE_MAPS_API_KEY"),
  tomtom: provider("TomTom", "TOMTOM_ENABLED", "TOMTOM_API_KEY"),
  here: provider("HERE", "HERE_ENABLED", "HERE_API_KEY")
});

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
  databaseEnabled: readBoolean("DATABASE_ENABLED"),
  databaseWriteEnabled: readBoolean("DATABASE_WRITE_ENABLED"),
  databasePath: process.env.DATABASE_PATH ?? "./data/ai-growth-os.sqlite",
  leadApiToken: process.env.LEAD_API_TOKEN?.trim() ?? "",
  allowOutreach: readBoolean("ALLOW_OUTREACH"),
  humanReviewRequired: readBoolean("HUMAN_REVIEW_REQUIRED", true),
  outreachApprovalRequired: readBoolean("OUTREACH_APPROVAL_REQUIRED", true),
  logRedactSecrets: readBoolean("LOG_REDACT_SECRETS", true),
  searchProviders
});

const restrictedSwitches = [
  "ALLOW_AI", "ALLOW_OUTREACH", "ALLOW_AUTOMATION",
  "OPENROUTER_ENABLED", "GEMINI_ENABLED",
  "FREELLMAPI_ENABLED", "N8N_WORKFLOW_ACTIVE", "DISCOVERY_ENABLED",
  "WEBSITE_ANALYSIS_ENABLED", "SEO_AUDIT_ENABLED", "DIGITAL_PRESENCE_ANALYSIS_ENABLED",
  "LEAD_QUALIFICATION_ENABLED", "LEAD_SCORING_ENABLED", "EMAIL_OUTREACH_ENABLED",
  "WHATSAPP_OUTREACH_ENABLED", "SOCIAL_OUTREACH_ENABLED", "CALL_OUTREACH_ENABLED"
] as const;

for (const name of restrictedSwitches) {
  if (readBoolean(name)) throw new Error(`Safety validation failed: ${name} must remain disabled.`);
}

// Live business-search calls require both master gates. Provider keys alone never
// enable a provider. This API foundation remains mock-only unless the operator
// explicitly configures both gates and sets APP_MODE=live, MOCK_ONLY=false.
const anySearchProviderEnabled = Object.values(searchProviders).some((item) => item.enabled);
if (anySearchProviderEnabled && (!config.allowLiveProviders || !config.allowExternalApiCalls)) {
  throw new Error("Search providers require ALLOW_LIVE_PROVIDERS=true and ALLOW_EXTERNAL_API_CALLS=true.");
}
if (config.mode === "live" && config.mockOnly) {
  throw new Error("APP_MODE=live requires MOCK_ONLY=false.");
}
if (config.mode !== "mock" && config.mode !== "live") {
  throw new Error("APP_MODE must be mock or live.");
}
if (config.mode === "live" && (!config.allowLiveProviders || !config.allowExternalApiCalls)) {
  throw new Error("Live mode requires both live-provider and external-API safety gates.");
}
if (config.mode === "mock" && !config.mockOnly) {
  throw new Error("APP_MODE=mock requires MOCK_ONLY=true.");
}
if (config.mode === "mock" && (config.allowLiveProviders || config.allowExternalApiCalls)) {
  throw new Error("Live provider and external API gates must remain disabled in mock mode.");
}
if (process.env.DISCOVERY_MODE && process.env.DISCOVERY_MODE !== "mock") {
  throw new Error("DISCOVERY_MODE must remain mock until live discovery is explicitly configured.");
}
if (process.env.DATABASE_TYPE && process.env.DATABASE_TYPE !== "sqlite") {
  throw new Error("Only the approved SQLite architecture is permitted.");
}
if (config.databaseEnabled && !config.leadApiToken) throw new Error("DATABASE_ENABLED=true requires LEAD_API_TOKEN.");
if (config.databaseWriteEnabled && (!config.databaseEnabled || !config.allowDatabaseWrites)) throw new Error("SQLite writes require DATABASE_ENABLED=true and ALLOW_DATABASE_WRITES=true.");
if (config.allowDatabaseWrites && (!config.databaseEnabled || !config.databaseWriteEnabled)) throw new Error("ALLOW_DATABASE_WRITES=true requires both DATABASE_ENABLED=true and DATABASE_WRITE_ENABLED=true.");
if (config.databaseWriteEnabled && !config.leadApiToken) throw new Error("SQLite write mode requires LEAD_API_TOKEN.");
if (!config.humanReviewRequired) throw new Error("Human review must remain mandatory.");
if (!config.outreachApprovalRequired) throw new Error("Outreach approval must remain mandatory.");
if (!config.logRedactSecrets) throw new Error("Secret redaction must remain enabled.");

export { config };
