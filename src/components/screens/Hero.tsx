
import React from "react";
import { Bookmark, Snowflake, Gift, Sparkles } from "lucide-react";
import SearchBar from "../Searchbar/searchbar";
import PapersCarousel from "../PapersCarousel";
import PinnedPapersCarousel from "../PinnedPapersCarousel";

const Hero = () => {
  return (
    <div id="hero" className="flex flex-col">
      {/* Christmas Introduction */}
      <section className="relative mx-auto mt-12 w-full max-w-6xl overflow-hidden rounded-3xl border border-purple-200/60 bg-gradient-to-br from-purple-50 via-white to-amber-50/70 px-6 py-12 text-center dark:border-purple-400/10 dark:from-[#211333] dark:via-[#15101e] dark:to-[#241b18] md:mt-16 md:py-16">
        {/* Decorative snowflakes */}
        <Snowflake
          className="absolute left-8 top-8 text-purple-300/50 dark:text-purple-300/20"
          size={30}
        />
        <Snowflake
          className="absolute right-10 top-12 text-amber-400/50 dark:text-amber-300/30"
          size={24}
        />
        <Sparkles
          className="absolute bottom-8 left-12 text-amber-400/50 dark:text-amber-300/30"
          size={25}
        />
        <Snowflake
          className="absolute bottom-10 right-8 text-purple-300/50 dark:text-purple-300/20"
          size={28}
        />

        <div className="relative z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-200/70 bg-white/70 px-4 py-2 text-sm font-semibold text-purple-700 shadow-sm dark:border-purple-300/15 dark:bg-white/[0.05] dark:text-purple-300">
            <Gift size={16} />
            Season&apos;s Greetings from DSU Papers
            <Sparkles size={15} className="text-amber-500" />
          </div>

          <p className="mb-3 text-sm font-semibold tracking-wide text-purple-700 dark:text-purple-400">
            Dayananda Sagar University
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-5xl md:text-6xl">
            DSU Question Papers
            <span className="ml-2 inline-block text-amber-500">✦</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-gray-600 dark:text-gray-400 md:text-lg">
            Find previous-year question papers across schools,
            semesters and examinations.
          </p>

          <p className="mt-6 text-sm font-medium text-purple-700 dark:text-purple-300">
            🎄 Wishing the DSU student community a joyful holiday season!
          </p>
        </div>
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
