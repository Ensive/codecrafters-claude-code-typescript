import type OpenAI from "openai";
import type { AppConfig } from "./config.ts";
import { TOOLS } from "./tools/definitions.ts";
import { executeToolCall } from "./tools/executor.ts";

export async function runPrompt(
  client: OpenAI,
  config: AppConfig,
  prompt: string,
): Promise<string | undefined> {
  const response = await client.chat.completions.create({
    model: config.model,
    max_tokens: config.maxTokens,
    messages: [{ role: "user", content: prompt }],
    tools: TOOLS,
  });

  if (!response.choices?.length) {
    throw new Error("no choices in response");
  }

  const message = response.choices[0].message;
  const toolCalls = message.tool_calls;

  if (toolCalls?.length) {
    return executeToolCall(toolCalls[0]);
  }

  const content = message.content;
  if (content == null) {
    throw new Error("no content in response");
  }
  return content;
}
