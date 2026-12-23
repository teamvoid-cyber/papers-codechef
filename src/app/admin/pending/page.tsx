
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, RefreshCw } from "lucide-react";

interface PendingPaper {
  _id: string;
  file_url: string;
  subject: string | null;
  slot: string | null;
  year: string | null;
  exam: string | null;
  semester: string | null;
  campus: string | null;
  school?: string | null;
  answer_key_included?: boolean;
}

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

function isApiResponse<T>(
  value: unknown,
  isData: (data: unknown) => data is T,
): value is ApiResponse<T> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    (record.success === undefined ||
      typeof record.success === "boolean") &&
    (record.message === undefined ||
      typeof record.message === "string") &&
    (record.data === undefined || isData(record.data))
  );
}

function isPendingPaper(value: unknown): value is PendingPaper {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const paper = value as Record<string, unknown>;

  return (
    typeof paper._id === "string" &&
    typeof paper.file_url === "string" &&
    (typeof paper.subject === "string" || paper.subject === null) &&
    (typeof paper.slot === "string" || paper.slot === null) &&
    (typeof paper.year === "string" || paper.year === null) &&
    (typeof paper.exam === "string" || paper.exam === null) &&
    (typeof paper.semester === "string" || paper.semester === null) &&
    (typeof paper.campus === "string" || paper.campus === null) &&
    (paper.school === undefined ||
      typeof paper.school === "string" ||
      paper.school === null) &&
    (paper.answer_key_included === undefined ||
      typeof paper.answer_key_included === "boolean")
  );
}

function isPendingPaperArray(
  value: unknown,
): value is PendingPaper[] {
  return Array.isArray(value) && value.every(isPendingPaper);
}

export default function PendingPapersPage() {
  const router = useRouter();

  const [papers, setPapers] = useState<PendingPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const fetchPapers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/pending", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const rawResult: unknown = await response.json();

      if (!isApiResponse(rawResult, isPendingPaperArray)) {
        throw new Error("Invalid response received from server.");
      }

      if (!response.ok) {
        throw new Error(rawResult.message ?? "Unable to load papers");
      }

      setPapers(rawResult.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  async function handlePublish(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to publish this paper?",
    );

    if (!confirmed) return;

    try {
      setPublishingId(id);

      const response = await fetch(
        `/api/admin/pending/${id}/publish`,
        { method: "POST" },
      );

      const rawResult: unknown = await response.json();

      if (!isApiResponse(rawResult, (data): data is unknown => true)) {
        throw new Error("Invalid response received from server.");
      }

      if (!response.ok) {
        throw new Error(rawResult.message ?? "Unable to publish paper");
      }

      alert("Paper published successfully!");

      setPapers((current) =>
        current.filter((paper) => paper._id !== id),
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setPublishingId(null);
    }
  }

async function handleReject(id: string) {
  const confirmed = window.confirm(
    "Are you sure you want to reject this paper? It will be moved to the rejected submissions collection.",
  );

  if (!confirmed) return;

  try {
    setRejectingId(id);

    const response = await fetch(
      `/api/admin/pending/${id}/reject`,
      { method: "POST" },
    );

    const rawResult: unknown = await response.json();

    if (!isApiResponse(rawResult, (data): data is unknown => true)) {
      throw new Error("Invalid response received from server.");
    }

    if (!response.ok) {
      throw new Error(rawResult.message ?? "Unable to reject paper");
    }

    alert("Paper rejected successfully!");

    setPapers((current) =>
      current.filter((paper) => paper._id !== id),
    );
  } catch (err) {
    alert(
      err instanceof Error ? err.message : "Something went wrong",
    );
  } finally {
    setRejectingId(null);
  }
}


  useEffect(() => {
    void fetchPapers();
  }, [fetchPapers]);

  return (
    <main className="min-h-screen bg-[#100B1D] px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => router.push("/admin")}
          className="mb-8 flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Pending Papers</h1>
            <p className="mt-2 text-sm text-gray-400">
              Review newly submitted academic papers.
            </p>
          </div>

          <button
            onClick={() => void fetchPapers()}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-16 text-center text-gray-400">
            Loading submissions...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-300">
            {error}
          </div>
        ) : papers.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#1B142B] p-12 text-center">
            <FileText size={36} className="mx-auto mb-4 text-purple-400" />
            <h2 className="text-xl font-semibold">
              No pending papers
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              New submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {papers.map((paper) => (
              <div
                key={paper._id}
                className="rounded-2xl border border-white/10 bg-[#1B142B] p-6"
              >
                <h2 className="text-lg font-semibold">
                  {paper.subject ?? "Subject not specified"}
                </h2>

                <div className="mt-4 space-y-2 text-sm text-gray-400">
                  <p>Exam: {paper.exam ?? "Not specified"}</p>
                  <p>Semester: {paper.semester ?? "Not specified"}</p>
                  <p>Campus: {paper.campus ?? "Not specified"}</p>
                  <p>School: {paper.school ?? "Not specified"}</p>
                  <p>Slot: {paper.slot ?? "Not specified"}</p>
                  <p>Year: {paper.year ?? "Not specified"}</p>
                  <p>
                    Answer key: {paper.answer_key_included ? "Yes" : "No"}
                  </p>
                </div>

                <p className="mt-5 break-all text-xs text-gray-500">
                  Submission ID: {paper._id}
                </p>

                <button
                  onClick={() =>
                    window.open(
                      `/api/admin/pending/${paper._id}/file`,
                      "_blank",
                    )
                  }
                  className="mt-5 rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-500"
                >
                  Preview PDF
                </button>

                <button
                  onClick={() => void handlePublish(paper._id)}
                  disabled={publishingId !== null || rejectingId !== null}
                  className="mt-5 ml-3 rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-50"
                >
                  {publishingId === paper._id
                    ? "Publishing..."
                    : "Approve & Publish"}
                </button>

<button
  onClick={() => void handleReject(paper._id)}
  disabled={publishingId !== null || rejectingId !== null}
  className="mt-5 ml-3 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
>
  {rejectingId === paper._id
    ? "Rejecting..."
    : "Reject"}
</button>

              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
