
import React from "react";
import {
  User,
  Download,
  Check,
  Filter,
  Book,
  Sparkles,
} from "lucide-react";
import Image, { type StaticImageData } from "next/image";

import man from "@/assets/man.svg" with { type: "image/svg" };
import man1 from "@/assets/man1.svg" with { type: "image/svg" };

import PWAInstallButton from "../ui/PWAInstallButton";

const manImage = man as unknown as StaticImageData;
const man1Image = man1 as unknown as StaticImageData;

function Info() {
  return (
    <>
      <section
        id="features"
        className="relative mx-auto mt-20 flex w-full max-w-7xl
          scroll-mt-24 flex-col items-center gap-12 overflow-hidden
          px-6 py-16 md:scroll-mt-32 lg:flex-row lg:gap-8"
      >
        {/* Background glow */}
        <div className="pointer-events-none absolute left-0 top-20 -z-10
          h-72 w-72 rounded-full bg-purple-500/10 blur-[100px]" />

        {/* Left content */}
        <div className="w-full lg:w-1/2">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full
            border border-purple-200 bg-purple-50 px-4 py-2 text-xs
            font-bold uppercase tracking-widest text-purple-700
            dark:border-purple-400/20 dark:bg-purple-500/10
            dark:text-purple-300"
          >
            <Sparkles className="h-4 w-4" />
            Made for DSU Students
          </div>

          <h2 className="font-vipnabd text-3xl font-extrabold leading-tight
            tracking-tight text-gray-950 dark:text-white sm:text-4xl
            lg:text-5xl"
          >
            Prepare to excel in your CATs and FATs with{" "}
            <span className="bg-gradient-to-r from-purple-600 via-indigo-500
              to-purple-400 bg-clip-text text-transparent"
            >
              DSU Papers.
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-gray-600
            dark:text-gray-400 md:text-lg"
          >
            Your dedicated repository of previous-year question papers.
            Find the resources you need, prepare smarter, and approach
            every examination with confidence.
          </p>

          {/* Feature cards */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <FeatureCard
              icon={<User size={22} />}
              text="No Sign-up Required"
            />

            <FeatureCard
              icon={<Download size={22} />}
              text="Flexible Downloads"
            />

            <FeatureCard
              icon={<Check size={22} />}
              text="Answer Keys Available"
            />

            <FeatureCard
              icon={<Filter size={22} />}
              text="Filtered Search"
            />

            <FeatureCard
              isHighlight
              highlightText="DSU"
              subText="Question Papers"
            />
          </div>
        </div>

        {/* Right illustration */}
        <div className="hidden w-full items-center justify-center
          lg:flex lg:w-1/2"
        >
          <div className="relative flex h-[500px] w-full max-w-[500px]
            items-center justify-center rounded-[2rem]
            border border-purple-200/70 bg-purple-50/50 p-8
            dark:border-white/10 dark:bg-[#171126]/60"
          >
            <div className="absolute inset-8 rounded-full bg-purple-400/10
              blur-3xl" />

            <Image
              src={man1Image}
              height={500}
              width={450}
              alt="Student exploring academic resources"
              className="relative z-10 block max-h-full w-full object-contain
                dark:hidden"
            />

            <Image
              src={manImage}
              height={500}
              width={450}
              alt="Student exploring academic resources"
              className="relative z-10 hidden max-h-full w-full object-contain
                dark:block"
            />
          </div>
        </div>
      </section>

      {/* PWA Installation */}
      <div className="z-50 flex justify-center py-6 md:hidden">
        <PWAInstallButton />
      </div>
    </>
  );
}

export default Info;

interface FeatureCardProps {
  icon?: React.ReactElement;
  text?: string;
  isHighlight?: boolean;
  highlightText?: string;
  subText?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  text,
  isHighlight = false,
  highlightText,
  subText,
}) => {
  if (isHighlight) {
    return (
      <div className="flex min-h-28 flex-col items-center justify-center
        gap-2 rounded-2xl border border-purple-300 bg-gradient-to-br
        from-purple-100 to-indigo-50 p-4 text-center
        shadow-sm dark:border-purple-400/30 dark:from-purple-500/15
        dark:to-indigo-500/10"
      >
        <Book className="h-6 w-6 text-purple-600 dark:text-purple-300" />

        <span className="text-2xl font-extrabold text-purple-700
          dark:text-purple-300 sm:text-3xl"
        >
          {highlightText}
        </span>

        <span className="text-xs font-medium text-gray-600
          dark:text-gray-300 sm:text-sm"
        >
          {subText}
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-28 flex-col items-start justify-center
      gap-3 rounded-2xl border border-purple-200 bg-white p-4
      shadow-sm transition-all duration-200 hover:-translate-y-1
      hover:border-purple-400 hover:shadow-lg
      dark:border-white/10 dark:bg-[#171126]
      dark:hover:border-purple-500/50"
    >
      <div className="flex h-10 w-10 items-center justify-center
        rounded-xl bg-purple-100 text-purple-700
        dark:bg-purple-500/15 dark:text-purple-300"
      >
        {icon}
      </div>

      <span className="text-sm font-semibold leading-snug text-gray-800
        dark:text-gray-200"
      >
        {text}
      </span>
    </div>
  );
};
