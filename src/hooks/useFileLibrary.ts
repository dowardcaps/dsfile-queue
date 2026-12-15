"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createViewerFile,
  detectKind,
  isZip,
  releaseFile,
  sortFiles,
  toPdfPath,
} from "@/lib/files";
import type { ViewerFile } from "@/lib/types";
import { extractZip } from "@/lib/zip";

export function useFileLibrary() {
  const [files, setFiles] = useState<ViewerFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filesRef = useRef<ViewerFile[]>(files);
  filesRef.current = files;

  const addFiles = useCallback(async (inputs: File[]) => {
    setLoading(true);
    setError(null);

    try {
      const added: ViewerFile[] = [];

      for (const input of inputs) {
        if (isZip(input)) {
          added.push(...(await extractZip(input)));
        } else if (detectKind(input.name) !== "unsupported") {
          added.push(createViewerFile(input.name, input));
        }
      }

      if (added.length === 0) {
        setError("No files found. Upload a .zip, .pdf or .docx.");
        return;
      }

      setFiles((prev) => sortFiles([...prev, ...added]));
    } catch {
      setError("Could not read that file. Make sure it is a valid, non-password-protected zip.");
    } finally {
      setLoading(false);
    }
  }, []);

  /** Adds a PDF made from a Word file, next to the original. */
  const addConverted = useCallback((source: ViewerFile, pdf: Blob): ViewerFile => {
    const created = createViewerFile(toPdfPath(source.path), pdf, source.id);
    setFiles((prev) => sortFiles([...prev, created]));
    return created;
  }, []);

  const clear = useCallback(() => {
    filesRef.current.forEach(releaseFile);
    setFiles([]);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      filesRef.current.forEach(releaseFile);
    };
  }, []);

  return { files, loading, error, addFiles, addConverted, clear };
}
