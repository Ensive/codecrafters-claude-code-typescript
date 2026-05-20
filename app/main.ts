import { runPrompt } from "./agent.ts";
import { parsePromptFlag } from "./cli.ts";
import { loadConfig } from "./config.ts";
import { createLlmClient } from "./client.ts";

async function main() {
  const prompt = parsePromptFlag(process.argv);
  const config = loadConfig();
  const client = createLlmClient(config);
  const output = await runPrompt(client, config, prompt);

  if (output !== undefined) {
    console.log(output);
  }

  console.error("Logs from your program will appear here!");
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});
