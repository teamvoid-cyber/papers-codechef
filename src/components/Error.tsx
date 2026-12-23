
"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorProps {
  message?: string;
  filtersPulled?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
}

const Error = ({
  message = "Something went wrong",
  filtersPulled,
  onRetry,
  isRetrying = false,
}: ErrorProps) => {
  const isEmpty = message.toLowerCase().includes("no papers");

  return (
    <div
      className={`flex min-h-[50vh] w-full items-center justify-center px-4 py-12 ${
        filtersPulled ? "blur-xl" : ""
      }`}
    >
      <div className="w-full max-w-md rounded-3xl border border-purple-100 bg-gradient-to-br from-white via-purple-50/60 to-white p-8 text-center shadow-sm dark:border-purple-400/10 dark:from-[#171126] dark:via-[#211633] dark:to-[#171126] sm:p-10">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
          <AlertCircle size={30} />
        </div>

        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
          {isEmpty ? "No papers found" : "Unable to load papers"}
        </h2>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-400">
          {isEmpty
            ? "There are no examination papers available for this subject yet. Please check back later."
            : message}
        </p>

        {!isEmpty && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-600/20 transition-all hover:-translate-y-0.5 hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isRetrying ? "animate-spin" : ""}
            />
            {isRetrying ? "Retrying..." : "Try again"}
          </button>
        )}

        {isEmpty && (
          <p className="mt-6 text-xs font-medium text-purple-600 dark:text-purple-400">
            DSU Academic Repository
          </p>
        )}
      </div>
    </div>
  );
};

export default Error;
