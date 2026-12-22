
"use client";

import { useCallback, useEffect, useState } from "react";

type PublishedPaper = {
  _id: string;
  subject: string;
  exam: string;
  semester: string;
  campus: string;
  school?: string;
  slot: string;
  year: string;
  answer_key_included: boolean;
};

interface PublishedResponse {
  message?: string;
  data?: PublishedPaper[];
}

function isPublishedPaper(value: unknown): value is PublishedPaper {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const paper = value as Record<string, unknown>;

  return (
    typeof paper._id === "string" &&
    typeof paper.subject === "string" &&
    typeof paper.exam === "string" &&
    typeof paper.semester === "string" &&
    typeof paper.campus === "string" &&
    (paper.school === undefined || typeof paper.school === "string") &&
    typeof paper.slot === "string" &&
    typeof paper.year === "string" &&
    typeof paper.answer_key_included === "boolean"
  );
}

function isPublishedResponse(
  value: unknown,
): value is PublishedResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const result = value as Record<string, unknown>;

  return (
    (result.message === undefined ||
      typeof result.message === "string") &&
    (result.data === undefined ||
      (Array.isArray(result.data) && result.data.every(isPublishedPaper)))
  );
}

export default function PublishedPapersPage() {
  const [papers, setPapers] = useState<PublishedPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPapers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/published", {
        cache: "no-store",
      });

      const rawResult: unknown = await response.json();

      if (!isPublishedResponse(rawResult)) {
        throw new Error("Invalid response received from server.");
      }

      if (!response.ok) {
        throw new Error(rawResult.message ?? "Unable to load papers.");
      }

      setPapers(rawResult.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPapers();
  }, [fetchPapers]);

  return (
    <main className="min-h-screen bg-[#070114] px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Published Papers</h1>

        <p className="mt-2 text-gray-400">
          View and manage papers approved for students.
        </p>

        {loading && (
          <p className="mt-8 text-gray-400">
            Loading published papers...
          </p>
        )}

        {error && (
          <p className="mt-8 text-red-400">{error}</p>
        )}

        {!loading && !error && papers.length === 0 && (
          <p className="mt-8 text-gray-400">
            No published papers found.
          </p>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {papers.map((paper) => (
            <div
              key={paper._id}
              className="rounded-2xl border border-white/10 bg-[#1B142B] p-6"
            >
              <h2 className="text-xl font-semibold">
                {paper.subject}
              </h2>

              <div className="mt-4 space-y-2 text-sm text-gray-300">
                <p>Exam: {paper.exam}</p>
                <p>Semester: {paper.semester}</p>
                <p>Campus: {paper.campus}</p>
                <p>School: {paper.school ?? "Not specified"}</p>
                <p>Slot: {paper.slot}</p>
                <p>Year: {paper.year}</p>
                <p>
                  Answer key: {paper.answer_key_included ? "Yes" : "No"}
                </p>
              </div>

              <a
                href={`/api/paper-file/${paper._id}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-block rounded-lg bg-purple-600 px-5 py-2 font-semibold text-white hover:bg-purple-700"
              >
                Preview PDF
              </a>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
