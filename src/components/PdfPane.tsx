"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Use the worker from pdfjs-dist that ships with react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const pdfOptions = {
  cMapUrl: "/cmaps/",
  standardFontDataUrl: "/standard_fonts/",
};

type Props = {
  src: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
};

export default function PdfPane({ src, label, selected, onSelect }: Props) {
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const renderWidth = containerWidth ? containerWidth - 16 : 600;

  return (
    <div
      className={`flex flex-col rounded-xl border-2 transition-all bg-white shadow-sm overflow-hidden ${
        selected
          ? "border-blue-600 ring-4 ring-blue-100"
          : "border-gray-200 hover:border-gray-400"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900">{label}</span>
          {selected && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
              <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd"/></svg>
              Selected
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.5, s - 0.15))}
            className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs hover:bg-gray-100"
            aria-label="Zoom out"
          >
            −
          </button>
          <span className="text-xs text-gray-600 w-10 text-center tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.5, s + 0.15))}
            className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs hover:bg-gray-100"
            aria-label="Zoom in"
          >
            +
          </button>
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs hover:bg-gray-100"
            title="Open in new tab"
          >
            Open
          </a>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto bg-gray-100"
        style={{ minHeight: 480, maxHeight: "70vh" }}
      >
        <div className="flex flex-col items-center py-3">
          <Document
            file={src}
            options={pdfOptions}
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            onLoadProgress={({ loaded, total }) => {
              if (total) setLoadProgress(Math.round((loaded / total) * 100));
            }}
            loading={
              <div className="flex flex-col items-center gap-2 py-12 text-sm text-gray-500">
                <div className="animate-pulse">Loading PDF…</div>
                {loadProgress > 0 && (
                  <div className="text-xs">{loadProgress}%</div>
                )}
              </div>
            }
            error={
              <div className="py-12 text-sm text-red-600">
                Could not load PDF. Try the “Open” button.
              </div>
            }
          >
            {Array.from({ length: numPages }, (_, i) => (
              <div key={`page-${i + 1}`} className="mb-3 shadow-md">
                <Page
                  pageNumber={i + 1}
                  width={renderWidth * scale}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                  loading={
                    <div className="bg-white" style={{ width: renderWidth * scale, height: 600 }} />
                  }
                />
              </div>
            ))}
          </Document>
        </div>
      </div>

      <button
        type="button"
        onClick={onSelect}
        className={`w-full py-3 text-sm font-semibold transition-colors ${
          selected
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-white text-blue-700 hover:bg-blue-50 border-t border-gray-200"
        }`}
      >
        {selected ? "✓ This is my pick" : `Pick ${label}`}
      </button>
    </div>
  );
}
