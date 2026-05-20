import type OpenAI from "openai";

export const READ_TOOL: OpenAI.Chat.Completions.ChatCompletionTool = {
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
};

export const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  READ_TOOL,
];
