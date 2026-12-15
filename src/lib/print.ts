import type { ViewerFile } from "./types";

export function canPrint(file: ViewerFile | null): boolean {
  return file !== null && (file.kind === "pdf" || file.kind === "docx" || file.kind === "image");
}

/**
 * Prints only the previewed file.
 * PDFs print from their own frame; Word files and images print the preview area
 * (everything else is hidden by the print styles in globals.css).
 */
export function printFile(file: ViewerFile, pdfFrame: HTMLIFrameElement | null): boolean {
  if (!canPrint(file)) return false;

  if (file.kind === "pdf") {
    try {
      if (!pdfFrame?.contentWindow) throw new Error("PDF frame not ready");
      pdfFrame.contentWindow.focus();
      pdfFrame.contentWindow.print();
    } catch {
      // Some browsers block printing from the embedded viewer. Open it in its own tab instead.
      window.open(file.url, "_blank");
    }
    return true;
  }

  window.print();
  return true;
}
