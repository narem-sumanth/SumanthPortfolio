import "server-only";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import type { LLMProvider } from "./types";
import { MockProvider } from "./mock";
import { NvidiaProvider } from "./nvidia";
import { FallbackProvider } from "./fallback";

function createLlmProvider(): LLMProvider {
  if (env.NVIDIA_API_KEY) {
    const primary = new NvidiaProvider({
      apiKey: env.NVIDIA_API_KEY,
      baseUrl: env.NVIDIA_BASE_URL,
      model: env.NVIDIA_MODEL,
      enableThinking: env.NVIDIA_ENABLE_THINKING,
    });
    logger.info({ model: env.NVIDIA_MODEL }, "Using NvidiaProvider with MockProvider fallback for chat completions");
    return new FallbackProvider(primary, new MockProvider());
  }
  logger.warn("NVIDIA_API_KEY not set — using MockProvider. Add a key to .env for real AI responses.");
  return new MockProvider();
}

export const llmProvider = createLlmProvider();
export * from "./types";
export * from "./fallback";
