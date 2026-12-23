"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { FaGithub } from "react-icons/fa6";
import { Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full overflow-hidden bg-gradient-to-b from-[#F3F5FF] to-[#A599CE] px-6 py-10 pt-16 text-white dark:from-[#070114] dark:to-[#1F0234] md:pt-20 lg:pt-36">
      <div className="mx-auto mb-16 flex max-w-7xl flex-col justify-between gap-y-10 text-center lg:flex-row lg:text-left">

        {/* DSU Branding */}
        <div className="flex w-full flex-col gap-4 lg:w-[30%]">
          <h1 className="bg-gradient-to-r from-[#562EE7] to-[rgba(116,128,255,0.8)] bg-clip-text font-jost text-5xl font-bold text-transparent dark:to-[#FFC6E8]">
            DSU Papers
          </h1>

          <p className="mx-auto max-w-xs text-sm text-black/70 dark:text-white/70 lg:mx-0">
            Your Papers. Your Community.
            <br />
            A shared academic resource for DSU students.
          </p>

          <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
            <Link
              href="https://github.com/CodeChefVIT/papers-codechef"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Original open-source project"
            >
              <Button
                variant="ghost"
                className="aspect-square h-10 w-10 p-0"
              >
                <FaGithub size={20} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Explore */}
        <div className="flex w-full flex-col gap-2 text-black dark:text-white lg:w-[20%]">
          <h3 className="font-jost text-xl font-semibold">
            Explore
          </h3>

          <Link href="/">Home</Link>
          <Link href="/catalogue">Browse Papers</Link>
          <Link href="/upload">Upload Papers</Link>
        </div>

        {/* Community */}
        <div className="flex w-full flex-col gap-2 text-black dark:text-white lg:w-[20%]">
          <h3 className="font-jost text-xl font-semibold">
            Community
          </h3>

          <Link href="/#hero">About DSU Papers</Link>
          <Link href="/#faq">FAQs</Link>
          <Link href="/privacy">Privacy Policy</Link>
        </div>

        {/* Contributions */}
        <div className="flex w-full flex-col items-center gap-2 text-black dark:text-white lg:w-[25%] lg:items-start">
          <h3 className="mb-1 flex items-center gap-2 font-jost text-xl font-semibold">
            <Mail size={20} />
            Stay Connected
          </h3>

          <p className="mb-2 text-sm text-black/70 dark:text-white/70">
            Have an exam paper to share? Help fellow DSU students by
            contributing to our collection.
          </p>

          <Link href="/upload">
            <Button className="rounded-md bg-[#562EE7] px-5 text-white hover:bg-[#4531b3]">
              Contribute a Paper
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer Attribution */}
      <p className="mt-8 border-t border-[#130E1F] pt-12 text-center font-play text-lg text-black dark:border-white/10 dark:text-white">
        Made with 💜 for the DSU student community
        <br />

        <span className="text-sm opacity-80">
          Built upon an original open-source project by{" "}
          <a
            href="https://github.com/CodeChefVIT/papers-codechef"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-purple-500"
          >
            CodeChef-VIT
          </a>
        </span>
      </p>
    </footer>
  );
}