export type FileKind = "pdf" | "docx" | "doc" | "image" | "unsupported";

export interface ViewerFile {
  id: string;
  /** File name without folders, e.g. "Resume.pdf" */
  name: string;
  /** Full path inside the zip, e.g. "attachments/Resume.pdf" */
  path: string;
  ext: string;
  kind: FileKind;
  size: number;
  blob: Blob;
  /** Object URL for the blob. Revoked when the file is removed. */
  url: string;
  /** Set on PDFs made by converting a Word file. Points at the Word file's id. */
  sourceId?: string;
}
