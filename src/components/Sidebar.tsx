"use client";

import { useEffect, useRef } from "react";
import { Check, FileImage, FileQuestion, FileText, Plus, Search, Trash2 } from "lucide-react";
import { formatSize } from "@/lib/files";
import type { ViewerFile } from "@/lib/types";

interface SidebarProps {
  files: ViewerFile[];
  visibleFiles: ViewerFile[];
  selectedId: string | null;
  printed: ReadonlySet<string>;
  query: string;
  loading: boolean;
  onQueryChange: (value: string) => void;
  onSelect: (id: string) => void;
  onUpload: (files: File[]) => void;
  onClear: () => void;
}

function KindIcon({ kind }: { kind: ViewerFile["kind"] }) {
  if (kind === "image") return <FileImage className="size-4 shrink-0 text-emerald-600" />;
  if (kind === "unsupported") return <FileQuestion className="size-4 shrink-0 text-slate-400" />;
  return (
    <FileText
      className={`size-4 shrink-0 ${kind === "pdf" ? "text-red-600" : "text-blue-600"}`}
    />
  );
}

export function Sidebar({
  files,
  visibleFiles,
  selectedId,
  printed,
  query,
  loading,
  onQueryChange,
  onSelect,
  onUpload,
  onClear,
}: SidebarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <aside className="no-print flex h-full w-80 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 p-3">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search files"
            className="w-full rounded-md border border-slate-300 py-1.5 pl-8 pr-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </label>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          title="Upload zip"
          className="flex size-8 items-center justify-center rounded-md bg-blue-600 text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="size-4" />
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".zip,.pdf,.docx,.jpg,.jpeg,.png,.webp,.gif"
          className="hidden"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            if (picked.length > 0) onUpload(picked);
            e.target.value = "";
          }}
        />
      </div>

      <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-500">
        <span>
          {files.length === 0
            ? "No files"
            : `${visibleFiles.length} of ${files.length} files · ${printed.size} printed`}
        </span>
        {files.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 text-slate-500 hover:text-red-600"
          >
            <Trash2 className="size-3.5" /> Clear
          </button>
        )}
      </div>

      <ul className="flex-1 overflow-y-auto px-2 pb-2">
        {visibleFiles.map((file) => {
          const active = file.id === selectedId;
          return (
            <li key={file.id}>
              <button
                ref={active ? activeRef : undefined}
                type="button"
                onClick={() => onSelect(file.id)}
                title={file.path}
                className={`mb-1 flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left text-sm transition ${
                  active
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <KindIcon kind={file.kind} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-slate-800">{file.name}</span>
                  <span className="block text-xs text-slate-500">
                    {file.ext.toUpperCase() || "FILE"} · {formatSize(file.size)}
                  </span>
                </span>
                {printed.has(file.id) && (
                  <Check className="size-4 shrink-0 text-emerald-600" aria-label="Printed" />
                )}
              </button>
            </li>
          );
        })}

        {files.length > 0 && visibleFiles.length === 0 && (
          <li className="px-2 py-6 text-center text-sm text-slate-500">No files match your search.</li>
        )}
      </ul>
    </aside>
  );
}
