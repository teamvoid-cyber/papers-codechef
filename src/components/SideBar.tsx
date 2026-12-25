"use client";

import React from "react";
import { SlidersHorizontal, RotateCcw, KeyRound, Check } from "lucide-react";
import SidebarSection from "./SidebarSection";
import { useFilters } from "@/context/filterContext";

function SideBar({ mobile = false }: { mobile?: boolean }) {
  const {
    selectedExams,
    selectedSlots,
    selectedYears,
    selectedSemesters,
    selectedCampuses,
    selectedAnswerKeyIncluded,
    filterOptions,
    handleApplyFilters,
  } = useFilters();

  const exams = [...(filterOptions?.unique_exams ?? [])]
    .sort((a, b) => a.localeCompare(b))
    .map((exam) => ({ label: exam, value: exam }));

  const slots = [...(filterOptions?.unique_slots ?? [])]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((slot) => ({ label: slot, value: slot }));

  const years = [...(filterOptions?.unique_years ?? [])]
    .sort((a, b) => b.localeCompare(a))
    .map((year) => ({ label: year, value: year }));

  const semesters = (filterOptions?.unique_semesters ?? []).map(
    (semester) => ({
      label: semester,
      value: semester,
    }),
  );

  const hasActiveFilters =
    selectedExams.length > 0 ||
    selectedSlots.length > 0 ||
    selectedYears.length > 0 ||
    selectedSemesters.length > 0 ||
    selectedCampuses.length > 0 ||
    selectedAnswerKeyIncluded;

  const filtersForSidebar = [
    {
      label: "Exams",
      data: exams,
      selected: selectedExams,
      updater: (newVal: string[]) => {
        handleApplyFilters(
          newVal,
          selectedSlots,
          selectedYears,
          selectedCampuses,
          selectedSemesters,
          selectedAnswerKeyIncluded,
        );
      },
    },
    {
      label: "Slots",
      data: slots,
      selected: selectedSlots,
      updater: (newVal: string[]) => {
        handleApplyFilters(
          selectedExams,
          newVal,
          selectedYears,
          selectedCampuses,
          selectedSemesters,
          selectedAnswerKeyIncluded,
        );
      },
    },
    {
      label: "Years",
      data: years,
      selected: selectedYears,
      updater: (newVal: string[]) => {
        handleApplyFilters(
          selectedExams,
          selectedSlots,
          newVal,
          selectedCampuses,
          selectedSemesters,
          selectedAnswerKeyIncluded,
        );
      },
    },
    {
      label: "Semesters",
      data: semesters,
      selected: selectedSemesters,
      updater: (newVal: string[]) => {
        handleApplyFilters(
          selectedExams,
          selectedSlots,
          selectedYears,
          selectedCampuses,
          newVal,
          selectedAnswerKeyIncluded,
        );
      },
    },
  ];

  return (
    <aside
      className={
        mobile
          ? "flex w-full flex-col bg-white dark:bg-[#101018]"
          : "no-scrollbar sticky top-[100px] hidden h-[calc(100vh-100px)] w-full shrink-0 flex-col overflow-y-auto bg-white dark:bg-[#101018] md:flex"
      }
    >
      {/* Filter header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-5 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal
            size={19}
            strokeWidth={1.8}
            className="text-[#6544c4] dark:text-[#b8a4ff]"
          />

          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Filters
          </h2>
        </div>

        <button
          type="button"
          disabled={!hasActiveFilters}
          onClick={() => handleApplyFilters([], [], [], [], [], false)}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-[#6544c4] transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#b8a4ff] dark:hover:bg-white/5"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      {/* Answer key filter */}
      <div className="border-b border-slate-200 px-5 py-4 dark:border-white/10">
        <button
          type="button"
          aria-pressed={selectedAnswerKeyIncluded}
          onClick={() =>
            handleApplyFilters(
              selectedExams,
              selectedSlots,
              selectedYears,
              selectedCampuses,
              selectedSemesters,
              !selectedAnswerKeyIncluded,
            )
          }
          className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors ${
            selectedAnswerKeyIncluded
              ? "border-[#7654d4] bg-purple-50 text-[#5935b5] dark:border-[#9578ed] dark:bg-[#251d40] dark:text-[#c5b4ff]"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-purple-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          }`}
        >
          <KeyRound size={17} className="shrink-0" />

          <span className="flex-1 text-sm font-medium">
            Answer Key Available
          </span>

          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
              selectedAnswerKeyIncluded
                ? "border-[#6544c4] bg-[#6544c4] text-white"
                : "border-slate-400 dark:border-slate-500"
            }`}
            aria-hidden="true"
          >
            {selectedAnswerKeyIncluded && <Check size={12} strokeWidth={2.5} />}
          </span>
        </button>
      </div>

      {/* Filter sections */}
      <div className="flex flex-col gap-1 px-3 py-3">
        {filtersForSidebar.map((section) => (
          <SidebarSection
            key={section.label}
            label={section.label}
            data={section.data}
            selected={section.selected}
            updater={section.updater}
          />
        ))}
      </div>
    </aside>
  );
}

export default SideBar;