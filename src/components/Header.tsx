"use client";

import { ChevronDown, ChevronUp, FileOutput, Loader2, Printer } from "lucide-react";
import type { ViewerFile } from "@/lib/types";

interface HeaderProps {
  file: ViewerFile | null;
  canPrint: boolean;
  /** Set when the selected file is a Word file that can be converted */
  convertible: boolean;
  converting: boolean;
  /** The PDF already made from the selected Word file, if any */
  convertedPdf: ViewerFile | null;
  onPrint: () => void;
  onConvert: () => void;
  onOpenPdf: (id: string) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function Header({
  file,
  canPrint,
  convertible,
  converting,
  convertedPdf,
  onPrint,
  onConvert,
  onOpenPdf,
  onNext,
  onPrevious,
}: HeaderProps) {
  return (
    <header className="no-print flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {file ? file.name : "DS Print Queue"}
        </p>
        {file && <p className="truncate text-xs text-slate-500">{file.path}</p>}
      </div>

      {convertible &&
        (convertedPdf ? (
          <button
            type="button"
            onClick={() => onOpenPdf(convertedPdf.id)}
            className="flex items-center gap-2 rounded-md border border-emerald-600 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            <FileOutput className="size-4" /> Open PDF version
          </button>
        ) : (
          <button
            type="button"
            onClick={onConvert}
            disabled={converting}
            title="Convert this Word file to PDF for an exact layout"
            className="flex items-center gap-2 rounded-md border border-blue-600 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
          >
            {converting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileOutput className="size-4" />
            )}
            {converting ? "Converting…" : "Convert to PDF"}
          </button>
        ))}

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onPrevious}
          disabled={!file}
          title="Previous file (↑)"
          className="flex size-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!file}
          title="Next file (↓)"
          className="flex size-8 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronDown className="size-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={onPrint}
        disabled={!canPrint}
        title="Print this file (Ctrl+P)"
        className="flex items-center gap-2 rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-40"
      >
        <Printer className="size-4" /> Print
      </button>
    </header>
  );
}
