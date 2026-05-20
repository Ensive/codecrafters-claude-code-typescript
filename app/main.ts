import OpenAI from "openai";
import fs from "fs";

async function main() {
  const [, , flag, prompt] = process.argv;
  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseURL =
    process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }

  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  const response = await client.chat.completions.create({
    model: "anthropic/claude-haiku-4.5",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
    tools: [
      {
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
    ],
  });

  if (!response.choices || response.choices.length === 0) {
    throw new Error("no choices in response");
  } else {
    console.log(response.choices[0].message.tool_calls);

    // extract the tool call
    const toolCall = response.choices[0].message.tool_calls[0];
    const toolName = toolCall.function.name;
    const toolArguments = JSON.parse(toolCall.function.arguments) as {
      file_path: string;
    };
    console.log(toolName, toolArguments);

    // Execute the tool: Your program must perform the action requested. For the Read tool, use your language's file system library to read the file at the requested file_path.
    // read the file
    const fileContent = fs.readFileSync(toolArguments.file_path, "utf8");
    if (!fileContent) {
      throw new Error("file not found");
    } else {
      console.log(fileContent);
    }

    // tool call
    // [
    //   {
    //     type: "function",
    //     index: 0,
    //     id: "toolu_bdrk_01JpYHJNXGCch6hpMZDhd3i4",
    //     function: {
    //       name: "Read",
    //       arguments: "{\"file_path\": \"apple.py\"}",
    //     },
    //   }
    // ]
  }

  // You can use print statements as follows for debugging, they'll be visible when running tests.
  console.error("Logs from your program will appear here!");

  // TODO: Uncomment the lines below to pass the first stage
  console.log(response.choices[0].message.content);
}

main();
