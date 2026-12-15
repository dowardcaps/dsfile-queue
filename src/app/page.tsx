"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { Preview } from "@/components/Preview";
import { Sidebar } from "@/components/Sidebar";
import { useFileDrop } from "@/hooks/useFileDrop";
import { useFileLibrary } from "@/hooks/useFileLibrary";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { usePrintedFiles } from "@/hooks/usePrintedFiles";
import { useSelection } from "@/hooks/useSelection";
import { filterFiles } from "@/lib/files";
import { canPrint, printFile } from "@/lib/print";

export default function Home() {
  const { files, loading, error, addFiles, clear } = useFileLibrary();
  const { printed, markPrinted, reset } = usePrintedFiles();
  const [query, setQuery] = useState("");
  const pdfFrameRef = useRef<HTMLIFrameElement | null>(null);

  const visibleFiles = useMemo(() => filterFiles(files, query), [files, query]);
  const { selected, selectedId, select, step } = useSelection(files, visibleFiles);

  const handlePrint = useCallback(() => {
    if (!selected) return;
    if (printFile(selected, pdfFrameRef.current)) markPrinted(selected.id);
  }, [selected, markPrinted]);

  const handleClear = useCallback(() => {
    clear();
    reset();
    setQuery("");
  }, [clear, reset]);

  const handleNext = useCallback(() => step(1), [step]);
  const handlePrevious = useCallback(() => step(-1), [step]);

  useKeyboardShortcuts({ onNext: handleNext, onPrevious: handlePrevious, onPrint: handlePrint });
  const dragging = useFileDrop(addFiles);

  return (
    <div className="print-reset flex h-screen">
      <Sidebar
        files={files}
        visibleFiles={visibleFiles}
        selectedId={selectedId}
        printed={printed}
        query={query}
        loading={loading}
        onQueryChange={setQuery}
        onSelect={select}
        onUpload={addFiles}
        onClear={handleClear}
      />

      <main className="print-reset flex min-w-0 flex-1 flex-col">
        <Header
          file={selected}
          canPrint={canPrint(selected)}
          onPrint={handlePrint}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />

        <div className="print-reset min-h-0 flex-1">
          {selected ? (
            <Preview file={selected} pdfFrameRef={pdfFrameRef} />
          ) : (
            <EmptyState loading={loading} error={error} onUpload={addFiles} />
          )}
        </div>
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
