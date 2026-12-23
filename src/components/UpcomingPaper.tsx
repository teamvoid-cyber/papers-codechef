
import {
  extractBracketContent,
  extractWithoutBracketContent,
} from "@/lib/utils/string";

import { useRouter } from "next/navigation";
import { Pin } from "lucide-react";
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
      className="group h-full cursor-pointer overflow-hidden rounded-2xl
        border border-purple-200 bg-white text-gray-900
        shadow-sm transition-all duration-300
        hover:-translate-y-1 hover:border-purple-400
        hover:shadow-xl hover:shadow-purple-950/10
        dark:border-white/10 dark:bg-[#171126]
        dark:text-white dark:hover:border-purple-500/50"
    >
      <div className="border-b border-purple-100 p-3 dark:border-white/10">
        <div className="flex items-start justify-between">
          <div className="px-2 py-1">
            <h2 className="font-play text-base font-bold md:text-lg md:tracking-widest">
              {courseCode}
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {paperCount
                ? `Papers available: ${paperCount}`
                : "Click to explore"}
            </p>
          </div>

          <button
            type="button"
            aria-label={pinned ? "Unpin subject" : "Pin subject"}
            onClick={(e) => {
              e.stopPropagation();
              handlePinToggle();
            }}
            className="z-10 mt-1 rounded-xl p-2 text-gray-700
              transition-colors hover:bg-purple-100
              dark:text-white dark:hover:bg-white/10"
          >
            <Pin
              className={`h-5 w-5 transition-all duration-200 ${
                pinned
                  ? "fill-violet-400 text-violet-500"
                  : "fill-transparent text-current hover:fill-violet-400"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex h-full flex-col justify-between p-4">
        <h2 className="mt-2 font-play text-base font-bold md:text-xl">
          {courseName}
        </h2>

        <div className="mt-4 flex flex-wrap gap-2 font-play">
          {[...slots].sort().map((slotValue, index) => (
            <Capsule key={`${slotValue}-${index}`}>
              {slotValue}
            </Capsule>
          ))}
        </div>
      </div>
    </div>
  );
}
