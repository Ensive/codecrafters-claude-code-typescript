import type OpenAI from "openai";
import type { AppConfig } from "./config.ts";
import { TOOLS } from "./tools/definitions.ts";
import { executeToolCall } from "./tools/executor.ts";

const MAX_TOOL_ITERATIONS = 8;

function toAssistantMessage(
  message: OpenAI.Chat.Completions.ChatCompletionMessage,
): OpenAI.Chat.Completions.ChatCompletionAssistantMessageParam {
  if (message.tool_calls?.length) {
    return {
      role: "assistant",
      content: message.content ?? null,
      tool_calls: message.tool_calls,
    };
  }

  return {
    role: "assistant",
    content: message.content ?? null,
  };
}

export async function runPrompt(
  client: OpenAI,
  config: AppConfig,
  prompt: string,
): Promise<string | undefined> {
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "user", content: prompt },
  ];

  for (let iteration = 0; iteration < MAX_TOOL_ITERATIONS; iteration += 1) {
    const response = await client.chat.completions.create({
      model: config.model,
      max_tokens: config.maxTokens,
      messages,
      tools: TOOLS,
    });

    if (!response.choices?.length) {
      throw new Error("no choices in response");
    }

    const message = response.choices[0].message;
    messages.push(toAssistantMessage(message));

    const toolCalls = message.tool_calls;
    if (!toolCalls?.length) {
      const content = message.content;
      if (content == null) {
        throw new Error("no content in response");
      }
      return content;
    }

    for (const toolCall of toolCalls) {
      try {
        const result = await executeToolCall(toolCall, {
          workspaceRoot: config.workspaceRoot,
        });
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: result,
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: `tool execution failed: ${message}`,
        });
      }
    }
  }

  throw new Error("too many tool-call iterations");
}
