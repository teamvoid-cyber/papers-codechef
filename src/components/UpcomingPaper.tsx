
"use client";

import {
  extractBracketContent,
  extractWithoutBracketContent,
} from "@/lib/utils/string";

import { useRouter } from "next/navigation";
import { Pin, FileText, ArrowUpRight } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useCourses } from "@/context/courseContext";
import { Capsule } from "@/components/ui/capsule";
import { readPinnedSubjects } from "@/lib/utils/pinned-subjects";

interface PaperCardProps {
  subject: string;
  slots: string[];
}

export default function PaperCard({ subject, slots }: PaperCardProps) {
  const router = useRouter();
  const courseName = extractWithoutBracketContent(subject);
  const courseCode = extractBracketContent(subject);
  const { courses } = useCourses();

  const [pinned, setPinned] = useState<boolean>(false);
  const [paperCount, setPaperCount] = useState<number>(0);

  const handlePinToggle = () => {
    const current = !pinned;
    setPinned(current);

    const saved = readPinnedSubjects();

    const updated = current
      ? [...new Set([...saved, subject])]
      : saved.filter((s) => s !== subject);

    localStorage.setItem("userSubjects", JSON.stringify(updated));
    window.dispatchEvent(new Event("userSubjectsChanged"));

    if (!current) {
      window.dispatchEvent(new Event("updatePapers"));
    }
  };

  useEffect(() => {
    const currentPinnedSubjects = readPinnedSubjects();

    setPinned(
      Array.isArray(currentPinnedSubjects) &&
        currentPinnedSubjects.includes(subject),
    );

    if (courseName && Array.isArray(courses)) {
      const matchedCourse = courses.find(
        (course) => course.name === subject,
      );

      setPaperCount(matchedCourse?.count ?? 0);
    } else {
      setPaperCount(0);
    }
  }, [subject, courseName, courses]);

  const handleCardClick = () => {
    const queryParams = new URLSearchParams({ subject });
    router.push(`/catalogue?${queryParams.toString()}`);
  };

  return (
    <div
      onClick={handleCardClick}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      className="group relative flex h-full min-h-[190px] cursor-pointer flex-col overflow-hidden rounded-2xl border border-purple-200/80 bg-white text-gray-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-400 hover:shadow-xl hover:shadow-purple-950/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 dark:border-white/10 dark:bg-[#171720] dark:text-white dark:hover:border-purple-500/50"
    >
      {/* Top gradient accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-purple-600 via-indigo-500 to-purple-400" />

      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-purple-500/10 blur-3xl transition-all duration-300 group-hover:bg-purple-500/20" />

      {/* Header */}
      <div className="relative flex items-start justify-between gap-3 border-b border-purple-100/80 p-4 dark:border-white/10">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center rounded-md bg-purple-50 px-2.5 py-1 text-xs font-bold tracking-wider text-purple-700 dark:bg-purple-500/10 dark:text-purple-300">
            {courseCode ?? "SUBJECT"}
          </div>

          <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
            <FileText size={13} />
            {paperCount > 0
              ? `${paperCount} papers available`
              : "Explore question papers"}
          </p>
        </div>

        <button
          type="button"
          aria-label={pinned ? "Unpin subject" : "Pin subject"}
          aria-pressed={pinned}
          title={pinned ? "Unpin subject" : "Pin subject"}
          onClick={(e) => {
            e.stopPropagation();
            handlePinToggle();
          }}
          className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600 transition-all duration-200 hover:scale-105 hover:bg-purple-100 active:scale-95 dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-300 dark:hover:bg-purple-500/20"
        >
          <Pin
            className={`h-[18px] w-[18px] transition-all duration-200 ${
              pinned
                ? "fill-purple-500 text-purple-600 dark:fill-purple-400 dark:text-purple-300"
                : "fill-transparent"
            }`}
          />
        </button>
      </div>

      {/* Subject details */}
      <div className="relative flex flex-1 flex-col justify-between p-4">
        <div>
          <h2 className="line-clamp-2 font-play text-base font-bold leading-snug text-gray-900 transition-colors group-hover:text-purple-700 dark:text-white dark:group-hover:text-purple-300 md:text-lg">
            {courseName}
          </h2>

          <div className="mt-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-500">
              Available slots
            </p>

            <div className="flex flex-wrap gap-2">
              {slots.length > 0 ? (
                [...slots].sort().map((slotValue, index) => (
                  <Capsule key={`${slotValue}-${index}`}>
                    {slotValue}
                  </Capsule>
                ))
              ) : (
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  No slot information available
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-purple-100/70 pt-3 dark:border-white/10">
          <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">
            View question papers
          </span>

          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-50 text-purple-600 transition-all duration-200 group-hover:translate-x-1 group-hover:bg-purple-600 group-hover:text-white dark:bg-purple-500/10 dark:text-purple-300 dark:group-hover:bg-purple-500 dark:group-hover:text-white">
            <ArrowUpRight size={16} />
          </div>
        </div>
      </div>
    </div>
  );
}
