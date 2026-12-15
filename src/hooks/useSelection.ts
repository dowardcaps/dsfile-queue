"use client";

import { useCallback, useEffect, useState } from "react";
import type { ViewerFile } from "@/lib/types";

/**
 * Tracks the selected file. Keeps the selection valid as the list changes
 * and moves it to the first visible file when nothing is selected.
 */
export function useSelection(allFiles: ViewerFile[], visibleFiles: ViewerFile[]) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const stillExists = selectedId !== null && allFiles.some((f) => f.id === selectedId);
    if (stillExists) return;
    setSelectedId(allFiles[0]?.id ?? null);
  }, [allFiles, selectedId]);

  const selected = allFiles.find((f) => f.id === selectedId) ?? null;

  const step = useCallback(
    (delta: 1 | -1) => {
      if (visibleFiles.length === 0) return;
      const index = visibleFiles.findIndex((f) => f.id === selectedId);
      const next =
        index === -1
          ? delta === 1
            ? 0
            : visibleFiles.length - 1
          : Math.min(Math.max(index + delta, 0), visibleFiles.length - 1);
      setSelectedId(visibleFiles[next].id);
    },
    [visibleFiles, selectedId],
  );

  return { selected, selectedId, select: setSelectedId, step };
}
