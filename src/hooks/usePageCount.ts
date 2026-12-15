"use client";

import { useCallback, useEffect, useState } from "react";
import { countPages } from "@/lib/pageCount";
import type { ViewerFile } from "@/lib/types";

interface Measured {
  id: string;
  count: number | null;
}

/**
 * Page count of the selected file.
 * PDFs and images are measured here. Word previews report theirs through reportWordPages.
 */
export function usePageCount(file: ViewerFile | null) {
  const [measured, setMeasured] = useState<Measured | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;

    countPages(file).then((count) => {
      if (!cancelled && count !== null) setMeasured({ id: file.id, count });
    });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const reportWordPages = useCallback((id: string, count: number) => {
    setMeasured({ id, count });
  }, []);

  const pageCount = file && measured?.id === file.id ? measured.count : null;
  return { pageCount, reportWordPages };
}
