import React from "react";
import { Bookmark } from "lucide-react";
import SearchBar from "../Searchbar/searchbar";
import PapersCarousel from "../PapersCarousel";
import PinnedPapersCarousel from "../PinnedPapersCarousel";

const Hero = () => {
  return (
    <div id="hero" className="flex flex-col">
      {/* DSU Introduction */}
      <section className="mx-auto mt-16 w-full max-w-6xl px-6 text-center md:mt-20">
        <p className="mb-3 text-sm font-semibold tracking-wide text-purple-700 dark:text-purple-400">
          Dayananda Sagar University
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-5xl md:text-6xl">
          DSU Question Papers
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-gray-600 dark:text-gray-400 md:text-lg">
          Find previous-year question papers across schools,
          semesters and examinations.
        </p>
      </section>

      {/* Search */}
      <div className="mt-8 px-[6vw] md:px-6">
        <SearchBar />
      </div>

      {/* Pinned Subjects */}
      <section className="mx-auto mb-5 mt-14 w-full max-w-6xl px-6">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 dark:border-white/10 dark:bg-white/[0.03] md:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
              <Bookmark size={20} strokeWidth={1.8} />
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-white md:text-2xl">
                Pinned Subjects
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                Pin your subjects to keep their question papers
                within easy reach.
              </p>
            </div>
          </div>
        </div>
      </section>

      <PinnedPapersCarousel />

      {/* All Available Papers */}
      <PapersCarousel />
    </div>
  );
};

export default Hero;