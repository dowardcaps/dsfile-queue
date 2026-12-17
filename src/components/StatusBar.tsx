"use client";

import { formatSize } from "@/lib/files";
import type { ViewerFile } from "@/lib/types";

interface StatusBarProps {
  file: ViewerFile | null;
  pageCount: number | null;
  position: { index: number; total: number } | null;
}

export function StatusBar({ file, pageCount, position }: StatusBarProps) {
  const isWordPreview = file?.kind === "docx";

  return (
    <footer className="no-print flex h-9 shrink-0 items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 text-xs text-slate-600">
      <div className="flex min-w-0 items-center gap-4">
        {file ? (
          <>
            <span className="font-medium text-slate-800">
              {pageCount === null
                ? "Counting pages…"
                : `${isWordPreview ? "≈ " : ""}${pageCount} ${pageCount === 1 ? "page" : "pages"}`}
            </span>
            <span>
              {file.ext.toUpperCase()} · {formatSize(file.size)}
            </span>
            {isWordPreview && (
              <span className="truncate text-amber-700">
                Word preview is approximate: page breaks, headers and footers may not match. Convert to PDF
                for the exact layout.
              </span>
            )}
          </>
        ) : (
          <span>No file selected</span>
        )}
      </div>

      {position && (
        <span className="shrink-0">
          File {position.index} of {position.total}
        </span>
      )}
    </footer>
  );
}
