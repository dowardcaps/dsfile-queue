"use client";

import { useCallback, useState } from "react";

/** Remembers which files were sent to the printer so none get printed twice or skipped. */
export function usePrintedFiles() {
  const [printed, setPrinted] = useState<ReadonlySet<string>>(new Set());

  const markPrinted = useCallback((id: string) => {
    setPrinted((prev) => new Set(prev).add(id));
  }, []);

  const reset = useCallback(() => setPrinted(new Set()), []);

  return { printed, markPrinted, reset };
}
