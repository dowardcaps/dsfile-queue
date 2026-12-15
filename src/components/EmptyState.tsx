"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";

interface EmptyStateProps {
  loading: boolean;
  error: string | null;
  onUpload: (files: File[]) => void;
}

export function EmptyState({ loading, error, onUpload }: EmptyStateProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
        <Upload className="size-7" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-slate-800">Upload the customer&apos;s zip</h2>
        <p className="mt-1 text-sm text-slate-500">
          Drop a .zip here, or pick one. PDFs and Word files open in the list on the left.
        </p>
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Reading zip…" : "Choose zip file"}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".zip,.pdf,.docx,.doc,.jpg,.jpeg,.png,.webp,.gif"
        className="hidden"
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          if (picked.length > 0) onUpload(picked);
          e.target.value = "";
        }}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
