
"use client";

import { useCallback, useEffect, useState } from "react";

type Submission = {
  _id: string;
  subject: string | null;
  exam: string | null;
  semester: string | null;
  campus: string | null;
  school?: string | null;
  slot: string | null;
  year: string | null;
  answer_key_included?: boolean;
  status: "Pending" | "Published" | "Rejected";
  rejection_reason?: string | null;
};

interface SubmissionsResponse {
  message?: string;
  data?: Submission[];
}

function isSubmission(value: unknown): value is Submission {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const paper = value as Record<string, unknown>;

  return (
    typeof paper._id === "string" &&
    (typeof paper.subject === "string" || paper.subject === null) &&
    (typeof paper.exam === "string" || paper.exam === null) &&
    (typeof paper.semester === "string" || paper.semester === null) &&
    (typeof paper.campus === "string" || paper.campus === null) &&
    (paper.school === undefined ||
      typeof paper.school === "string" ||
      paper.school === null) &&
    (typeof paper.slot === "string" || paper.slot === null) &&
    (typeof paper.year === "string" || paper.year === null) &&
    (paper.answer_key_included === undefined ||
      typeof paper.answer_key_included === "boolean") &&
    (paper.status === "Pending" ||
      paper.status === "Published" ||
      paper.status === "Rejected") &&
    (paper.rejection_reason === undefined ||
      typeof paper.rejection_reason === "string" ||
      paper.rejection_reason === null)
  );
}

function isSubmissionsResponse(
  value: unknown,
): value is SubmissionsResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const result = value as Record<string, unknown>;

  return (
    (result.message === undefined ||
      typeof result.message === "string") &&
    (result.data === undefined ||
      (Array.isArray(result.data) &&
        result.data.every(isSubmission)))
  );
}


export default function AllSubmissionsPage() {
  const [papers, setPapers] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
const [statusFilter, setStatusFilter] = useState("All");

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/submissions", {
        cache: "no-store",
      });

      const rawResult: unknown = await response.json();

if (!isSubmissionsResponse(rawResult)) {
  throw new Error("Invalid submissions response.");
}

if (!response.ok) {
  throw new Error(
    rawResult.message ?? "Unable to load submissions."
  );
}

setPapers(rawResult.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSubmissions();
  }, [fetchSubmissions]);

  const counts = {
    pending: papers.filter((p) => p.status === "Pending").length,
    published: papers.filter((p) => p.status === "Published").length,
    rejected: papers.filter((p) => p.status === "Rejected").length,
  };
  const filteredPapers = papers.filter((paper) => {
  const matchesStatus =
    statusFilter === "All" || paper.status === statusFilter;

  const searchText = search.toLowerCase();

  const matchesSearch = [
    paper.subject,
    paper.exam,
    paper.semester,
    paper.campus,
    paper.school,
    paper.slot,
    paper.year,
  ]
    .filter(Boolean)
    .some((value) => value?.toLowerCase().includes(searchText));

  return matchesStatus && matchesSearch;
});

  return (
    <main className="min-h-screen bg-[#070114] px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">

        <a
          href="/admin"
          className="text-sm text-purple-400 hover:text-purple-300"
        >
          ← Back to Dashboard
        </a>

        <h1 className="mt-5 text-3xl font-bold">
          All Submissions
        </h1>

        <p className="mt-2 text-gray-400">
          Complete history of student paper submissions.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-yellow-500/20 bg-[#1B142B] p-5">
            <p className="text-sm text-gray-400">Pending</p>
            <p className="mt-2 text-3xl font-bold text-yellow-400">
              {counts.pending}
            </p>
          </div>

          <div className="rounded-xl border border-green-500/20 bg-[#1B142B] p-5">
            <p className="text-sm text-gray-400">Published</p>
            <p className="mt-2 text-3xl font-bold text-green-400">
              {counts.published}
            </p>
          </div>

          <div className="rounded-xl border border-red-500/20 bg-[#1B142B] p-5">
            <p className="text-sm text-gray-400">Rejected</p>
            <p className="mt-2 text-3xl font-bold text-red-400">
              {counts.rejected}
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
  <input
    type="text"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search subject, exam, campus, year..."
    className="w-full rounded-xl border border-white/10 bg-[#1B142B] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-purple-500"
  />

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="rounded-xl border border-white/10 bg-[#1B142B] px-4 py-3 text-white outline-none focus:border-purple-500"
  >
    <option value="All">All Statuses</option>
    <option value="Pending">Pending</option>
    <option value="Published">Published</option>
    <option value="Rejected">Rejected</option>
  </select>

  <button
    onClick={() => {
      setSearch("");
      setStatusFilter("All");
    }}
    className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/10"
  >
    Clear
  </button>
</div>

        {loading && (
          <p className="mt-8 text-gray-400">
            Loading submissions...
          </p>
        )}

        {error && (
          <p className="mt-8 text-red-400">{error}</p>
        )}

        {!loading && !error && filteredPapers.length === 0 && (
  <p className="mt-8 text-gray-400">
    No matching submissions found.
  </p>
)}
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {filteredPapers.map((paper) => (
            <div
              key={paper._id}
              className="rounded-2xl border border-white/10 bg-[#1B142B] p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  {paper.subject ?? "Untitled Paper"}
                </h2>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    paper.status === "Pending"
                      ? "bg-yellow-500/15 text-yellow-400"
                      : paper.status === "Published"
                        ? "bg-green-500/15 text-green-400"
                        : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {paper.status}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-gray-300">
                <p>Exam: {paper.exam ?? "Not specified"}</p>
                <p>Semester: {paper.semester ?? "Not specified"}</p>
                <p>Campus: {paper.campus ?? "Not specified"}</p>
                <p>School: {paper.school ?? "Not specified"}</p>
                <p>Slot: {paper.slot ?? "Not specified"}</p>
                <p>Year: {paper.year ?? "Not specified"}</p>
                <p>
                  Answer key: {paper.answer_key_included ? "Yes" : "No"}
                </p>

                {paper.status === "Rejected" && paper.rejection_reason && (
                  <p className="text-red-300">
                    Rejection reason: {paper.rejection_reason}
                  </p>
                )}
              </div>

              {paper.status === "Published" && (
                <a
                  href={`/api/paper-file/${paper._id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-block rounded-lg bg-purple-600 px-5 py-2 font-semibold text-white hover:bg-purple-700"
                >
                  Preview PDF
                </a>
              )}
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
