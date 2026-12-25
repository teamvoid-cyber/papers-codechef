"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface SidebarSectionProps {
  label: string;
  data: { label: string; value: string }[];
  selected: string[];
  updater: (newVal: string[]) => void;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({
  label,
  data,
  selected,
  updater,
}) => {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem
        value={label}
        className="border-b border-slate-200 dark:border-white/10"
      >
        <AccordionTrigger className="rounded-md px-2 py-3.5 text-left hover:no-underline">
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {label}
            </span>

            {selected.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-purple-100 px-1.5 text-xs font-medium text-[#6544c4] dark:bg-[#30244e] dark:text-[#c5b4ff]">
                {selected.length}
              </span>
            )}
          </span>
        </AccordionTrigger>

        <AccordionContent className="px-2 pb-4">
          {data.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No options available.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.map((item) => {
                const isSelected = selected.includes(item.value);

                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      const newValues = isSelected
                        ? selected.filter((value) => value !== item.value)
                        : [...selected, item.value];

                      updater(newValues);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-[#7654d4] bg-purple-50 text-[#5935b5] dark:border-[#9578ed] dark:bg-[#251d40] dark:text-[#c5b4ff]"
                        : "border-slate-200 bg-white text-slate-600 hover:border-purple-300 hover:text-[#6544c4] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#9578ed]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default SidebarSection;