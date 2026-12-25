"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import Fuse from "fuse.js";
import { type ICourseWithCount } from "@/interface";

function SearchBarChild({
  initialSubjects,
  filtersNotPulled,
}: {
  initialSubjects: ICourseWithCount[];
  filtersNotPulled?: () => void;
}) {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<ICourseWithCount[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);

  const fuzzy = useMemo(
    () =>
      new Fuse(initialSubjects, {
        keys: ["name"],
        threshold: 0.3,
        ignoreLocation: true,
      }),
    [initialSubjects],
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setSearchText(text);
    setHighlightedIndex(-1);

    if (text.trim().length > 1) {
      setSuggestions(
        fuzzy.search(text.trim()).map((result) => result.item).slice(0, 10),
      );
    } else {
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = (suggestion: ICourseWithCount) => {
    router.push(`/catalogue?subject=${encodeURIComponent(suggestion.name)}`);
    setSearchText("");
    setSuggestions([]);
    setHighlightedIndex(-1);
    filtersNotPulled?.();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSuggestions([]);
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={searchRef} className="mx-auto w-full max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();

          if (searchText.trim()) {
            router.push(
              `/catalogue?subject=${encodeURIComponent(searchText.trim())}`,
            );
            setSuggestions([]);
            setHighlightedIndex(-1);
          }
        }}
      >
        <div className="relative w-full">
          <Search
            size={20}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <Input
            type="text"
            aria-label="Search by subject"
            value={searchText}
            onChange={handleSearchChange}
            placeholder="Search by subject or subject code..."
            className={`
              h-14 w-full rounded-xl
              border border-gray-300 bg-white
              pl-12 pr-16 text-base text-gray-900
              shadow-sm transition-colors
              placeholder:text-gray-400
              focus-visible:border-purple-500
              focus-visible:ring-2 focus-visible:ring-purple-500/20
              dark:border-white/15 dark:bg-[#191820]
              dark:text-white dark:placeholder:text-gray-500
              ${suggestions.length > 0 ? "rounded-b-none" : ""}
            `}
            onKeyDown={(e) => {
              if (suggestions.length === 0) return;

              if (e.key === "ArrowDown") {
                e.preventDefault();
                setHighlightedIndex(
                  (prev) => (prev + 1) % suggestions.length,
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setHighlightedIndex(
                  (prev) =>
                    prev <= 0 ? suggestions.length - 1 : prev - 1,
                );
              } else if (e.key === "Enter") {
                const selected = suggestions[highlightedIndex];

                if (selected) {
                  e.preventDefault();
                  handleSelectSuggestion(selected);
                }
              } else if (e.key === "Escape") {
                setSuggestions([]);
                setHighlightedIndex(-1);
              }
            }}
          />

          <button
            type="submit"
            aria-label="Search"
            className="
              absolute right-2 top-1/2
              flex h-10 w-10 -translate-y-1/2
              items-center justify-center rounded-lg
              bg-purple-600 text-white
              transition-colors hover:bg-purple-700
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-purple-500
            "
          >
            <Search size={18} strokeWidth={2} />
          </button>

          {suggestions.length > 0 && (
            <ul
              className="
                absolute z-20 max-h-80 w-full overflow-y-auto
                rounded-b-xl border border-t-0 border-gray-300
                bg-white p-1.5 text-left shadow-md
                dark:border-white/15 dark:bg-[#191820]
              "
            >
              {suggestions.map((suggestion, index) => (
                <li key={suggestion._id}>
                  <button
                    type="button"
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className={`
                      flex w-full items-center justify-between gap-3
                      rounded-lg px-3 py-2.5 text-left
                      transition-colors
                      ${
                        index === highlightedIndex
                          ? "bg-purple-50 dark:bg-purple-500/15"
                          : "hover:bg-gray-100 dark:hover:bg-white/5"
                      }
                    `}
                  >
                    <span className="min-w-0 text-sm font-medium text-gray-800 dark:text-gray-100">
                      {suggestion.name}
                    </span>

                    <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                      {suggestion.count}{" "}
                      {suggestion.count === 1 ? "paper" : "papers"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </form>
    </div>
  );
}

export default SearchBarChild;