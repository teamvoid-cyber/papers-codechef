
"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { type IPaper, type Filters, type ApiResponse } from "@/interface";
import Card from "./Card";
import Loader from "./ui/loader";
import SideBar from "../components/SideBar";
import Error from "./Error";
import { Filter, Pin } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import SearchBarChild from "./Searchbar/searchbar-child";
import Link from "next/link";
import { useCourses } from "@/context/courseContext";
import { FilterProvider, useFilters } from "@/context/filterContext";
import posthog from "posthog-js";
import EmptyState from "./ui/EmptyState";
import SelectionToolbar from "./SelectionToolbar";
import SortComponent from "./ui/sorting";
import { readPinnedSubjects } from "@/lib/utils/pinned-subjects";

const CatalogueContentInner = ({
  subject,
}: {
  subject: string | null;
}) => {
  const [isMounted, setIsMounted] = useState(false);
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [pinned, setPinned] = useState<boolean>(false);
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

  // Reset pagination when subject changes
  useEffect(() => {
    setCurrentPage(1);
  }, [subject, setCurrentPage]);

  // Fetch related subjects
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

        const data = res.data.data?.related_subjects;

        setRelatedSubjects(data ?? []);
      } catch {
        setRelatedSubjects([]);
      }
    };

    void fetchRelatedSubjects();
  }, [subject]);

  // Initialize filters and pinned subjects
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

      if (subjectName && Array.isArray(currentPinnedSubjects)) {
        setPinned(currentPinnedSubjects.includes(subjectName));
      }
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

  // Pin and unpin subjects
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

  // Fetch papers when subject changes or retry is requested
