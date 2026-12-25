"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import posthog from "posthog-js";
import { Filter, Pin, BookOpen, Layers } from "lucide-react";

import { Button } from "@/components/ui/button";
import { type IPaper, type Filters, type ApiResponse } from "@/interface";
import { useCourses } from "@/context/courseContext";
import { FilterProvider, useFilters } from "@/context/filterContext";
import { readPinnedSubjects } from "@/lib/utils/pinned-subjects";

import Card from "./Card";
import Loader from "./ui/loader";
import SideBar from "./SideBar";
import Error from "./Error";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "./ui/sheet";
import SearchBarChild from "./Searchbar/searchbar-child";
import EmptyState from "./ui/EmptyState";
import SelectionToolbar from "./SelectionToolbar";
import SortComponent from "./ui/sorting";

const CatalogueContentInner = ({
  subject,
}: {
  subject: string | null;
}) => {
  const [isMounted, setIsMounted] = useState(false);
  const searchParams = useSearchParams();

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [relatedSubjects, setRelatedSubjects] = useState<string[]>([]);

  const { courses } = useCourses();

  const [sortOption, setSortOption] = useState<
    "asc" | "desc" | "none"
  >("none");

  const {
    selectedExams,
    selectedSlots,
    selectedYears,
    selectedSemesters,
    selectedCampuses,
    selectedAnswerKeyIncluded,
    papers,
    filteredPapers,
    appliedFilters,
    filtersPulled,
    currentPage,
    paginatedPapers,
    totalPages,
    selectedPapers,
    setPapers,
    setFilterOptions,
    setSelectedExams,
    setSelectedSlots,
    setSelectedYears,
    setSelectedSemesters,
    setSelectedCampuses,
    setSelectedAnswerKeyIncluded,
    setAppliedFilters,
    setCurrentPage,
    setFilteredPapers,
    handleSelectPaper,
    handleSelectAll,
    handleDeselectAll,
    handleDownloadSelected,
    isDownloading,
  } = useFilters();

  const activePaperCount = appliedFilters
    ? filteredPapers.length
    : papers.length;

  const subjectName = subject?.split(" [")[0] ?? "Paper Catalogue";
  const subjectCode = subject?.match(/\[([^\]]+)\]/)?.[1];

  const activeFilterCount =
    selectedExams.length +
    selectedSlots.length +
    selectedYears.length +
    selectedSemesters.length +
    selectedCampuses.length +
    (selectedAnswerKeyIncluded ? 1 : 0);

  useEffect(() => {
    setCurrentPage(1);
  }, [subject, setCurrentPage]);

  useEffect(() => {
    if (!subject) {
      setRelatedSubjects([]);
      return;
    }

    const fetchRelatedSubjects = async () => {
      try {
        const res = await axios.get<
          ApiResponse<{ related_subjects: string[] }>
        >("/api/related-subject", {
          params: { subject },
        });

        setRelatedSubjects(res.data.data?.related_subjects ?? []);
      } catch {
        setRelatedSubjects([]);
      }
    };

    void fetchRelatedSubjects();
  }, [subject]);

  useEffect(() => {
    setIsMounted(true);

    if (searchParams) {
      const currentPinnedSubjects = readPinnedSubjects();
      const subjectName = searchParams.get("subject");

      setSelectedExams(
        searchParams.get("exams")?.split(",").filter(Boolean) ?? [],
      );

      setSelectedSlots(
        searchParams.get("slots")?.split(",").filter(Boolean) ?? [],
      );

      setSelectedYears(
        searchParams.get("years")?.split(",").filter(Boolean) ?? [],
      );

      setSelectedCampuses(
        searchParams.get("campus")?.split(",").filter(Boolean) ?? [],
      );

      setSelectedSemesters(
        searchParams.get("semester")?.split(",").filter(Boolean) ?? [],
      );

      setSelectedAnswerKeyIncluded(
        searchParams.get("answerkey") === "true",
      );

      setPinned(
        subjectName
          ? currentPinnedSubjects.includes(subjectName)
          : false,
      );
    }
  }, [
    searchParams,
    setSelectedExams,
    setSelectedSlots,
    setSelectedYears,
    setSelectedSemesters,
    setSelectedCampuses,
    setSelectedAnswerKeyIncluded,
  ]);

  const handlePinToggle = () => {
    if (!subject) return;

    const current = !pinned;
    setPinned(current);

    const saved = readPinnedSubjects();

    const updated = current
      ? [...new Set([...saved, subject])]
      : saved.filter((s) => s !== subject);

    localStorage.setItem("userSubjects", JSON.stringify(updated));

    posthog.capture(
      current ? "subject_pinned" : "subject_unpinned",
      {
        subject: subject.split(" [")[0]?.trim() ?? subject,
      },
    );
  };

  const fetchPapers = useCallback(async () => {
    if (!subject) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const papersResponse = await axios.get<ApiResponse<Filters>>(
        "/api/papers",
        {
          params: { subject },
        },
      );

      const data = papersResponse.data.data!;

      setFilterOptions(data);
      setPapers(data?.papers ?? []);
    } catch (error) {
      setPapers([]);

      setError(
        axios.isAxiosError<ApiResponse<never>>(error)
          ? (error.response?.data.message ?? "Error fetching papers")
          : "Error fetching papers",
      );
    } finally {
      setLoading(false);
    }
  }, [subject, setPapers, setFilterOptions]);

  useEffect(() => {
    if (!isMounted || !subject) return;

    void fetchPapers();
  }, [isMounted, subject, fetchPapers]);

  useEffect(() => {
    if (!papers.length) {
      setFilteredPapers([]);
      setAppliedFilters(false);
      return;
    }

    const filtered = papers.filter((paper) => {
      const examCondition = selectedExams.length
        ? selectedExams.includes(paper.exam)
        : true;

      const slotCondition = selectedSlots.length
        ? selectedSlots.includes(paper.slot)
        : true;

      const yearCondition = selectedYears.length
        ? selectedYears.includes(paper.year)
        : true;

      const semesterCondition = selectedSemesters.length
        ? selectedSemesters.includes(paper.semester)
        : true;

      const campusCondition = selectedCampuses.length
        ? selectedCampuses.includes(paper.campus)
        : true;

      const answerKeyCondition = selectedAnswerKeyIncluded
        ? paper.answer_key_included === true
        : true;

      return (
        examCondition &&
        slotCondition &&
        yearCondition &&
        semesterCondition &&
        campusCondition &&
        answerKeyCondition
      );
    });

    if (sortOption === "asc") {
      filtered.sort((a, b) => a.year.localeCompare(b.year));
    } else if (sortOption === "desc") {
      filtered.sort((a, b) => b.year.localeCompare(a.year));
    }

    setFilteredPapers(filtered);

    setAppliedFilters(
      selectedExams.length > 0 ||
        selectedSlots.length > 0 ||
        selectedYears.length > 0 ||
        selectedSemesters.length > 0 ||
        selectedCampuses.length > 0 ||
        selectedAnswerKeyIncluded,
    );
  }, [
    papers,
    selectedExams,
    selectedSlots,
    selectedYears,
    selectedSemesters,
    selectedCampuses,
    selectedAnswerKeyIncluded,
    sortOption,
    setFilteredPapers,
    setAppliedFilters,
  ]);

  const renderGridItems = (paperList: IPaper[]) => {
    return paperList.map((paper) => (
      <Card
        key={paper._id}
        paper={paper}
        onSelect={handleSelectPaper}
        isSelected={selectedPapers.some(
          (p) => p._id === paper._id,
        )}
      />
    ));
  };

  if (!isMounted) {
    return <Loader />;
  }

  return (
    <div className="flex min-h-screen w-full items-stretch">
      {/* Desktop sidebar */}
      {papers.length > 0 && (
        <aside className="hidden w-[22%] min-w-[240px] max-w-[320px] shrink-0 border-r border-gray-200 dark:border-white/10 md:block">
          <SideBar />
        </aside>
      )}

      {/* Main catalogue */}
      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
          {/* Mobile search */}
          <div className="mb-6 md:hidden">
            <SearchBarChild initialSubjects={courses} />
          </div>

          {/* Subject heading */}
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <BookOpen
                  size={16}
                  className="text-[#734DFF] dark:text-[#B8A5FF]"
                />

                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Subject catalogue
                </span>

                {subjectCode && (
                  <span className="rounded-md bg-[#734DFF]/10 px-2 py-1 text-xs font-semibold text-[#6541D8] dark:bg-[#734DFF]/20 dark:text-[#B8A5FF]">
                    {subjectCode}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold leading-tight tracking-tight text-gray-950 dark:text-gray-100 sm:text-3xl lg:text-4xl">
                {subjectName}
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                Browse previous-year question papers for this subject.
              </p>
            </div>

            {/* Pin subject */}
            {subject && (
              <button
                type="button"
                onClick={handlePinToggle}
                aria-label={pinned ? "Unpin subject" : "Pin subject"}
                aria-pressed={pinned}
                title={pinned ? "Unpin subject" : "Pin subject"}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  pinned
                    ? "border-[#734DFF]/40 bg-[#734DFF]/10 text-[#734DFF] dark:text-[#B8A5FF]"
                    : "border-gray-200 bg-white text-gray-500 hover:border-[#734DFF]/50 hover:text-[#734DFF] dark:border-white/10 dark:bg-[#171720] dark:text-gray-300"
                }`}
              >
                <Pin
                  size={19}
                  className={pinned ? "fill-current" : ""}
                />
              </button>
            )}
          </header>

          {/* Paper controls */}
          {papers.length > 0 && (
            <div className="mt-6 flex flex-col gap-4 border-y border-gray-200 py-4 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Layers
                    size={18}
                    className="text-[#734DFF] dark:text-[#B8A5FF]"
                  />

                  <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    Available papers
                  </h2>

                  <span className="rounded-md bg-[#734DFF]/10 px-2 py-1 text-xs font-semibold text-[#6541D8] dark:bg-[#734DFF]/20 dark:text-[#B8A5FF]">
                    {activePaperCount}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Mobile filters */}
                  <div className="md:hidden">
                    <Sheet>
                      <SheetTrigger asChild>
                        <Button
                          variant="outline"
                          className="flex items-center gap-2 rounded-lg"
                        >
                          <Filter size={16} />
                          Filters

                          {activeFilterCount > 0 && (
                            <span className="rounded-md bg-[#734DFF]/10 px-1.5 text-xs text-[#734DFF] dark:text-[#B8A5FF]">
                              {activeFilterCount}
                            </span>
                          )}
                        </Button>
                      </SheetTrigger>

                      <SheetContent
                        side="left"
                        className="flex w-[min(88vw,360px)] flex-col gap-0 overflow-y-auto border-r border-gray-200 bg-white p-0 dark:border-white/10 dark:bg-[#101018]"
                      >
                        <SheetHeader className="sr-only">
                          <SheetTitle>Paper filters</SheetTitle>
                          <SheetDescription>
                            Filter question papers by exam, slot, year
                            and semester.
                          </SheetDescription>
                        </SheetHeader>

                        <SideBar mobile />

                        <div className="sticky bottom-0 mt-auto border-t border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#101018]">
                          <SheetClose asChild>
                            <Button
                              type="button"
                              className="w-full rounded-lg bg-[#734DFF] text-white hover:bg-[#6340e8]"
                            >
                              Show {activePaperCount}{" "}
                              {activePaperCount === 1 ? "paper" : "papers"}
                            </Button>
                          </SheetClose>
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>

                  <SortComponent
                    onSortChange={setSortOption}
                    currentSort={sortOption}
                  />
                </div>
              </div>

              <SelectionToolbar
                selectedCount={selectedPapers.length}
                totalCount={activePaperCount}
                onSelectAll={handleSelectAll}
                onDeselectAll={handleDeselectAll}
                onDownload={() => void handleDownloadSelected()}
                isDownloading={isDownloading}
              />
            </div>
          )}

          {/* Related subjects */}
          {relatedSubjects.length > 0 && (
            <section className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-[#171720]">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Related subjects
              </h2>

              <div className="mt-3 flex flex-wrap gap-2">
                {relatedSubjects.map((sub) => (
                  <Link
                    key={sub}
                    href={`/catalogue?subject=${encodeURIComponent(sub)}`}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-[#734DFF]/50 hover:text-[#734DFF] dark:border-white/10 dark:bg-[#20202B] dark:text-gray-300 dark:hover:text-[#B8A5FF]"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Papers grid */}
          <section className="mt-6 pb-10">
            {loading ? (
              <Loader />
            ) : papers.length > 0 ? (
              <>
                {paginatedPapers.length > 0 ? (
                  <div
                    className={`grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 ${
                      filtersPulled ? "blur-xl" : ""
                    }`}
                  >
                    {renderGridItems(paginatedPapers)}
                  </div>
                ) : (
                  <div className="flex justify-center py-8">
                    <EmptyState />
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Paper pagination"
                    className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-gray-200 pt-5 dark:border-white/10"
                  >
                    <Button
                      variant="outline"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      Previous
                    </Button>

                    <span className="px-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                      Page {currentPage} of {totalPages}
                    </span>

                    <Button
                      variant="outline"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      Next
                    </Button>
                  </nav>
                )}
              </>
            ) : (
              <Error
                filtersPulled={filtersPulled}
                message={error ?? "No papers available for this subject."}
                onRetry={() => void fetchPapers()}
                isRetrying={loading}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

const CatalogueContent = () => {
  const searchParams = useSearchParams();
  const [subject, setSubject] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams) {
      setSubject(searchParams.get("subject"));
    }
  }, [searchParams]);

  return (
    <FilterProvider subject={subject}>
      <CatalogueContentInner subject={subject} />
    </FilterProvider>
  );
};

export default CatalogueContent;