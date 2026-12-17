"use client";

import { useEffect, useRef, useState } from "react";
import type { ViewerFile } from "@/lib/types";

const PT_TO_PX = 96 / 72;

/**
 * docx-preview only starts a new page at explicit page breaks, so a long document
 * can come out as one very tall "page". Estimate pages from each section's height
 * compared with its paper height.
 */
function estimatePages(container: HTMLElement): number {
  const sections = Array.from(container.querySelectorAll<HTMLElement>("section.docx"));
  let total = 0;

  for (const section of sections) {
    const paperPx = parseFloat(section.style.minHeight) * PT_TO_PX;
    const height = section.getBoundingClientRect().height;
    total += paperPx > 0 ? Math.max(1, Math.ceil((height - 2) / paperPx)) : 1;
  }

  return Math.max(1, total);
}

interface DocxPreviewProps {
  file: ViewerFile;
  onPages: (count: number) => void;
}

/** Renders a .docx as plain HTML. It is display-only, so the content cannot be edited. */
export function DocxPreview({ file, onPages }: DocxPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const onPagesRef = useRef(onPages);
  onPagesRef.current = onPages;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setStatus("loading");
    container.innerHTML = "";

    import("docx-preview")
      .then(({ renderAsync }) =>
        renderAsync(file.blob, container, undefined, {
          inWrapper: true,
          breakPages: true,
          ignoreLastRenderedPageBreak: false,
        }),
      )
      .then(() => {
        if (cancelled) return;
        setStatus("ready");
        onPagesRef.current(estimatePages(container));
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  return (
    <div className="print-reset relative h-full overflow-auto bg-slate-200">
      {status === "loading" && (
        <p className="no-print absolute inset-x-0 top-6 text-center text-sm text-slate-500">
          Loading document…
        </p>
      )}
      {status === "error" && (
        <p className="no-print absolute inset-x-0 top-6 text-center text-sm text-red-600">
          This Word file could not be previewed. It may be damaged or password-protected.
        </p>
      )}
      <div ref={containerRef} className="print-reset select-none" />
    </div>
  );
}
