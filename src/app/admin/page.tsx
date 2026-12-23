
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Clock,
  CheckCircle,
  LogOut,
  ShieldCheck,
} from "lucide-react";
type Submission = {
  status: "Pending" | "Published" | "Rejected";
};

function isSubmission(value: unknown): value is Submission {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const paper = value as Record<string, unknown>;

  return (
    paper.status === "Pending" ||
    paper.status === "Published" ||
    paper.status === "Rejected"
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

useEffect(() => {
  async function fetchStats() {
    try {
      const response = await fetch("/api/admin/submissions", {
        cache: "no-store",
      });

      const result: unknown = await response.json();

      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        !("data" in result) ||
        !Array.isArray(result.data) ||
        !result.data.every(isSubmission)
      ) {
        return;
      }

      setSubmissions(result.data);
    } catch (error) {
      console.error("Unable to load dashboard statistics:", error);
    }
  }

  void fetchStats();
}, []);

const stats = {
  total: submissions.length,
  pending: submissions.filter((p) => p.status === "Pending").length,
  published: submissions.filter((p) => p.status === "Published").length,
  rejected: submissions.filter((p) => p.status === "Rejected").length,
};

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      alert("Unable to log out. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#100B1D] text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-10">
        <div>
          <h1 className="text-2xl font-extrabold">
            DSU <span className="text-purple-400">Papers</span>
          </h1>
          <p className="mt-1 text-xs text-gray-400">
            Administrator Dashboard
          </p>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
        >
          <LogOut size={17} />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-purple-400">
            <ShieldCheck size={20} />
            <span className="text-sm font-semibold">Admin Access</span>
          </div>

          <h2 className="text-3xl font-bold md:text-4xl">
            Welcome to your dashboard.
          </h2>

          <p className="mt-3 text-gray-400">
            Manage student submissions and maintain your academic paper repository.
          </p>
        </div>
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  {[
    {
      title: "Total Submissions",
      value: stats.total,
      color: "text-purple-400",
    },
    {
      title: "Published",
      value: stats.published,
      color: "text-green-400",
    },
    {
      title: "Pending",
      value: stats.pending,
      color: "text-yellow-400",
    },
    {
      title: "Rejected",
      value: stats.rejected,
      color: "text-red-400",
    },
  ].map((stat) => (
    <div
      key={stat.title}
      className="rounded-2xl border border-white/10 bg-[#1B142B] p-5"
    >
      <p className="text-sm text-gray-400">{stat.title}</p>
      <p className={`mt-3 text-3xl font-bold ${stat.color}`}>
        {stat.value}
      </p>
    </div>
  ))}
</div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Pending Papers",
              description: "Review newly submitted papers.",
              icon: Clock,
            },
            {
              title: "Published Papers",
              description: "Manage papers available to students.",
              icon: CheckCircle,
            },
            {
              title: "All Submissions",
              description: "View the complete submission history.",
              icon: FileText,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Link
    href={
  item.title === "Pending Papers"
    ? "/admin/pending"
    : item.title === "Published Papers"
      ? "/admin/published"
      : "/admin/submissions"
}
    key={item.title}
    className="rounded-2xl border border-white/10 bg-[#1B142B] p-6 transition hover:border-purple-500/50"
  >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                  <Icon size={23} />
                </div>

                <h3 className="text-lg font-semibold">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  {item.description}
                </p>
                </Link>

            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-dashed border-purple-500/30 bg-purple-500/5 p-8 text-center">
          <LayoutDashboard
            size={32}
            className="mx-auto mb-4 text-purple-400"
          />

          <h3 className="text-xl font-semibold">
            Your admin workspace is ready.
          </h3>

          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-400">
            Paper review, approval, and publishing tools will be added next.
          </p>
        </div>
      </section>
    </main>
  );
}
