import { realpath } from "fs/promises";
import path from "path";

export const MAX_FILE_BYTES = 1_048_576;

function isPathInsideRoot(candidatePath: string, rootPath: string): boolean {
  const relative = path.relative(rootPath, candidatePath);
  return (
    relative === "" ||
    (!relative.startsWith("..") && !path.isAbsolute(relative))
  );
}

function assertRealPathWithinRoot(
  realPath: string,
  realRoot: string,
  displayPath: string,
): void {
  if (realPath !== realRoot && !realPath.startsWith(realRoot + path.sep)) {
    throw new Error(`file path escapes workspace: ${displayPath}`);
  }
}

function isENOENT(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as NodeJS.ErrnoException).code === "ENOENT"
  );
}

export function resolveWorkspaceFilePath(
  filePath: string,
  workspaceRoot: string,
): { resolvedRoot: string; resolvedPath: string } {
  if (filePath.includes("\0")) {
    throw new Error("invalid file path");
  }

  const resolvedRoot = path.resolve(workspaceRoot);
  const resolvedPath = path.resolve(resolvedRoot, filePath);

  if (!isPathInsideRoot(resolvedPath, resolvedRoot)) {
    throw new Error(`file path escapes workspace: ${resolvedPath}`);
  }

  return { resolvedRoot, resolvedPath };
}

export async function assertExistingPathWithinWorkspace(
  resolvedPath: string,
  workspaceRoot: string,
): Promise<void> {
  const [realRoot, realPath] = await Promise.all([
    realpath(workspaceRoot),
    realpath(resolvedPath),
  ]);
  assertRealPathWithinRoot(realPath, realRoot, resolvedPath);
}

export async function assertWritePathWithinWorkspace(
  resolvedPath: string,
  workspaceRoot: string,
): Promise<void> {
  const realRoot = await realpath(workspaceRoot);

  try {
    const realPath = await realpath(resolvedPath);
    assertRealPathWithinRoot(realPath, realRoot, resolvedPath);
    return;
  } catch (err: unknown) {
    if (!isENOENT(err)) {
      throw err;
    }
  }

  const parent = path.dirname(resolvedPath);
  if (parent === resolvedPath) {
    return;
  }

  try {
    const realParent = await realpath(parent);
    assertRealPathWithinRoot(realParent, realRoot, resolvedPath);
  } catch (err: unknown) {
    if (!isENOENT(err)) {
      throw err;
    }
  }
}
