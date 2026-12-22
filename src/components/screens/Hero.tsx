
import React from "react";
import SearchBar from "../Searchbar/searchbar";
import PapersCarousel from "../PapersCarousel";
import PinnedPapersCarousel from "../PinnedPapersCarousel";

const Hero = () => {
  return (
    <div id="hero" className="flex flex-col justify-between">

      {/* DSU Introduction */}
      <section className="mx-auto mt-16 mb-8 max-w-5xl px-6 text-center">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-purple-500">
          DAYANANDA SAGAR UNIVERSITY
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
          Your Academic Journey,
          <span className="block text-purple-500">
            Backed by the Right Resources.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-500 md:text-lg">
          Discover previous-year question papers, explore
          academic resources, and share knowledge with your
          fellow DSU students.
        </p>
      </section>

      {/* Search */}
      <div className="mt-5 px-[6vw] md:px-6">
        <SearchBar />
      </div>

      {/* Pinned Subjects */}
      <p className="my-8 text-center text-lg font-bold">
        Pinned Subjects
      </p>

      <PinnedPapersCarousel />

      {/* All Available Papers */}
      <PapersCarousel />

    </div>
  );
};

export default Hero;
