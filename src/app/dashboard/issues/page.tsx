import Link from "next/link";
import { SlidersHorizontal, TriangleAlert } from "lucide-react";
import { IssueDetailCard } from "@/components/dashboard/issue-detail-card";
import { type DashboardIssue, getDashboardData } from "@/lib/dashboard-data";

const filters = [
  { label: "All", href: "/dashboard/issues", key: "all" },
  { label: "SEO", href: "/dashboard/issues?category=seo", key: "seo" },
  {
    label: "Content",
    href: "/dashboard/issues?category=content",
    key: "content",
  },
  {
    label: "Health",
    href: "/dashboard/issues?category=health",
    key: "health",
  },
  {
    label: "Performance",
    href: "/dashboard/issues?category=performance",
    key: "performance",
  },
  {
    label: "High severity",
    href: "/dashboard/issues?severity=high",
    key: "high",
  },
  {
    label: "Open only",
    href: "/dashboard/issues?status=open",
    key: "open",
  },
];

export default async function WebsiteIssuesPage({
  searchParams,
}: {
  searchParams?: { category?: string; severity?: string; status?: string };
}) {
  const data = await getDashboardData();
  const activeKey = getActiveKey(searchParams);
  const issues = filterIssues(data.issues, searchParams);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-moss">Website Issues</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">
            Issue triage board
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Filter scan findings and update each issue status. Changes are
            persisted in MongoDB.
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
          {issues.length} of {data.issues.length} shown
        </div>
      </header>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
          <SlidersHorizontal className="h-4 w-4 text-ember" />
          Filters
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Link
              key={filter.key}
              href={filter.href}
              className={`rounded-md px-3 py-2 text-sm font-semibold ${
                activeKey === filter.key
                  ? "bg-ink text-white"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {filter.label}
            </Link>
          ))}
        </div>
      </section>

      {issues.length ? (
        <div className="space-y-4">
          {issues.map((issue) => (
            <IssueDetailCard key={issue.id} issue={issue} editable />
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-slate-200 bg-white p-8 text-center">
          <TriangleAlert className="mx-auto h-8 w-8 text-ember" />
          <h2 className="mt-4 text-lg font-bold text-ink">
            No issues match this filter
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Try another filter or run a new scan to refresh issue data.
          </p>
        </div>
      )}
    </div>
  );
}

function filterIssues(
  issues: DashboardIssue[],
  searchParams?: { category?: string; severity?: string; status?: string },
) {
  if (searchParams?.category === "performance") {
    return issues.filter(
      (issue) =>
        issue.category === "performance" ||
        issue.check === "slow-response-timing",
    );
  }

  if (searchParams?.category) {
    return issues.filter((issue) => issue.category === searchParams.category);
  }

  if (searchParams?.severity === "high") {
    return issues.filter((issue) =>
      ["high", "critical"].includes(issue.severity),
    );
  }

  if (searchParams?.status === "open") {
    return issues.filter((issue) => issue.status === "open");
  }

  return issues;
}

function getActiveKey(searchParams?: {
  category?: string;
  severity?: string;
  status?: string;
}) {
  if (searchParams?.category) {
    return searchParams.category;
  }

  if (searchParams?.severity === "high") {
    return "high";
  }

  if (searchParams?.status === "open") {
    return "open";
  }

  return "all";
}
