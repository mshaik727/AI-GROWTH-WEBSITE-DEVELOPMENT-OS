import "dotenv/config";
import Fastify from "fastify";
import { config } from "./config/env";

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? "info",
    redact: ["*.apiKey", "*.authorization", "*.password"]
  }
});

app.get("/health", async () => {
  return {
    status: "ok",
    application: config.appName,
    mode: config.mode,
    mockOnly: config.mockOnly,
    capabilities: {
      liveProviders: config.allowLiveProviders,
      externalApiCalls: config.allowExternalApiCalls,
      ai: config.allowAI,
      databaseWrites: config.allowDatabaseWrites,
      outreach: config.allowOutreach
    }
  };
});

app.get("/", async () => {
  return {
    application: config.appName,
    message: "API foundation is running.",
    mode: config.mode
  };
});

async function start(): Promise<void> {
  try {
    await app.listen({
      host: config.host,
      port: config.port
    });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void start();
