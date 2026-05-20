import { open } from "fs/promises";
import {
  assertExistingPathWithinWorkspace,
  MAX_FILE_BYTES,
  resolveWorkspaceFilePath,
} from "./file-path.ts";

export async function readFileSecurely(
  filePath: string,
  workspaceRoot: string,
): Promise<string> {
  const { resolvedRoot, resolvedPath } = resolveWorkspaceFilePath(
    filePath,
    workspaceRoot,
  );

  await assertExistingPathWithinWorkspace(resolvedPath, resolvedRoot);

  const fileHandle = await open(resolvedPath, "r");
  try {
    const stat = await fileHandle.stat();
    if (!stat.isFile()) {
      throw new Error(`not a file: ${filePath}`);
    }
    if (stat.size > MAX_FILE_BYTES) {
      throw new Error(`file too large: ${filePath}`);
    }

    return await fileHandle.readFile({ encoding: "utf8" });
  } finally {
    await fileHandle.close();
  }
}
