
import React from "react";
import SearchBar from "../Searchbar/searchbar";
import PapersCarousel from "../PapersCarousel";
import PinnedPapersCarousel from "../PinnedPapersCarousel";

const Hero = () => {
  return (
    <div id="hero" className="flex flex-col justify-between">

      {/* DSU Introduction */}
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

  <div className="mb-2 flex items-center gap-3">
    <div className="h-8 w-1.5 rounded-full bg-purple-600" />

    <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white md:text-3xl">
      Pinned Subjects
    </h2>
  </div>

  <p className="ml-5 text-sm text-gray-500 dark:text-gray-400 md:text-base">
    Quickly access important subjects and their question papers.
  </p>

</section>

      <PinnedPapersCarousel />

      {/* All Available Papers */}
      <PapersCarousel />

    </div>
  );
};

export default Hero;
