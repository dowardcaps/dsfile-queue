"use client";

import { useCallback, useRef, useState } from "react";
import { convertWordToPdf } from "@/lib/convert";
import { isConvertible } from "@/lib/files";
import type { ViewerFile } from "@/lib/types";

interface Options {
  files: ViewerFile[];
  addConverted: (source: ViewerFile, pdf: Blob) => ViewerFile;
  /** Called with the last PDF produced, so the app can open it. */
  onConverted: (pdf: ViewerFile) => void;
}

/**
 * Optional Word -> PDF conversion. The person picks which files to convert;
 * nothing is converted automatically.
 */
export function useWordConversion({ files, addConverted, onConverted }: Options) {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  const [converting, setConverting] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const filesRef = useRef(files);
  filesRef.current = files;
  const busyRef = useRef<Set<string>>(new Set());

  /** Word file id -> its converted PDF */
  const convertedByWordId = new Map<string, ViewerFile>();
  for (const f of files) {
    if (f.sourceId) convertedByWordId.set(f.sourceId, f);
  }

  const toggleChecked = useCallback((id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const checkAllWord = useCallback(() => {
    const ids = filesRef.current.filter(isConvertible).map((f) => f.id);
    setChecked(new Set(ids));
  }, []);

  const uncheckAll = useCallback(() => setChecked(new Set()), []);

  const convert = useCallback(
    async (ids: string[]) => {
      setError(null);
      let last: ViewerFile | null = null;

      for (const id of ids) {
        const source = filesRef.current.find((f) => f.id === id);
        if (!source || !isConvertible(source)) continue;
        if (busyRef.current.has(id)) continue;
        if (filesRef.current.some((f) => f.sourceId === id)) continue;

        busyRef.current.add(id);
        setConverting(new Set(busyRef.current));

        try {
          const pdf = await convertWordToPdf(source);
          last = addConverted(source, pdf);
        } catch (e) {
          setError(
            `${source.name}: ${e instanceof Error ? e.message : "Conversion failed."}`,
          );
        } finally {
          busyRef.current.delete(id);
          setConverting(new Set(busyRef.current));
        }
      }

      setChecked((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });

      if (last) onConverted(last);
    },
    [addConverted, onConverted],
  );

  const reset = useCallback(() => {
    setChecked(new Set());
    setError(null);
  }, []);

  return {
    checked,
    converting,
    error,
    convertedByWordId,
    toggleChecked,
    checkAllWord,
    uncheckAll,
    convert,
    dismissError: () => setError(null),
    reset,
  };
}
