import OpenAI from "openai";
import type { AppConfig } from "./config.ts";

// TODO: this will become LLM wrapper module later in the development cycle

export function createLlmClient(config: AppConfig): OpenAI {
  return new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
  });
}
