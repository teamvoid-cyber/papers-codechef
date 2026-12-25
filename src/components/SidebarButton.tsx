"use client";

import React from "react";

const SidebarButton: React.FC<{
  onClick: () => void;
  selected?: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ onClick, selected = false, className, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={selected}
    className={`inline-flex items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7654d4] focus-visible:ring-offset-2 ${
      selected
        ? "border-[#7654d4] bg-purple-50 text-[#5935b5] dark:border-[#9578ed] dark:bg-[#251d40] dark:text-[#c5b4ff]"
        : "border-slate-200 bg-white text-slate-600 hover:border-purple-300 hover:text-[#6544c4] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#9578ed]"
    } ${className ?? ""}`}
  >
    {children}
  </button>
);

export default SidebarButton;