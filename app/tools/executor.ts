import type OpenAI from "openai";
import { TOOL_REGISTRY, type ToolExecutionContext } from "./registry.ts";

export async function executeToolCall(
  toolCall: OpenAI.Chat.Completions.ChatCompletionMessageToolCall,
  context: ToolExecutionContext,
): Promise<string> {
  if (toolCall.type !== "function") {
    throw new Error(`unsupported tool call type: ${toolCall.type}`);
  }

  const entry = TOOL_REGISTRY.find((tool) => tool.name === toolCall.function.name);
  if (!entry) {
    throw new Error(`unknown tool: ${toolCall.function.name}`);
  }

  const args = entry.parseArguments(toolCall.function.arguments);
  return entry.execute(args, context);
}
