"use client";

import React from "react";
import Image from "next/image";
import {
  X,
  Eye,
  Download,
  Check,
  Loader2,
  FileText,
  ExternalLink,
} from "lucide-react";

import { type IPaper } from "@/interface";
import {
  extractBracketContent,
  extractWithoutBracketContent,
} from "@/lib/utils/string";
import {
  generateFileName,
  downloadFile,
} from "@/lib/utils/download";
import { cn } from "@/lib/utils";
import PDFViewer from "@/components/newPdfViewer";
import { PaperProvider } from "@/context/PaperContext";

interface CardProps {
  paper: IPaper;
  onSelect: (paper: IPaper, isSelected: boolean) => void;
  isSelected: boolean;
  isShow?: boolean;
}

const Card = ({
  paper,
  onSelect,
  isSelected,
  isShow = true,
}: CardProps) => {
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const downloadInProgress = React.useRef(false);

  const paperContextValue = React.useMemo(
    () => ({
      paperId: paper._id,
      subject: paper.subject,
      exam: paper.exam,
      slot: paper.slot,
      year: paper.year,
    }),
    [paper._id, paper.subject, paper.exam, paper.slot, paper.year],
  );

  // Prevent background scrolling while preview is open.
  React.useEffect(() => {
    if (!previewOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreviewOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [previewOpen]);

  // Download paper.
  const handleDownload = async (selectedPaper: IPaper) => {
    if (downloadInProgress.current) return;

    downloadInProgress.current = true;
    setIsDownloading(true);

    try {
      await downloadFile(
        `/api/paper-file/${selectedPaper._id}`,
        generateFileName(selectedPaper),
      );
    } finally {
      downloadInProgress.current = false;
      setIsDownloading(false);
    }
  };

  // Handle paper selection.
  const handleCheckboxChange = () => {
    onSelect(paper, !isSelected);
  };

  // Open paper in a separate tab.
  const handlePaperOpen = () => {
    window.open(`/paper/${paper._id}`, "_blank", "noopener,noreferrer");
  };

  // Open PDF preview popup.
  const handlePreviewOpen = (event: React.MouseEvent) => {
    event.stopPropagation();
    setPreviewOpen(true);
  };

  return (
    <>
      {/* Paper Card */}
      <div
        onClick={(event) => {
          const target = event.target as HTMLElement;

          if (target.closest("button, input, label, a")) return;

          handlePaperOpen();
        }}
        className={cn(
          "group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white font-play transition-colors duration-200 hover:border-[#734DFF]/60 dark:border-white/10 dark:bg-[#171720] dark:hover:border-[#734DFF]/60",
          isSelected &&
            "border-[#734DFF] ring-2 ring-[#734DFF]/20 dark:border-[#927AFF]",
        )}
      >
        {/* Paper Thumbnail */}
        <div className="relative flex h-[180px] items-center justify-center overflow-hidden border-b border-gray-200 bg-[#F5F4FA] dark:border-white/10 dark:bg-[#20202B] md:h-[210px]">
          {paper.thumbnail_url ? (
            <Image
              src={paper.thumbnail_url}
              alt={paper.subject}
              width={320}
              height={180}
              className="h-full w-full object-contain p-4"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#734DFF]/15 bg-white text-[#734DFF] dark:border-white/10 dark:bg-[#292635] dark:text-[#B8A5FF]">
              <FileText size={32} strokeWidth={1.5} />
            </div>
          )}

          <span className="absolute right-3 top-3 rounded-md border border-gray-200 bg-white px-2 py-1 text-[10px] font-semibold tracking-wide text-gray-600 dark:border-white/10 dark:bg-[#171720] dark:text-gray-300">
            PDF
          </span>
        </div>

        {/* Paper Information */}
        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
          {/* Subject Code and Answer Key */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-[#734DFF]/10 px-2 py-1 text-xs font-semibold text-[#6541D8] dark:bg-[#734DFF]/20 dark:text-[#B8A5FF]">
              {extractBracketContent(paper.subject) ?? "SUBJECT"}
            </span>

            {paper.answer_key_included && (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <Check size={14} />
                Answer Key
              </span>
            )}
          </div>

          {/* Subject Name */}
          <h3 className="line-clamp-2 min-h-[48px] text-base font-semibold leading-6 text-gray-900 dark:text-gray-100">
            {extractWithoutBracketContent(paper.subject)}
          </h3>

          {/* Paper Metadata */}
          <div className="flex flex-wrap gap-1.5">
            {[paper.exam, paper.slot, paper.year, paper.semester].map(
              (detail, index) => (
                <span
                  key={index}
                  className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
                >
                  {detail}
                </span>
              ),
            )}

            {paper.school && (
              <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                {paper.school}
              </span>
            )}
          </div>
        </div>

        {/* Card Actions */}
        <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-4 py-3 dark:border-white/10 sm:px-5">
          {isShow ? (
            <label
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
              onClick={(event) => event.stopPropagation()}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={handleCheckboxChange}
                className="h-4 w-4 cursor-pointer accent-[#734DFF]"
              />
              Select
            </label>
          ) : (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              DSU Papers
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreviewOpen}
              aria-label="Preview paper"
              title="Preview paper"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-[#734DFF] hover:text-[#734DFF] dark:border-white/15 dark:text-gray-300 dark:hover:text-[#B8A5FF]"
            >
              <Eye size={18} />
            </button>

            <button
              type="button"
              disabled={isDownloading}
              aria-busy={isDownloading}
              aria-label={
                isDownloading ? "Downloading paper" : "Download paper"
              }
              title={
                isDownloading ? "Downloading paper…" : "Download paper"
              }
              onClick={(event) => {
                event.stopPropagation();
                void handleDownload(paper);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#734DFF] text-white transition-colors hover:bg-[#5E35D5] disabled:cursor-wait disabled:opacity-50"
            >
              {isDownloading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Download size={18} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Paper preview"
        >
          <div
            className="relative flex h-full max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#171720] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Preview Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#20202c] px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#734DFF]/20 text-[#B8A5FF] sm:flex">
                  <FileText size={21} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B8A5FF]">
                    DSU Papers
                  </p>

                  <h2 className="mt-1 truncate text-sm font-semibold text-white sm:text-base">
                    {extractWithoutBracketContent(paper.subject)}
                  </h2>

                  <p className="mt-1 truncate text-xs text-gray-400">
                    {paper.exam} · {paper.slot} · {paper.year}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void handleDownload(paper);
                  }}
                  disabled={isDownloading}
                  title="Download paper"
                  aria-label="Download paper"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-[#734DFF] disabled:opacity-50"
                >
                  {isDownloading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Download size={18} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-red-500"
                  aria-label="Close paper preview"
                  title="Close preview"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* PDF Viewer */}
            <div className="min-h-0 flex-1 bg-[#070114]">
              <PaperProvider value={paperContextValue}>
                <PDFViewer
                  url={`/api/paper-file/${paper._id}`}
                  name={generateFileName(paper).replace(/\.[^.]+$/, "")}
                  className="h-full overflow-hidden"
                  height="100%"
                  hideControls={true}
                  backgroundColor="transparent"
                  hideScrollbar={true}
                />
              </PaperProvider>
            </div>

            {/* Preview Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#20202c] px-4 py-2.5">
              <p className="truncate text-xs text-gray-400">
                {paper.school ?? "DSU"} · {paper.semester}
              </p>

              <a
                href={`/paper/${paper._id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#B8A5FF] transition-colors hover:text-white"
              >
                Open full page
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Card;