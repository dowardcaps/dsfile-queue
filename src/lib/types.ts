export type FileKind = "pdf" | "docx" | "image" | "unsupported";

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
}
