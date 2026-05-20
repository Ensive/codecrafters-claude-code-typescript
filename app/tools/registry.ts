import type OpenAI from "openai";
import { readFileSecurely } from "../file-reader.ts";

type ReadToolArgs = {
  file_path: string;
};

export type ToolExecutionContext = {
  workspaceRoot: string;
};

export type ToolRegistryEntry<TArgs> = {
  name: string;
  definition: OpenAI.Chat.Completions.ChatCompletionTool;
  parseArguments: (raw: string) => TArgs;
  execute: (args: TArgs, context: ToolExecutionContext) => Promise<string>;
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

const READ_TOOL: ToolRegistryEntry<ReadToolArgs> = {
  name: "Read",
  definition: {
    type: "function",
    function: {
      name: "Read",
      description: "Read and return the contents of a file",
      parameters: {
        type: "object",
        properties: {
          file_path: {
            type: "string",
            description: "The path to the file to read",
          },
        },
        required: ["file_path"],
      },
    },
  },
  parseArguments: parseReadArgs,
  async execute(args, context) {
    return readFileSecurely(args.file_path, context.workspaceRoot);
  },
};

export const TOOL_REGISTRY: ToolRegistryEntry<any>[] = [READ_TOOL];
