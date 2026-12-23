  "use client";

  import { useState, useRef, useEffect } from "react";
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
    const suggestionsRef = useRef<HTMLUListElement | null>(null);
    const [fuzzy, setFuzzy] = useState(
      () =>
        new Fuse<ICourseWithCount>([], {
          keys: ["name"],
          threshold: 0.3,
          ignoreLocation: true,
        }),
    );
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

    useEffect(() => {
      if (initialSubjects && initialSubjects.length > 0) {
        setFuzzy(
          new Fuse(initialSubjects, {
            keys: ["name"],
            threshold: 0.3,
            ignoreLocation: true,
          }),
        );
      }
    }, [initialSubjects]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const text = e.target.value;
      setSearchText(text);

      if (text.length > 1 && initialSubjects.length > 0) {
        const filteredSuggestions = fuzzy
          .search(text)
          .map((res) => res.item)
          .slice(0, 10);

        setSuggestions(filteredSuggestions);
      } else {
        setSuggestions([]);
      }
    };

    const handleSelectSuggestion = (suggestion: ICourseWithCount) => {
      router.push(`/catalogue?subject=${encodeURIComponent(suggestion.name)}`);
      setSearchText("");
      setSuggestions([]);
      filtersNotPulled?.();
      setHighlightedIndex(-1);
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node)
      ) {
        setSuggestions([]);
      }
    };

    useEffect(() => {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    return (
      <div className="w-full max-w-xl font-play md:mx-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchText) {
              router.push(`/catalogue?subject=${encodeURIComponent(searchText)}`);
              setSuggestions([]);
            }
          }}
        >
          <div className="relative w-full">
            <Input
              type="text"
              value={searchText}
              onChange={handleSearchChange}
              placeholder="Search by subject..."
              className={`h-16 rounded-2xl border border-purple-200
  bg-white px-6 pr-14 text-base font-play tracking-wide
  text-gray-900 shadow-lg shadow-purple-950/5
  transition-all duration-200
  placeholder:text-gray-400
  focus-visible:ring-2 focus-visible:ring-purple-500
  dark:border-white/10 dark:bg-[#171126]
  dark:text-white dark:placeholder:text-gray-400
  ${suggestions.length > 0 ? "rounded-b-none" : ""}`}
              onKeyDown={(e) => {
                if (suggestions.length === 0) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHighlightedIndex(
                    (prev) =>
                      (prev - 1 + suggestions.length) % suggestions.length,
                  );
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (
                    highlightedIndex >= 0 &&
                    highlightedIndex < suggestions.length &&
                    suggestions[highlightedIndex] !== undefined
                  ) {
                    handleSelectSuggestion(suggestions[highlightedIndex]);
                  } else {
                    router.push(
                      `/catalogue?subject=${encodeURIComponent(searchText)}`,
                    );
                    setSuggestions([]);
                  }
                } else if (e.key === "Tab") {
                  e.preventDefault();
                  if (highlightedIndex == -1) {
                    if (suggestions.length > 0 && suggestions[0] != undefined) {
                      setSearchText(suggestions[0].name || "");
                      setSuggestions([]);
                    }
                  } else {
                    if (
                      highlightedIndex >= 0 &&
                      highlightedIndex < suggestions.length &&
                      suggestions[highlightedIndex] !== undefined
                    ) {
                      setSearchText(suggestions[highlightedIndex].name || "");
                      setHighlightedIndex(-1);
                      setSuggestions([]);
                    }
                  }
                }
              }}
            />
            <button
  type="submit"
  className="absolute right-2 top-1/2 flex h-11 w-11
    -translate-y-1/2 items-center justify-center
    rounded-xl bg-purple-600 text-white
    transition-all duration-200
    hover:bg-purple-700 hover:shadow-md
    active:scale-95"
  title="Search"
>
  <Search className="h-5 w-5" />
</button>
            {suggestions.length > 0 && (
              <ul
                ref={suggestionsRef}
                className="absolute z-20 w-full max-w-xl overflow-y-auto
  rounded-b-2xl border border-purple-100 border-t-0
  bg-white p-2 text-left shadow-xl shadow-purple-950/10
  dark:border-white/10 dark:bg-[#171126] md:mx-0"
                style={{ maxHeight: "400px" }}
              >
                {suggestions.map((suggestion: ICourseWithCount, index) => (
                  <li
                    key={suggestion._id}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className={`flex cursor-pointer items-center gap-3
  rounded-xl px-3 py-3 transition-colors duration-150 ${
    index === highlightedIndex
      ? "bg-purple-100 dark:bg-purple-500/20"
      : "hover:bg-purple-50 dark:hover:bg-white/5"
  }`}
                  >
                    <div
                      id="paper_count"
                      className="flex h-9 min-w-9 shrink-0 items-center
  justify-center rounded-xl bg-purple-600 px-2
  text-xs font-bold text-white shadow-sm"
                    >
                      {suggestion.count}
                    </div>

                    <span
                      id="subject"
                      className="flex-1 min-w-0 flex items-center text-sm tracking-wide text-black dark:text-white sm:text-base"
                    >
                      {(() => {
                        const codeMatch = /\[[^\]]+\]$/.exec(suggestion.name);
                        const code = codeMatch ? codeMatch[0] : "";
                        const title = suggestion.name.replace(
                          /\s\[[^\]]+\]$/,
                          "",
                        );

                        let displayTitle = title;
                        const isMobile =
                          typeof window !== "undefined" &&
                          window.innerWidth < 640;

                        if (isMobile) {
                          if (title.length > 25) {
                            const start = title.slice(0, 15).trim();
                            const end = title.slice(-8).trim();
                            displayTitle = `${start}.....${end}`;
                          }
                        } else {
                          if (title.length > 40) {
                            const start = title.slice(0, 25).trim();
                            const end = title.slice(-15).trim();
                            displayTitle = `${start}.....${end}`;
                          }
                        }

                        return (
                          <>
                            <span className="truncate">{displayTitle}</span>
                            <span className="ml-2 shrink-0">{code}</span>
                          </>
                        );
                      })()}
                    </span>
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
