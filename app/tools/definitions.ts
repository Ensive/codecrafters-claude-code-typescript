import type OpenAI from "openai";
import { TOOL_REGISTRY } from "./registry.ts";

export const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = TOOL_REGISTRY.map(
  (tool) => tool.definition,
);
