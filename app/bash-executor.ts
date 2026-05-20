import { exec } from "node:child_process";
import { promisify } from "node:util";

const execAsync = promisify(exec);

type ExecError = Error & {
  stdout?: string;
  stderr?: string;
};

function combineOutput(stdout: string, stderr: string): string {
  if (stdout && stderr) {
    return `${stdout}${stderr}`;
  }
  return stdout || stderr;
}

export async function executeBashCommand(
  command: string,
  cwd: string,
): Promise<string> {
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd,
      encoding: "utf8",
    });
    return combineOutput(stdout ?? "", stderr ?? "");
  } catch (err: unknown) {
    if (err instanceof Error && "stdout" in err) {
      const execErr = err as ExecError;
      const output = combineOutput(
        execErr.stdout ?? "",
        execErr.stderr ?? "",
      );
      if (output) {
        return output;
      }
    }
    const message = err instanceof Error ? err.message : String(err);
    return `command failed: ${message}`;
  }
}
