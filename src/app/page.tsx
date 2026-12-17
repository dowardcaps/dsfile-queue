"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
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
  const { files, loading, error, addFiles, addConverted, clear } = useFileLibrary();
  const { printed, markPrinted, reset: resetPrinted } = usePrintedFiles();
  const [query, setQuery] = useState("");
  const pdfFrameRef = useRef<HTMLIFrameElement | null>(null);

  const visibleFiles = useMemo(() => filterFiles(files, query), [files, query]);
  const { selected, selectedId, select, step } = useSelection(files, visibleFiles);
  const { pageCount, reportWordPages } = usePageCount(selected);

  const conversion = useWordConversion({
    files,
    addConverted,
    onConverted: (pdf) => select(pdf.id),
  });

  const handlePrint = useCallback(() => {
    if (!selected) return;
    if (printFile(selected, pdfFrameRef.current)) markPrinted(selected.id);
  }, [selected, markPrinted]);

  const handleClear = useCallback(() => {
    clear();
    resetPrinted();
    conversion.reset();
    setQuery("");
  }, [clear, resetPrinted, conversion]);

  const handleNext = useCallback(() => step(1), [step]);
  const handlePrevious = useCallback(() => step(-1), [step]);

  useKeyboardShortcuts({ onNext: handleNext, onPrevious: handlePrevious, onPrint: handlePrint });
  const dragging = useFileDrop(addFiles);

  const selectedIsWord = selected !== null && isConvertible(selected);
  const position = useMemo(() => {
    const index = visibleFiles.findIndex((f) => f.id === selectedId);
    return index === -1 ? null : { index: index + 1, total: visibleFiles.length };
  }, [visibleFiles, selectedId]);

  return (
    <div className="print-reset flex h-screen">
      <Sidebar
        files={files}
        visibleFiles={visibleFiles}
        selectedId={selectedId}
        printed={printed}
        checked={conversion.checked}
        converting={conversion.converting}
        convertedByWordId={conversion.convertedByWordId}
        query={query}
        loading={loading}
        onQueryChange={setQuery}
        onSelect={select}
        onToggleChecked={conversion.toggleChecked}
        onCheckAllWord={conversion.checkAllWord}
        onUncheckAll={conversion.uncheckAll}
        onConvertChecked={() => conversion.convert(Array.from(conversion.checked))}
        onUpload={addFiles}
        onClear={handleClear}
      />

      <main className="print-reset flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          file={selected}
          canPrint={canPrint(selected)}
          convertible={selectedIsWord}
          converting={selected !== null && conversion.converting.has(selected.id)}
          convertedPdf={selected ? (conversion.convertedByWordId.get(selected.id) ?? null) : null}
          onPrint={handlePrint}
          onConvert={() => selected && conversion.convert([selected.id])}
          onOpenPdf={select}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />

        {conversion.error && (
          <div className="no-print flex items-start justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            <span>{conversion.error}</span>
            <button type="button" onClick={conversion.dismissError} title="Dismiss">
              <X className="size-4" />
            </button>
          </div>
        )}

        <div className="print-reset min-h-0 flex-1">
          {selected ? (
            <Preview file={selected} pdfFrameRef={pdfFrameRef} onWordPages={reportWordPages} />
          ) : (
            <EmptyState loading={loading} error={error} onUpload={addFiles} />
          )}
        </div>

        <StatusBar file={selected} pageCount={pageCount} position={position} />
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
