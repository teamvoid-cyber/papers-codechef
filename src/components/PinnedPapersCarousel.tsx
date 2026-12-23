
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { type IUpcomingPaper, type ApiResponse } from "@/interface";
import { Bookmark, Plus, Sparkles } from "lucide-react";
import UpcomingPaper from "./UpcomingPaper";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { chunkArray } from "@/lib/utils/array";
import SkeletonPaperCard from "./SkeletonPaperCard";
import PinnedModal from "./ui/PinnedModal";
import { readPinnedSubjects } from "@/lib/utils/pinned-subjects";

interface UserPaperResponse {
  subject: string;
  slots: string[];
}

function PinnedPapersCarousel() {
  const [isLoading, setIsLoading] = useState(true);
  const [chunkSize, setChunkSize] = useState<number>(4);
  const [displayPapers, setDisplayPapers] = useState<IUpcomingPaper[]>([]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 540) {
        setChunkSize(2);
      } else if (window.innerWidth <= 920) {
        setChunkSize(4);
      } else {
        setChunkSize(8);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchPapers = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) setIsLoading(true);

      const storedSubjects = readPinnedSubjects();

      const response = await axios.post<ApiResponse<UserPaperResponse[]>>(
        "/api/user-papers",
        storedSubjects,
      );

      const fetchedPapers = response.data.data ?? [];

      const fetchedSubjectsSet = new Set(
        fetchedPapers.map((paper) => paper.subject),
      );

      const storedSubjectsArray = Array.isArray(storedSubjects)
        ? storedSubjects
        : [];

      const missingSubjects = storedSubjectsArray
        .filter((subject: string) => !fetchedSubjectsSet.has(subject))
        .map((subject: string) => ({
          subject,
          slots: [],
        }));

      const allDisplayPapers = [...fetchedPapers, ...missingSubjects];

      allDisplayPapers.sort((a, b) => {
        const aIndex = storedSubjectsArray.indexOf(a.subject);
        const bIndex = storedSubjectsArray.indexOf(b.subject);

        return (
          (aIndex === -1 ? Number.MAX_SAFE_INTEGER : aIndex) -
          (bIndex === -1 ? Number.MAX_SAFE_INTEGER : bIndex)
        );
      });

      setDisplayPapers(allDisplayPapers);
    } catch (error) {
      console.error("Failed to fetch pinned papers:", error);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPapers(true);
  }, [fetchPapers]);

  useEffect(() => {
    const handleSubjectsChange = () => {
      void fetchPapers();
    };

    window.addEventListener("userSubjectsChanged", handleSubjectsChange);

    return () => {
      window.removeEventListener("userSubjectsChanged", handleSubjectsChange);
    };
  }, [fetchPapers]);

  const chunkedPapers = chunkArray(displayPapers, chunkSize);

  if (chunkedPapers.length > 0) {
    const lastChunkIndex = chunkedPapers.length - 1;

    if ((chunkedPapers[lastChunkIndex]?.length ?? 0) < chunkSize) {
      chunkedPapers[lastChunkIndex] = [
        ...(chunkedPapers[lastChunkIndex] ?? []),
        { subject: "add_subject_button", slots: [] } as IUpcomingPaper,
      ];
    } else {
      chunkedPapers.push([
        { subject: "add_subject_button", slots: [] } as IUpcomingPaper,
      ]);
    }
  }

  const plugins = [Autoplay({ delay: 8000, stopOnInteraction: true })];

  const renderAddSubjectCard = (key: string | number) => (
    <div
      key={key}
      className="group flex h-full min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50 p-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-purple-500 hover:shadow-md dark:border-purple-400/30 dark:from-[#211c35] dark:to-[#1c1b2b] dark:hover:border-purple-400"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-purple-700 transition-transform group-hover:scale-110 dark:bg-purple-500/15 dark:text-purple-300">
        <Plus size={23} />
      </div>

      <p className="font-semibold text-gray-900 dark:text-white">
        Add a Subject
      </p>

      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        Personalise your collection
      </p>

      <div className="mt-3">
        <PinnedModal triggerName="Add Subjects" page="Carousel" />
      </div>
    </div>
  );

  return (
    <div className="mt-5 px-4 md:mt-4 md:px-6">
      {isLoading ? (
        <div
          className={`grid gap-4 ${
            chunkSize === 2
              ? "grid-cols-1"
              : chunkSize === 4
                ? "grid-cols-2"
                : "grid-cols-4"
          }`}
        >
          <SkeletonPaperCard length={chunkSize} />
        </div>
      ) : displayPapers.length > 0 ? (
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          plugins={plugins}
          className="w-full"
        >
          {displayPapers.length + 1 > chunkSize && (
            <div className="mb-4 flex justify-end gap-2">
              <CarouselPrevious className="relative left-0 top-0 h-9 w-9 translate-y-0 border-purple-200 bg-white text-purple-700 hover:bg-purple-50 dark:border-purple-400/20 dark:bg-[#211c35] dark:text-purple-300 dark:hover:bg-[#302747]" />

              <CarouselNext className="relative right-0 top-0 h-9 w-9 translate-y-0 border-purple-200 bg-white text-purple-700 hover:bg-purple-50 dark:border-purple-400/20 dark:bg-[#211c35] dark:text-purple-300 dark:hover:bg-[#302747]" />
            </div>
          )}

          <CarouselContent>
            {chunkedPapers.map((paperGroup, index) => {
              const columns = chunkSize === 2 ? 1 : chunkSize === 4 ? 2 : 4;
              const rows = Math.max(
                1,
                Math.ceil(paperGroup.length / columns),
              );

              const placeholdersNeeded =
                columns * rows - paperGroup.length;

              return (
                <CarouselItem
                  key={`carousel-item-${index}`}
                  className={`grid ${
                    columns === 1
                      ? "grid-cols-1"
                      : columns === 2
                        ? "grid-cols-2"
                        : "grid-cols-4"
                  } ${rows === 1 ? "grid-rows-1" : "grid-rows-2"} gap-4 lg:auto-rows-fr`}
                >
                  {paperGroup.map((paper, subIndex) =>
                    paper.subject === "add_subject_button" ? (
                      renderAddSubjectCard(subIndex)
                    ) : (
                      <div key={subIndex} className="h-full">
                        <UpcomingPaper
                          subject={paper.subject}
                          slots={paper.slots}
                        />
                      </div>
                    ),
                  )}

                  {Array.from({ length: placeholdersNeeded }).map(
                    (_, placeholderIndex) => (
                      <div
                        key={`placeholder-${placeholderIndex}`}
                        className="invisible h-full"
                      />
                    ),
                  )}
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-dashed border-purple-200 bg-gradient-to-br from-purple-50 via-white to-indigo-50 px-6 py-10 text-center dark:border-purple-400/20 dark:from-[#211c35] dark:via-[#171720] dark:to-[#1c1b2b] md:py-14">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-purple-400/10 blur-3xl" />

          <div className="relative mx-auto flex max-w-md flex-col items-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
              <Bookmark size={30} />
            </div>

            <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">
              <Sparkles size={14} />
              Your study collection
            </div>

            <h3 className="text-xl font-bold text-gray-900 dark:text-white md:text-2xl">
              Nothing pinned yet
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
              Pin your favourite subjects to keep their question papers
              within easy reach.
            </p>

            <div className="mt-6">
              <PinnedModal triggerName="Explore Subjects" page="Carousel" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PinnedPapersCarousel;
