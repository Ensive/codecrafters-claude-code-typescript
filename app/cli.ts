export function parsePromptFlag(argv: string[]): string {
  const [, , flag, prompt] = argv;
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }
  return prompt;
}
