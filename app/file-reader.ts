import { open, realpath } from "fs/promises";
import path from "path";

const MAX_FILE_BYTES = 1_048_576;

function isPathInsideRoot(candidatePath: string, rootPath: string): boolean {
  const relative = path.relative(rootPath, candidatePath);
  return (
    relative === "" ||
    (!relative.startsWith("..") && !path.isAbsolute(relative))
  );
}

async function assertWithinWorkspace(
  resolvedPath: string,
  workspaceRoot: string,
): Promise<void> {
  if (!isPathInsideRoot(resolvedPath, workspaceRoot)) {
    throw new Error(`file path escapes workspace: ${resolvedPath}`);
  }

  const [realRoot, realPath] = await Promise.all([
    realpath(workspaceRoot),
    realpath(resolvedPath),
  ]);

  if (realPath !== realRoot && !realPath.startsWith(realRoot + path.sep)) {
    throw new Error(`file path escapes workspace: ${resolvedPath}`);
  }
}

export async function readFileSecurely(
  filePath: string,
  workspaceRoot: string,
): Promise<string> {
  if (filePath.includes("\0")) {
    throw new Error("invalid file path");
  }

  const resolvedRoot = path.resolve(workspaceRoot);
  const resolvedPath = path.resolve(resolvedRoot, filePath);

  await assertWithinWorkspace(resolvedPath, resolvedRoot);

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