const fetchPapers = useCallback(async () => {
  if (!subject) return;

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

    const papersData = data?.papers ?? [];

    setFilterOptions(data);
    setPapers(papersData);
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

  // Apply filters and sorting
  useEffect(() => {
    if (!papers.length) {
      setFilteredPapers([]);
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

      const answerkeyCondition = selectedAnswerKeyIncluded
        ? paper.answer_key_included === true
        : true;

      return (
        examCondition &&
        slotCondition &&
        yearCondition &&
        semesterCondition &&
        campusCondition &&
        answerkeyCondition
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

  // Render paper cards
  const renderGridItems = (paperList: IPaper[]): ReactNode[] | null => {
    if (paperList.length === 0) return null;

    const items: ReactNode[] = [];

    paperList.forEach((paper) => {
      items.push(
        <Card
          key={paper._id}
          paper={paper}
          onSelect={handleSelectPaper}
          isSelected={selectedPapers.some(
            (p) => p._id === paper._id,
          )}
        />,
      );
    });

    return items;
  };

  // Avoid hydration mismatch
  if (!isMounted) {
    return <Loader />;
  }

  return (
    <div className="relative flex min-h-screen justify-center p-0 md:justify-normal">
      {/* Desktop sidebar */}
      {papers.length > 0 && (
        <div className="hidden !w-[22%] min-w-[22%] max-w-[22%] flex-shrink-0 md:block">
          <SideBar />
        </div>
      )}

      <div className="w-full">
        {/* Mobile filters */}
        {papers.length > 0 && (
          <Sheet>
            <SheetTrigger className="mx-8 mt-8 block md:hidden">
              <Button
                variant="outline"
                className="flex gap-2 border-2 border-black font-sans font-semibold hover:bg-slate-800 hover:text-white dark:border-[#434dba] dark:hover:border-white dark:hover:bg-slate-900"
              >
                <Filter size={18} />
                Add Filters
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="m-0 bg-[#f3f5ff] p-0 pt-4 dark:bg-[#070114]"
            >
              <SideBar />
            </SheetContent>
          </Sheet>
        )}

        {/* Catalogue header and controls */}
        <div className="flex flex-col items-start p-7">
          {/* Mobile search */}
          <div className="mb-8 flex w-full flex-col items-start md:hidden">
            <SearchBarChild initialSubjects={courses} />
          </div>

          {/* Subject heading */}
          <div className="flex w-full items-center justify-between gap-4">
            <div className="min-w-0">
              <div
                className="mb-3 inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-purple-700 dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-300"
              >
                DSU Academic Repository
              </div>

              <p className="mb-1 text-sm font-semibold text-purple-600 dark:text-purple-400">
                {subject?.split("[")[1]?.replace("]", "")}
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight text-gray-950 dark:text-white sm:text-3xl md:text-4xl">
                {subject?.split(" [")[0]}
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Browse and explore available examination papers.
              </p>
            </div>

            <button
              type="button"
              onClick={handlePinToggle}
              aria-label={pinned ? "Unpin subject" : "Pin subject"}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-200 ${
                pinned
                  ? "border-purple-400 bg-purple-100 text-purple-700 dark:border-purple-400/40 dark:bg-purple-500/20 dark:text-purple-300"
                  : "border-gray-200 bg-white text-gray-500 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-600 dark:border-white/10 dark:bg-[#171126] dark:text-gray-300 dark:hover:border-purple-400/40"
              }`}
            >
              <Pin
                className={`h-5 w-5 transition-transform duration-200 ${
                  pinned ? "rotate-[-25deg] fill-current" : ""
                }`}
              />
            </button>
          </div>

          {/* Sorting and selection toolbar */}
          <div className="mb-6 mt-5 flex w-full flex-wrap items-center justify-start gap-3 sm:gap-4 md:mt-4 md:justify-end">
            <div className="mt-6 flex w-full flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#171126] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Paper controls
                </p>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Sort papers or select multiple papers to download.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:items-end">
                <SortComponent
                  onSortChange={setSortOption}
                  currentSort={sortOption}
                />

                <SelectionToolbar
                  selectedCount={selectedPapers.length}
                  totalCount={
                    (appliedFilters ? filteredPapers : papers).length
                  }
                  onSelectAll={handleSelectAll}
                  onDeselectAll={handleDeselectAll}
                  onDownload={() => void handleDownloadSelected()}
                  isDownloading={isDownloading}
                />
              </div>
            </div>
          </div>

          {/* Related subjects */}
          {relatedSubjects.length > 0 && (
            <div className="mt-6 w-full rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white p-4 dark:border-purple-400/10 dark:from-purple-500/10 dark:to-[#171126] sm:p-5">
              <div className="mb-3">
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  Explore related subjects
                </p>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Discover papers from other subjects in your course.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {relatedSubjects.map((sub) => (
                  <Link
                    key={sub}
                    href={`/catalogue?subject=${encodeURIComponent(sub)}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-3 py-2 text-sm font-semibold text-purple-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400 hover:bg-purple-100 hover:shadow-sm dark:border-purple-400/20 dark:bg-white/5 dark:text-purple-300 dark:hover:bg-purple-500/20"
                  >
                    {sub}
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Papers grid */}
        {loading ? (
          <Loader />
        ) : papers.length > 0 ? (
          <div className="flex flex-col items-center">
            <div
              className={`grid h-fit w-full grid-cols-1 gap-5 px-3 pb-10 sm:grid-cols-2 sm:gap-6 sm:px-4 lg:grid-cols-3 xl:grid-cols-4 ${
                filtersPulled ? "blur-xl" : ""
              }`}
            >
              {appliedFilters ? (
                paginatedPapers.length > 0 ? (
                  renderGridItems(paginatedPapers)
                ) : (
                  <div className="col-span-full flex justify-center">
                    <EmptyState />
                  </div>
                )
              ) : (
                renderGridItems(paginatedPapers)
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#171126]">
                <Button
                  variant="outline"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  ← Previous
                </Button>

                <span className="rounded-xl bg-purple-50 px-4 py-2 text-sm font-bold text-purple-700 dark:bg-purple-500/10 dark:text-purple-300">
                  Page {currentPage} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next →
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Error
  filtersPulled={filtersPulled}
  message={error ?? "No papers available for this subject."}
  onRetry={() => void fetchPapers()}
  isRetrying={loading}
/>
        )}
      </div>
    </div>
  );
};

const CatalogueContent = () => {
  const searchParams = useSearchParams();
  const [subject, setSubject] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams) {
      const subjectName = searchParams.get("subject");
      setSubject(subjectName);
    }
  }, [searchParams]);

  return (
    <FilterProvider subject={subject}>
      <CatalogueContentInner subject={subject} />
    </FilterProvider>
  );
};

export default CatalogueContent;
