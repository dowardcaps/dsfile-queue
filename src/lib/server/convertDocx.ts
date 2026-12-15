import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export class ConverterMissingError extends Error {
  constructor() {
    super(
      "LibreOffice was not found on this computer. Install it from libreoffice.org, or set SOFFICE_PATH to soffice.exe.",
    );
  }
}

const TIMEOUT_MS = 120_000;

function resolveSofficePath(): string {
  if (process.env.SOFFICE_PATH) return process.env.SOFFICE_PATH;

  if (process.platform === "win32") {
    const candidates = [
      "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
      "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
    ];
    return candidates.find((p) => existsSync(p)) ?? "soffice";
  }

  if (process.platform === "darwin") {
    const mac = "/Applications/LibreOffice.app/Contents/MacOS/soffice";
    if (existsSync(mac)) return mac;
  }

  return "soffice";
}

function runSoffice(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const sofficePath = resolveSofficePath();
    const child = spawn(/* turbopackIgnore: true */ sofficePath, args, {
      stdio: "ignore",
      windowsHide: true,
    });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("Conversion took too long."));
    }, TIMEOUT_MS);

    child.on("error", (err: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      reject(err.code === "ENOENT" ? new ConverterMissingError() : err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`LibreOffice exited with code ${code}.`));
    });
  });
}

async function convert(input: Buffer, extension: "doc" | "docx"): Promise<Buffer> {
  const workDir = await mkdtemp(join(tmpdir(), "dsq-"));
  const inputPath = join(workDir, `input.${extension}`);
  const outputPath = join(workDir, "input.pdf");
  // One shared profile avoids LibreOffice's slow first-run setup on every file.
  const profileUrl = pathToFileURL(join(tmpdir(), "dsq-lo-profile")).href;

  try {
    await writeFile(inputPath, input);
    await runSoffice([
      "--headless",
      "--norestore",
      "--nolockcheck",
      `-env:UserInstallation=${profileUrl}`,
      "--convert-to",
      "pdf",
      "--outdir",
      workDir,
      inputPath,
    ]);
    return await readFile(outputPath);
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

// LibreOffice can't run two conversions on the same profile at once, so jobs go one at a time.
let queue: Promise<unknown> = Promise.resolve();

export function convertWordToPdf(input: Buffer, extension: "doc" | "docx"): Promise<Buffer> {
  const job = queue.then(() => convert(input, extension));
  queue = job.catch(() => undefined);
  return job;
}
