"use client";

import type { RefObject } from "react";
import { FileQuestion } from "lucide-react";
import type { ViewerFile } from "@/lib/types";
import { DocxPreview } from "./DocxPreview";

interface PreviewProps {
  file: ViewerFile;
  pdfFrameRef: RefObject<HTMLIFrameElement | null>;
  onWordPages: (id: string, count: number) => void;
}

export function Preview({ file, pdfFrameRef, onWordPages }: PreviewProps) {
  switch (file.kind) {
    case "pdf":
      return (
        <iframe
          key={file.id}
          ref={pdfFrameRef}
          src={file.url}
          title={file.name}
          className="h-full w-full border-0 bg-slate-200"
        />
      );

    case "docx":
      return (
        <DocxPreview
          key={file.id}
          file={file}
          onPages={(count) => onWordPages(file.id, count)}
        />
      );

    case "image":
      return (
        <div className="print-reset flex h-full items-start justify-center overflow-auto bg-slate-200 p-6 print:p-[10mm]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={file.url}
            alt={file.name}
            draggable={false}
            className="h-auto max-w-full bg-white shadow print:max-h-[277mm] print:shadow-none"
          />
        </div>
      );

    case "doc":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-slate-500">
          <FileQuestion className="size-10" />
          <p className="max-w-sm text-sm">
            Old <span className="font-medium text-slate-700">.doc</span> files can only be previewed as
            a PDF. Turn on <span className="font-medium text-slate-700">Exact preview</span> in the top
            bar (it needs LibreOffice installed).
          </p>
        </div>
      );

    default:
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-slate-500">
          <FileQuestion className="size-10" />
          <p className="max-w-sm text-sm">
            <span className="font-medium text-slate-700">.{file.ext || "unknown"}</span> files can&apos;t
            be previewed here. Open the original to print it.
          </p>
          <a
            href={file.url}
            download={file.name}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            Download {file.name}
          </a>
        </div>
      );
  }
}
