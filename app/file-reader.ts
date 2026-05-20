import fs from "fs";
import path from "path";

const MAX_FILE_BYTES = 1_048_576;

function isPathInsideRoot(candidatePath: string, rootPath: string): boolean {
  const relative = path.relative(rootPath, candidatePath);
  return (
    relative === "" ||
    (!relative.startsWith("..") && !path.isAbsolute(relative))
  );
}

function assertWithinWorkspace(
  resolvedPath: string,
  workspaceRoot: string,
): void {
  if (!isPathInsideRoot(resolvedPath, workspaceRoot)) {
    throw new Error(`file path escapes workspace: ${resolvedPath}`);
  }

  if (!fs.existsSync(resolvedPath)) {
    return;
  }

  const realRoot = fs.realpathSync(workspaceRoot);
  const realPath = fs.realpathSync(resolvedPath);

  if (realPath !== realRoot && !realPath.startsWith(realRoot + path.sep)) {
    throw new Error(`file path escapes workspace: ${resolvedPath}`);
  }
}

export function readFileSecurely(
  filePath: string,
  workspaceRoot: string = process.cwd(),
): string {
  if (filePath.includes("\0")) {
    throw new Error("invalid file path");
  }

  const resolvedRoot = path.resolve(workspaceRoot);
  const resolvedPath = path.resolve(resolvedRoot, filePath);

  assertWithinWorkspace(resolvedPath, resolvedRoot);

  const stat = fs.statSync(resolvedPath);
  if (!stat.isFile()) {
    throw new Error(`not a file: ${filePath}`);
  }
  if (stat.size > MAX_FILE_BYTES) {
    throw new Error(`file too large: ${filePath}`);
  }

  return fs.readFileSync(resolvedPath, "utf8");
}
