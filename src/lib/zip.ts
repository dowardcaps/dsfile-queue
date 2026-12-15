import JSZip from "jszip";
import { createViewerFile, isJunkPath } from "./files";
import type { ViewerFile } from "./types";

/** Reads a zip entirely in the browser. Nothing is uploaded to a server. */
export async function extractZip(zipFile: File): Promise<ViewerFile[]> {
  const zip = await JSZip.loadAsync(zipFile);
  const entries = Object.values(zip.files).filter((e) => !e.dir && !isJunkPath(e.name));

  const files: ViewerFile[] = [];
  for (const entry of entries) {
    const blob = await entry.async("blob");
    files.push(createViewerFile(entry.name, blob));
  }
  return files;
}
