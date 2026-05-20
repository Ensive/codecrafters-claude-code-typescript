import fs from "fs";
import path from "path";

export type AppConfig = {
  apiKey: string;
  baseURL: string;
  model: string;
  maxTokens: number;
  workspaceRoot: string;
};

export function loadConfig(): AppConfig {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }

  const maxTokens = Number(process.env.MAX_TOKENS ?? "1024");
  if (!Number.isFinite(maxTokens) || maxTokens <= 0) {
    throw new Error("MAX_TOKENS must be a positive number");
  }

  const workspaceRoot = path.resolve(
    process.env.WORKSPACE_ROOT ?? process.cwd(),
  );
  if (!fs.existsSync(workspaceRoot) || !fs.statSync(workspaceRoot).isDirectory()) {
    throw new Error(`WORKSPACE_ROOT is not a directory: ${workspaceRoot}`);
  }

  return {
    apiKey,
    baseURL:
      process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1",
    model: process.env.OPENROUTER_MODEL ?? "anthropic/claude-haiku-4.5",
    maxTokens,
    workspaceRoot,
  };
}
