import "server-only";
import pino from "pino";

/**
 * Structured JSON logging. Never pass secrets or raw contact message bodies —
 * redact paths cover the common accidental-leak shapes.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: ["*.apiKey", "*.NVIDIA_API_KEY", "*.GITHUB_TOKEN", "*.email", "*.message"],
    censor: "[redacted]",
  },
});
