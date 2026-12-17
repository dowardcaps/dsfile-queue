"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { Preview } from "@/components/Preview";
import { Sidebar } from "@/components/Sidebar";
import { StatusBar } from "@/components/StatusBar";
import { useFileDrop } from "@/hooks/useFileDrop";
import { useFileLibrary } from "@/hooks/useFileLibrary";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { usePageCount } from "@/hooks/usePageCount";
import { usePrintedFiles } from "@/hooks/usePrintedFiles";
import { useSelection } from "@/hooks/useSelection";
import { useWordConversion } from "@/hooks/useWordConversion";
import { filterFiles, isConvertible } from "@/lib/files";
import { canPrint, printFile } from "@/lib/print";

export default function Home() {
  const { files, loading, error, addFiles, clear } = useFileLibrary();
  const { printed, markPrinted, reset: resetPrinted } = usePrintedFiles();
  const [query, setQuery] = useState("");
  const [accurate, setAccurate] = useState(true);
  const [dismissedError, setDismissedError] = useState<string | null>(null);
  const pdfFrameRef = useRef<HTMLIFrameElement | null>(null);

  const visibleFiles = useMemo(() => filterFiles(files, query), [files, query]);
  const { selected, selectedId, select, step } = useSelection(files, visibleFiles);
  const conversion = useWordConversion(files);

  const isWord = selected !== null && isConvertible(selected);
  const pdf = selected ? conversion.pdfs[selected.id] : undefined;
  const conversionError = selected ? conversion.errors[selected.id] : undefined;
  const waitingForPdf = accurate && isWord && !pdf && !conversionError;

  // What the preview and printer actually use: the exact PDF when we have one.
  const viewFile = accurate && pdf ? pdf : selected;

  const { pageCount, reportWordPages } = usePageCount(waitingForPdf ? null : viewFile);

  // Convert the selected Word file as soon as it is opened.
  useEffect(() => {
    if (accurate && selected && isConvertible(selected)) void conversion.convert([selected.id]);
  }, [accurate, selected, conversion.convert]);

  const handlePrint = useCallback(() => {
    if (!selected || !viewFile || waitingForPdf) return;
    if (printFile(viewFile, pdfFrameRef.current)) markPrinted(selected.id);
  }, [selected, viewFile, waitingForPdf, markPrinted]);

  const handleClear = useCallback(() => {
    clear();
    resetPrinted();
    conversion.reset();
    setQuery("");
  }, [clear, resetPrinted, conversion.reset]);

  const handleConvertAll = useCallback(() => {
    void conversion.convert(files.filter(isConvertible).map((f) => f.id));
  }, [conversion.convert, files]);

  const handleNext = useCallback(() => step(1), [step]);
  const handlePrevious = useCallback(() => step(-1), [step]);

  useKeyboardShortcuts({ onNext: handleNext, onPrevious: handlePrevious, onPrint: handlePrint });
  const dragging = useFileDrop(addFiles);

  const pdfReady = useMemo(() => new Set(Object.keys(conversion.pdfs)), [conversion.pdfs]);
  const position = useMemo(() => {
    const index = visibleFiles.findIndex((f) => f.id === selectedId);
    return index === -1 ? null : { index: index + 1, total: visibleFiles.length };
  }, [visibleFiles, selectedId]);

  const showError = accurate && conversionError && conversionError !== dismissedError;

  return (
    <div className="print-reset flex h-screen">
      <Sidebar
        files={files}
        visibleFiles={visibleFiles}
        selectedId={selectedId}
        printed={printed}
        pdfReady={pdfReady}
        converting={conversion.converting}
        accurate={accurate}
        query={query}
        loading={loading}
        onQueryChange={setQuery}
        onSelect={select}
        onConvertAll={handleConvertAll}
        onUpload={addFiles}
        onClear={handleClear}
      />

      <main className="print-reset flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          file={selected}
          canPrint={!waitingForPdf && canPrint(viewFile)}
          isWord={isWord}
          accurate={accurate}
          converting={selected !== null && conversion.converting.has(selected.id)}
          onToggleAccurate={() => setAccurate((v) => !v)}
          onPrint={handlePrint}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />

        {showError && selected && (
          <div className="no-print flex items-start justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            <span>
              Couldn&apos;t make the exact preview: {conversionError}
              {selected.kind === "docx" && " Showing the approximate preview instead."}{" "}
              <button
                type="button"
                className="font-medium underline"
                onClick={() => {
                  setDismissedError(null);
                  conversion.retry(selected.id);
                }}
              >
                Try again
              </button>
            </span>
            <button type="button" onClick={() => setDismissedError(conversionError)} title="Dismiss">
              <X className="size-4" />
            </button>
          </div>
        )}

        <div className="print-reset min-h-0 flex-1">
          {selected && waitingForPdf ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="size-8 animate-spin text-blue-600" />
              <p className="text-sm">Preparing exact preview of {selected.name}…</p>
            </div>
          ) : viewFile ? (
            <Preview file={viewFile} pdfFrameRef={pdfFrameRef} onWordPages={reportWordPages} />
          ) : (
            <EmptyState loading={loading} error={error} onUpload={addFiles} />
          )}
        </div>

        <StatusBar file={waitingForPdf ? null : viewFile} pageCount={pageCount} position={position} />
      </main>

      {dragging && (
        <div className="no-print pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-blue-600/10 backdrop-blur-[1px]">
          <div className="rounded-xl border-2 border-dashed border-blue-500 bg-white px-8 py-6 text-lg font-medium text-blue-700 shadow-lg">
            Drop zip to load files
          </div>
        </div>
      )}
    </div>
  );
}
