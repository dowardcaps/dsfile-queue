import type { FileKind, ViewerFile } from "./types";

const KIND_BY_EXT: Record<string, FileKind> = {
  pdf: "pdf",
  docx: "docx",
  doc: "doc",
  jpg: "image",
  jpeg: "image",
  png: "image",
  webp: "image",
  gif: "image",
};

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

const JUNK_NAMES = new Set([".ds_store", "thumbs.db", "desktop.ini"]);

let sequence = 0;

export function getBaseName(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] ?? path;
}

export function getExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export function isZip(file: File): boolean {
  return getExtension(file.name) === "zip" || file.type === "application/zip";
}

export function detectKind(name: string): FileKind {
  return KIND_BY_EXT[getExtension(name)] ?? "unsupported";
}

/** Word files (.docx and old .doc) can be converted to PDF. */
export function isConvertible(file: ViewerFile): boolean {
  return file.kind === "docx" || file.kind === "doc";
}

/** True for OS clutter that should never show in the list. */
export function isJunkPath(path: string): boolean {
  if (path.startsWith("__MACOSX/") || path.includes("/__MACOSX/")) return true;
  const base = getBaseName(path).toLowerCase();
  return JUNK_NAMES.has(base) || base.startsWith("~$") || base.startsWith("._");
}

export function createViewerFile(path: string, blob: Blob, sourceId?: string): ViewerFile {
  const name = getBaseName(path);
  const ext = getExtension(name);
  const kind = detectKind(name);
  const typed = MIME_BY_EXT[ext] ? new Blob([blob], { type: MIME_BY_EXT[ext] }) : blob;
  sequence += 1;

  return {
    id: `f${sequence}`,
    name,
    path,
    ext,
    kind,
    size: typed.size,
    blob: typed,
    url: URL.createObjectURL(typed),
    sourceId,
  };
}

export function sortFiles(files: ViewerFile[]): ViewerFile[] {
  return [...files].sort((a, b) =>
    a.path.localeCompare(b.path, undefined, { numeric: true, sensitivity: "base" }),
  );
}

export function filterFiles(files: ViewerFile[], query: string): ViewerFile[] {
  const q = query.trim().toLowerCase();
  if (!q) return files;
  return files.filter((f) => f.path.toLowerCase().includes(q));
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function releaseFile(file: ViewerFile): void {
  URL.revokeObjectURL(file.url);
}

/** "folder/Resume.docx" -> "folder/Resume.pdf" */
export function toPdfPath(path: string): string {
  return path.replace(/\.[^./]+$/, "") + ".pdf";
}
