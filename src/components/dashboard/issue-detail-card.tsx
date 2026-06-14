import type { DashboardIssue } from "@/lib/dashboard-data";
import { IssueStatusSelect } from "./issue-status-select";

type IssueDetailCardProps = {
  issue: DashboardIssue;
  editable?: boolean;
};

export function IssueDetailCard({
  issue,
  editable = false,
}: IssueDetailCardProps) {
  return (
    <article className="rounded-md border border-slate-200 bg-white p-5 print-card">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
              {issue.type}
            </span>
            <span
              className={`rounded-md px-2 py-1 text-xs font-semibold capitalize ${getSeverityClass(issue.severity)}`}
            >
              {issue.severity}
            </span>
          </div>
          <h3 className="mt-3 text-lg font-bold text-ink">{issue.title}</h3>
          <p className="mt-1 text-sm text-slate-500">
            Affected page: {issue.affectedPageUrl}
          </p>
        </div>
        {editable ? (
          <IssueStatusSelect issueId={issue.id} initialStatus={issue.status} />
        ) : (
          <span
            className={`rounded-md px-3 py-2 text-sm font-semibold capitalize ${getStatusClass(issue.status)}`}
          >
            {issue.status}
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Detail label="Explanation" value={issue.explanation} />
        <Detail label="Recommended fix" value={issue.recommendedFix} />
        <Detail label="Business impact" value={issue.businessImpact} />
        <Detail label="Suggested copy/code" value={issue.suggestedCopyOrCode} />
      </div>

      {issue.evidence ? (
        <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
          <span className="font-semibold text-slate-800">Evidence:</span>{" "}
          {issue.evidence}
        </div>
      ) : null}
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-700">{value}</p>
    </div>
  );
}

function getSeverityClass(severity: string) {
  if (severity === "critical") {
    return "bg-red-100 text-red-800";
  }

  if (severity === "high") {
    return "bg-red-100 text-red-800";
  }

  if (severity === "medium") {
    return "bg-amber-100 text-amber-800";
  }

  return "bg-emerald-100 text-emerald-800";
}

function getStatusClass(status: string) {
  if (status === "fixed") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (status === "ignored") {
    return "bg-slate-100 text-slate-700";
  }

  return "bg-blue-100 text-blue-800";
}
