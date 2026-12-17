"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { convertWordToPdf } from "@/lib/convert";
import { createViewerFile, isConvertible, releaseFile, toPdfPath } from "@/lib/files";
import type { ViewerFile } from "@/lib/types";

/**
 * Converts Word files to PDF so they preview and print exactly as Word lays them out.
 * Converted PDFs are kept here, not added to the file list.
 */
export function useWordConversion(files: ViewerFile[]) {
  const [pdfs, setPdfs] = useState<Readonly<Record<string, ViewerFile>>>({});
  const [converting, setConverting] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState<Readonly<Record<string, string>>>({});

  const filesRef = useRef(files);
  filesRef.current = files;
  const pdfsRef = useRef<Record<string, ViewerFile>>({});
  const errorsRef = useRef<Record<string, string>>({});
  const busyRef = useRef<Set<string>>(new Set());

  const convert = useCallback(async (ids: string[]) => {
    for (const id of ids) {
      const source = filesRef.current.find((f) => f.id === id);
      if (!source || !isConvertible(source)) continue;
      if (busyRef.current.has(id) || pdfsRef.current[id] || errorsRef.current[id]) continue;

      busyRef.current.add(id);
      setConverting(new Set(busyRef.current));

      try {
        const blob = await convertWordToPdf(source);
        const pdf = createViewerFile(toPdfPath(source.path), blob, source.id);
        pdfsRef.current = { ...pdfsRef.current, [id]: pdf };
        setPdfs(pdfsRef.current);
      } catch (e) {
        errorsRef.current = {
          ...errorsRef.current,
          [id]: e instanceof Error ? e.message : "Conversion failed.",
        };
        setErrors(errorsRef.current);
      } finally {
        busyRef.current.delete(id);
        setConverting(new Set(busyRef.current));
      }
    }
  }, []);

  /** Forget a failure so the file can be tried again. */
  const retry = useCallback(
    (id: string) => {
      const { [id]: _removed, ...rest } = errorsRef.current;
      errorsRef.current = rest;
      setErrors(rest);
      void convert([id]);
    },
    [convert],
  );

  const reset = useCallback(() => {
    Object.values(pdfsRef.current).forEach(releaseFile);
    pdfsRef.current = {};
    errorsRef.current = {};
    setPdfs({});
    setErrors({});
  }, []);

  useEffect(() => {
    return () => {
      Object.values(pdfsRef.current).forEach(releaseFile);
    };
  }, []);

  return { pdfs, converting, errors, convert, retry, reset };
}
