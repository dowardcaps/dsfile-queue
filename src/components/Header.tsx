"use client";

import { ChevronDown, ChevronUp, Printer } from "lucide-react";
import type { ViewerFile } from "@/lib/types";

interface HeaderProps {
  file: ViewerFile | null;
  canPrint: boolean;
  onPrint: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function Header({ file, canPrint, onPrint, onNext, onPrevious }: HeaderProps) {
  return (
    <header className="no-print flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {file ? file.name : "DS Print Queue"}
        </p>
        {file && <p className="truncate text-xs text-slate-500">{file.path}</p>}
      </div>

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
