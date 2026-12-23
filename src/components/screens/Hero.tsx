
import React from "react";
import { Bookmark, Sparkles } from "lucide-react";
import SearchBar from "../Searchbar/searchbar";
import PapersCarousel from "../PapersCarousel";
import PinnedPapersCarousel from "../PinnedPapersCarousel";

const Hero = () => {
  return (
    <div id="hero" className="flex flex-col justify-between">

      {/* DSU Introduction */}
      <section className="relative mx-auto mb-10 mt-20 w-full max-w-6xl overflow-hidden px-6 text-center">

        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-full max-w-3xl -translate-x-1/2 rounded-full bg-purple-500/10 blur-[100px]" />

        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-purple-700 dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-300">
          <span className="h-2 w-2 rounded-full bg-purple-500" />
          Dayananda Sagar University
        </div>

        <h1 className="mx-auto max-w-5xl text-4xl font-extrabold leading-tight tracking-tight text-gray-950 dark:text-white sm:text-5xl md:text-6xl lg:text-7xl">
          Your Academic Journey,
          <span className="mt-2 block bg-gradient-to-r from-purple-600 via-indigo-500 to-purple-400 bg-clip-text text-transparent">
            Backed by the Right Resources.
          </span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-600 dark:text-gray-400 md:text-lg">
          Discover previous-year question papers, explore academic
          resources, and share knowledge with your fellow DSU students.
        </p>

      </section>

      {/* Search */}
      <div className="mt-5 px-[6vw] md:px-6">
        <SearchBar />
      </div>

      {/* Pinned Subjects */}
      <section className="mx-auto mb-5 mt-16 w-full max-w-6xl px-6">

        <div className="relative overflow-hidden rounded-2xl border border-purple-200/70 bg-gradient-to-br from-purple-50 via-white to-indigo-50 p-6 shadow-sm dark:border-purple-400/10 dark:from-[#1c1930] dark:via-[#171720] dark:to-[#1b1b2c] md:p-8">

          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-purple-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-purple-700 dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-300">
                <Sparkles size={14} />
                YOUR PERSONAL COLLECTION
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white shadow-lg shadow-purple-600/20">
                  <Bookmark size={21} />
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white md:text-3xl">
                  Pinned Subjects
                </h2>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-7 text-gray-600 dark:text-gray-400 md:text-base">
                Your important subjects, all in one place. Pin the subjects
                you study most and access their question papers instantly.
              </p>
            </div>

            <div className="hidden shrink-0 text-right sm:block">
              <div className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                Study smarter.
              </div>
              <div className="mt-1 text-xs text-gray-500 dark:text-gray-500">
                Stay organised.
              </div>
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
