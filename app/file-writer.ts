import { writeFile } from "fs/promises";
import {
  assertWritePathWithinWorkspace,
  MAX_FILE_BYTES,
  resolveWorkspaceFilePath,
} from "./file-path.ts";

export async function writeFileSecurely(
  filePath: string,
  content: string,
  workspaceRoot: string,
): Promise<string> {
  const { resolvedRoot, resolvedPath } = resolveWorkspaceFilePath(
    filePath,
    workspaceRoot,
  );

  const bytes = Buffer.byteLength(content, "utf8");
  if (bytes > MAX_FILE_BYTES) {
    throw new Error(`content too large: ${filePath}`);
  }

  await assertWritePathWithinWorkspace(resolvedPath, resolvedRoot);

  await writeFile(resolvedPath, content, { encoding: "utf8" });
  return `Wrote ${bytes} bytes to ${filePath}`;
}
