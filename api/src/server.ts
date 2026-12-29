import "dotenv/config";
import Fastify from "fastify";
import { timingSafeEqual } from "node:crypto";
import { getDatabase, listLeads, saveLeads, type LeadRecord } from "./db/leads";
import { config } from "./config/env";

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
    redact: ["*.apiKey", "*.authorization", "*.password"]
  }
});

const providerStatus = () => Object.fromEntries(
  Object.entries(config.searchProviders).map(([name, provider]) => [
    name,
    { enabled: provider.enabled, configured: provider.configured }
  ])
);

function authorized(token: unknown): boolean {
  if (typeof token !== "string" || !config.leadApiToken) return false;
  const expected = Buffer.from(config.leadApiToken);
  const supplied = Buffer.from(token);
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

app.get("/api/leads", async (request, reply) => {
  if (!config.databaseEnabled) return reply.code(503).send({ error: "SQLite is disabled." });
  const token = request.headers["x-lead-api-token"];
  if (!authorized(token)) return reply.code(401).send({ error: "Unauthorized." });
  const query = request.query as { limit?: string; offset?: string };
  const limit = Math.min(100, Math.max(1, Number(query.limit ?? 50) || 50));
  const offset = Math.max(0, Number(query.offset ?? 0) || 0);
  const db = getDatabase(config.databasePath);
  return { leads: listLeads(db, limit, offset), limit, offset };
});

app.post("/api/leads/bulk", async (request, reply) => {
  if (!config.databaseEnabled || !config.databaseWriteEnabled || !config.allowDatabaseWrites) {
    return reply.code(503).send({ error: "SQLite lead writes are disabled by safety configuration." });
  }
  if (!authorized(request.headers["x-lead-api-token"])) return reply.code(401).send({ error: "Unauthorized." });
  const body = request.body as { leads?: unknown };
  if (!body || !Array.isArray(body.leads)) return reply.code(400).send({ error: "Expected { leads: [...] }." });
  if (body.leads.length < 1 || body.leads.length > 500) return reply.code(400).send({ error: "Batch must contain between 1 and 500 leads." });
  const leads: LeadRecord[] = [];
  for (const item of body.leads) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return reply.code(400).send({ error: "Every lead must be a JSON object." });
    const lead = item as LeadRecord;
    if (typeof lead.businessName !== "string" && typeof lead.sourceRecordId !== "string" && typeof lead.sourceUrl !== "string") {
      return reply.code(400).send({ error: "Each lead must have a businessName, sourceRecordId, or sourceUrl." });
    }
    leads.push(lead);
  }
  const result = saveLeads(getDatabase(config.databasePath), leads);
  return reply.code(201).send({ status: "saved", ...result });
});

app.get("/health", async () => ({
  status: "ok",
  application: config.appName,
  mode: config.mode,
  mockOnly: config.mockOnly,
  capabilities: {
    liveProviders: config.allowLiveProviders,
    externalApiCalls: config.allowExternalApiCalls,
    ai: config.allowAI,
    databaseWrites: config.allowDatabaseWrites && config.databaseEnabled && config.databaseWriteEnabled,
    outreach: config.allowOutreach
  },
  businessSearchProviders: providerStatus()
}));

app.get("/api/search/providers", async () => ({
  mode: config.mode,
  liveSearchAllowed: config.allowLiveProviders && config.allowExternalApiCalls && config.mode === "live",
  providers: providerStatus()
}));

app.get("/", async () => ({
  application: config.appName,
  message: "API foundation is running.",
  mode: config.mode
}));

async function start(): Promise<void> {
  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void start();
