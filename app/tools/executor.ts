import type OpenAI from "openai";
import { readFileSecurely } from "../file-reader.ts";

type ReadToolArgs = {
  file_path: string;
};

function parseReadArgs(raw: string): ReadToolArgs {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("invalid tool arguments");
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("file_path" in parsed) ||
    typeof (parsed as ReadToolArgs).file_path !== "string" ||
    !(parsed as ReadToolArgs).file_path
  ) {
    throw new Error("file_path is required");
  }

  return parsed as ReadToolArgs;
}

export function executeToolCall(
  toolCall: OpenAI.Chat.Completions.ChatCompletionMessageToolCall,
): string {
  if (toolCall.type !== "function") {
    throw new Error(`unsupported tool call type: ${toolCall.type}`);
  }

  switch (toolCall.function.name) {
    case "Read": {
      const { file_path } = parseReadArgs(toolCall.function.arguments);
      return readFileSecurely(file_path);
    }
    default:
      throw new Error(`unknown tool: ${toolCall.function.name}`);
  }
}
