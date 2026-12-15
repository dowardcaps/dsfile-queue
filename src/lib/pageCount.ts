import { PDFDocument } from "pdf-lib";
import type { ViewerFile } from "./types";

/** Exact page count of a PDF, or null if the file can't be parsed. */
export async function countPdfPages(blob: Blob): Promise<number | null> {
  try {
    const bytes = await blob.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    return pdf.getPageCount();
  } catch {
    return null;
  }
}

/** Page count for files we can measure without rendering. Word files are measured by the preview. */
export async function countPages(file: ViewerFile): Promise<number | null> {
  if (file.kind === "pdf") return countPdfPages(file.blob);
  if (file.kind === "image") return 1;
  return null;
}
