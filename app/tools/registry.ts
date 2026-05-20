import type OpenAI from "openai";
import { executeBashCommand } from "../bash-executor.ts";
import { readFileSecurely } from "../file-reader.ts";
import { writeFileSecurely } from "../file-writer.ts";

type ReadToolArgs = {
  file_path: string;
};

type WriteToolArgs = {
  file_path: string;
  content: string;
};

type BashToolArgs = {
  command: string;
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

function parseWriteArgs(raw: string): WriteToolArgs {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("invalid tool arguments");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("invalid tool arguments");
  }

  const record = parsed as Record<string, unknown>;
  if (typeof record.file_path !== "string" || !record.file_path) {
    throw new Error("file_path is required");
  }
  if (typeof record.content !== "string") {
    throw new Error("content is required");
  }

  return { file_path: record.file_path, content: record.content };
}

function parseBashArgs(raw: string): BashToolArgs {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("invalid tool arguments");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("invalid tool arguments");
  }

  const record = parsed as Record<string, unknown>;
  if (typeof record.command !== "string" || !record.command) {
    throw new Error("command is required");
  }

  return { command: record.command };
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

const WRITE_TOOL: ToolRegistryEntry<WriteToolArgs> = {
  name: "Write",
  definition: {
    type: "function",
    function: {
      name: "Write",
      description: "Write content to a file",
      parameters: {
        type: "object",
        properties: {
          file_path: {
            type: "string",
            description: "The path of the file to write to",
          },
          content: {
            type: "string",
            description: "The content to write to the file",
          },
        },
        required: ["file_path", "content"],
      },
    },
  },
  parseArguments: parseWriteArgs,
  async execute(args, context) {
    return writeFileSecurely(
      args.file_path,
      args.content,
      context.workspaceRoot,
    );
  },
};

const BASH_TOOL: ToolRegistryEntry<BashToolArgs> = {
  name: "Bash",
  definition: {
    type: "function",
    function: {
      name: "Bash",
      description: "Execute a shell command",
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "The command to execute",
          },
        },
        required: ["command"],
      },
    },
  },
  parseArguments: parseBashArgs,
  async execute(args, context) {
    return executeBashCommand(args.command, context.workspaceRoot);
  },
};

export const TOOL_REGISTRY: ToolRegistryEntry<any>[] = [
  READ_TOOL,
  WRITE_TOOL,
  BASH_TOOL,
];
