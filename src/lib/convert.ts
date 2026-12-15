import type { ViewerFile } from "./types";

/** Sends a Word file to the local converter and returns the PDF. */
export async function convertWordToPdf(file: ViewerFile): Promise<Blob> {
  const body = new FormData();
  body.append("file", file.blob, file.name);

  const response = await fetch("/api/convert", { method: "POST", body });

  if (!response.ok) {
    let message = "Conversion failed.";
    try {
      const data = (await response.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // keep the default message
    }
    throw new Error(message);
  }

  return new Blob([await response.arrayBuffer()], { type: "application/pdf" });
}
