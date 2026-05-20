export type AppConfig = {
  apiKey: string;
  baseURL: string;
  model: string;
  maxTokens: number;
};

export function loadConfig(): AppConfig {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }

  return {
    apiKey,
    baseURL:
      process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1",
    model: process.env.OPENROUTER_MODEL ?? "anthropic/claude-haiku-4.5",
    maxTokens: Number(process.env.MAX_TOKENS ?? "1024"),
  };
}
