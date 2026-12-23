
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle } from "lucide-react";
import RequestModal from "../ui/RequestModal";

function Faq() {
  const faqs = [
    {
      question: "How do you source exam papers for the website?",
      answer:
        "DSU Papers builds its collection through student contributions. Students can submit previous-year question papers to help other students prepare for their examinations.",
    },
    {
      question: "Is logging in required to download exam papers?",
      answer:
        "No login is needed! You can freely browse and download available exam papers without creating an account.",
    },
    {
      question: 'What is meant by "flexible search" for exam papers?',
      answer:
        "Our search feature helps you find papers using available details such as exam type, slot, year, subject, and other relevant filters.",
    },
    {
      question: "How can I upload an exam paper to the website?",
      answer: (
        <>
          Click the{" "}
          <Link
            href="/upload"
            className="font-semibold text-purple-600 underline
              decoration-purple-300 underline-offset-4
              hover:text-purple-800 dark:text-purple-400
              dark:hover:text-purple-300"
          >
            Upload
          </Link>{" "}
          button at the top-right corner to submit your exam papers.
          Your submission will be reviewed before publication.
        </>
      ),
    },
    {
      question: "Do you provide papers for soft skills?",
      answer:
        "We aim to make academic resources available across different subjects. Availability depends on the papers contributed and approved for publication.",
    },
    {
      question: "How do I reach out for support or assistance?",
      answer:
        "We haven't configured a public support email yet. For missing exam papers, you can use the Request Paper option on the website.",
    },
    {
      question:
        "What should I do if I can't find a specific exam paper on the website?",
      answer: (
        <>
          If the paper you&apos;re looking for isn&apos;t available, you can{" "}
          <RequestModal section="faq" /> to submit a request.
        </>
      ),
    },
    {
      question: "Are uploaded papers immediately visible on the website?",
      answer:
        "No. Every submitted paper first goes through a manual review by the DSU Papers administrator. Once approved and published, it becomes available on the website.",
    },
  ];

  const [faqActive, setFaqActive] = useState<number | null>(null);

  const handleClick = (index: number) => {
    setFaqActive((current) => (current === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="relative mx-auto mt-16 w-full max-w-7xl
        scroll-mt-24 overflow-hidden px-5 py-16
        md:px-8"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute right-0 top-20
        -z-10 h-72 w-72 rounded-full bg-purple-500/10 blur-[100px]"
      />

      {/* Heading */}
      <div className="mb-12 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full
          border border-purple-200 bg-purple-50 px-4 py-2
          text-xs font-bold uppercase tracking-widest text-purple-700
          dark:border-purple-400/20 dark:bg-purple-500/10
          dark:text-purple-300"
        >
          <HelpCircle className="h-4 w-4" />
          Got Questions?
        </div>

        <h2 className="font-vipnabd text-3xl font-extrabold
          tracking-tight text-gray-950 dark:text-white
          sm:text-4xl md:text-5xl"
        >
          Frequently Asked{" "}
          <span className="bg-gradient-to-r from-purple-600
            via-indigo-500 to-purple-400 bg-clip-text text-transparent"
          >
            Questions
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7
          text-gray-500 dark:text-gray-400 md:text-base"
        >
          Everything you need to know about DSU Papers,
          finding resources, and contributing question papers.
        </p>
      </div>

      {/* FAQ accordion */}
      <div className="mx-auto max-w-4xl space-y-3">
        {faqs.map((faq, index) => {
          const isActive = faqActive === index;

          return (
            <div
              key={index}
              className={`overflow-hidden rounded-2xl border
                transition-all duration-300
                ${
                  isActive
                    ? "border-purple-300 bg-purple-50/70 shadow-md shadow-purple-950/5 dark:border-purple-500/40 dark:bg-[#1C1530]"
                    : "border-purple-100 bg-white hover:border-purple-300 hover:shadow-sm dark:border-white/10 dark:bg-[#171126] dark:hover:border-purple-500/40"
                }`}
            >
              <button
                type="button"
                onClick={() => handleClick(index)}
                aria-expanded={isActive}
                className="flex w-full items-center justify-between
                  gap-4 px-5 py-5 text-left sm:px-6"
              >
                <div className="flex items-center gap-4">
                  <span className={`hidden h-9 w-9 shrink-0
                    items-center justify-center rounded-xl
                    text-sm font-bold sm:flex
                    ${
                      isActive
                        ? "bg-purple-600 text-white"
                        : "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span
                    className={`text-sm font-semibold leading-relaxed
                      transition-colors sm:text-base
                      ${
                        isActive
                          ? "text-purple-700 dark:text-purple-300"
                          : "text-gray-900 dark:text-white"
                      }`}
                  >
                    {faq.question}
                  </span>
                </div>

                <span
                  className={`flex h-9 w-9 shrink-0 items-center
                    justify-center rounded-xl transition-all duration-300
                    ${
                      isActive
                        ? "rotate-180 bg-purple-600 text-white"
                        : "bg-purple-100 text-purple-700 dark:bg-white/10 dark:text-purple-300"
                    }`}
                >
                  <ChevronDown className="h-5 w-5" />
                </span>
              </button>

              <div
                className={`grid transition-all duration-300 ease-in-out
                  ${
                    isActive
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-purple-100 px-5
                    pb-5 pt-4 dark:border-white/10 sm:px-6"
                  >
                    <p className="pl-0 text-sm leading-7
                      text-gray-600 dark:text-gray-300 sm:pl-[3.25rem]
                      sm:text-base"
                    >
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-10 text-center text-sm text-gray-500
        dark:text-gray-400"
      >
        Still looking for something? Explore DSU Papers or request
        the paper you need.
      </p>
    </section>
  );
}

export default Faq;
