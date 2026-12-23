
"use client";

import React from "react";
import { type IPaper } from "@/interface";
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

import {
  extractBracketContent,
  extractWithoutBracketContent,
} from "@/lib/utils/string";

import {
  generateFileName,
  downloadFile,
} from "@/lib/utils/download";

import { Capsule } from "@/components/ui/capsule";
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
    window.open(`/paper/${paper._id}`, "_blank");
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

          if (target.closest("button, input, svg")) return;

          handlePaperOpen();
        }}
        className={cn(
          "group cursor-pointer overflow-hidden rounded-xl border border-[#734DFF]/30 bg-white font-play shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#734DFF] hover:shadow-lg dark:border-[#36266D] dark:bg-[#171720] dark:hover:bg-[#20202c]",
          isSelected &&
            "-translate-y-0.5 border-[#734DFF] bg-[#EFEAFF] shadow-md ring-2 ring-[#7480FF] dark:bg-[#262635]",
        )}
      >
        {/* Thumbnail */}
        <div className="relative overflow-hidden bg-[#F4F1FF] dark:bg-[#20202c]">
          {paper.thumbnail_url ? (
            <Image
              src={paper.thumbnail_url}
              alt={paper.subject}
              width={320}
              height={180}
              className="h-[180px] w-full object-cover p-3 transition-transform duration-300 group-hover:scale-[1.03] md:h-[220px]"
            />
          ) : (
            <div className="flex h-[180px] w-full items-center justify-center text-[#734DFF] md:h-[220px]">
              <FileText size={52} strokeWidth={1.3} />
            </div>
          )}

          {/* Preview Badge */}
          <div className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
            PDF Paper
          </div>
        </div>

        {/* Paper Information */}
        <div className="space-y-3 p-4">
          {/* Subject Code */}
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md bg-[#734DFF]/10 px-2.5 py-1 text-xs font-semibold text-[#734DFF] dark:bg-[#734DFF]/20 dark:text-[#B8A5FF]">
              {extractBracketContent(paper.subject) ?? "SUBJECT"}
            </span>

            {paper.answer_key_included && (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check size={14} />
                Answer Key
              </span>
            )}
          </div>

          {/* Subject Name */}
          <h3 className="line-clamp-2 min-h-[48px] text-base font-semibold leading-6 text-gray-900 dark:text-white">
            {extractWithoutBracketContent(paper.subject)}
          </h3>

          {/* Paper Details */}
          <div className="flex flex-wrap gap-2">
            <Capsule>{paper.exam}</Capsule>
            <Capsule>{paper.slot}</Capsule>
            <Capsule>{paper.year}</Capsule>
            <Capsule>{paper.semester}</Capsule>

            {paper.school && <Capsule>{paper.school}</Capsule>}
          </div>
        </div>

        {/* Card Actions */}
        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 dark:border-white/10">
          {/* Selection */}
          {isShow ? (
            <label
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
              onClick={(event) => event.stopPropagation()}
            >
              <input
                checked={isSelected}
                onChange={handleCheckboxChange}
                onClick={(event) => event.stopPropagation()}
                className="h-4 w-4 cursor-pointer accent-[#734DFF]"
                type="checkbox"
              />
              Select
            </label>
          ) : (
            <span className="text-xs text-gray-400">
              DSU Papers
            </span>
          )}

          {/* Preview and Download */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreviewOpen}
              aria-label="Preview paper"
              title="Preview paper"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#734DFF]/10 text-[#734DFF] transition hover:bg-[#734DFF] hover:text-white dark:bg-[#734DFF]/20 dark:text-[#B8A5FF] dark:hover:bg-[#734DFF] dark:hover:text-white"
            >
              <Eye size={19} />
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
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#734DFF] text-white transition hover:bg-[#5E35D5] disabled:cursor-wait disabled:opacity-50"
            >
              {isDownloading ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Download size={19} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Improved PDF Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreviewOpen(false)}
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
                  <p className="text-xs font-semibold uppercase tracking-wider text-purple-400">
                    DSU Academic Repository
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
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-[#734DFF] disabled:opacity-50"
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
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500"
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

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#20202c] px-4 py-2.5">
              <p className="truncate text-xs text-gray-400">
                {paper.school ?? "DSU"}· {paper.semester}
              </p>

              <a
                href={`/paper/${paper._id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#B8A5FF] transition hover:text-white"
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
