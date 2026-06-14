import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  FileText,
  Gauge,
  Link2Off,
  type LucideIcon,
  Sparkles,
} from "lucide-react";
import { IssueDetailCard } from "@/components/dashboard/issue-detail-card";
import { PrintButton } from "@/components/dashboard/print-button";
import { getDashboardData } from "@/lib/dashboard-data";

export default async function DetailedReportPage() {
  const data = await getDashboardData();
  const scanDate = data.latestScan?.scannedAt
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "full",
        timeStyle: "short",
      }).format(new Date(data.latestScan.scannedAt))
    : "No scan has run yet";
  const seoIssues = data.issues.filter((issue) => issue.category === "seo");
  const contentIssues = data.issues.filter(
    (issue) => issue.category === "content",
  );
  const healthIssues = data.issues.filter((issue) => issue.category === "health");
  const brokenLinkIssues = data.issues.filter((issue) =>
    [
      "empty-hrefs",
      "broken-looking-links",
      "hash-only-important-links",
      "linked-page-http-errors",
    ].includes(issue.check),
  );
  const staleOfferIssues = data.issues.filter((issue) =>
    [
      "expired-offers",
      "old-events",
      "old-dates",
      "old-year-references",
      "outdated-seasonal-text",
      "blog-not-updated",
    ].includes(issue.check),
  );
  const priorityFixes = data.issues.filter((issue) =>
    ["critical", "high"].includes(issue.severity),
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-moss">Detailed Report</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">
            Website maintenance report
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            A scan-ready report for website health, freshness, technical issues,
            and recommended growth fixes.
          </p>
        </div>
        <PrintButton />
      </header>

      {data.latestScan?.usedFallback ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {data.latestScan.fallbackMessage ??
            "Live scan unavailable, showing demo analysis."}
        </div>
      ) : null}

      <section className="rounded-md border border-slate-200 bg-white p-6 print-card">
        <div className="grid gap-5 md:grid-cols-4">
          <ReportMetric
            label="Website URL"
            value={data.website.url}
            icon={FileText}
          />
          <ReportMetric label="Scan Date" value={scanDate} icon={CalendarDays} />
          <ReportMetric
            label="Overall Website Score"
            value={`${data.scores.overall || "--"}/100`}
            icon={Gauge}
          />
          <ReportMetric
            label="Issues Found"
            value={`${data.issues.length}`}
            icon={AlertTriangle}
          />
        </div>
      </section>

      <ReportSection title="Executive Summary" icon={Sparkles}>
        <p className="text-sm leading-7 text-slate-700">
          {data.latestScan?.summary ??
            "Run a scan to generate the executive summary for this website."}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <MiniScore label="SEO" score={data.scores.seo} />
          <MiniScore label="Content" score={data.scores.content} />
          <MiniScore label="Health" score={data.scores.health} />
          <MiniScore label="Performance" score={data.scores.performance} />
        </div>
      </ReportSection>

      <ReportSection title="SEO Analysis">
        <IssueList issues={seoIssues} empty="No SEO issues found." />
      </ReportSection>

      <ReportSection title="Content Freshness Analysis">
        <IssueList
          issues={contentIssues}
          empty="No content freshness issues found."
        />
      </ReportSection>

      <ReportSection title="Website Health Analysis">
        <IssueList
          issues={healthIssues}
          empty="No website health issues found."
        />
      </ReportSection>

      <ReportSection title="Performance Overview">
        <div className="grid gap-4 md:grid-cols-3">
          <MiniScore label="Performance score" score={data.scores.performance} />
          <div className="rounded-md bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Response timing
            </p>
            <p className="mt-2 text-2xl font-bold text-ink">
              {data.latestScan?.responseTimeMs
                ? `${data.latestScan.responseTimeMs}ms`
                : "Pending"}
            </p>
          </div>
          <div className="rounded-md bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Status
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {data.scores.performance >= 80
                ? "Fast enough for MVP monitoring."
                : "Needs response-time review before scaling acquisition."}
            </p>
          </div>
        </div>
      </ReportSection>

      <ReportSection title="Broken Links" icon={Link2Off}>
        <IssueList issues={brokenLinkIssues} empty="No broken link signals found." />
      </ReportSection>

      <ReportSection title="Expired Offers / Old Events">
        <IssueList
          issues={staleOfferIssues}
          empty="No expired offers or old event signals found."
        />
      </ReportSection>

      <ReportSection title="Priority Fixes">
        <IssueList
          issues={priorityFixes}
          empty="No high-priority fixes found in the latest scan."
        />
      </ReportSection>

      <ReportSection title="AI Recommendations">
        {data.recommendations.length ? (
          <div className="grid gap-3">
            {data.recommendations.map((recommendation) => (
              <div
                key={recommendation.id}
                className="rounded-md border border-slate-100 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-ink">
                    {recommendation.title}
                  </h3>
                  <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold capitalize text-moss">
                    {recommendation.priority}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {recommendation.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="Run a scan to generate AI recommendations." />
        )}
      </ReportSection>

      <ReportSection title="Suggested Code or Content Changes">
        <div className="grid gap-3">
          {data.issues.slice(0, 8).map((issue) => (
            <div
              key={issue.id}
              className="rounded-md border border-slate-100 bg-slate-50 p-4"
            >
              <p className="font-semibold text-ink">{issue.title}</p>
              <p className="mt-2 font-mono text-sm leading-6 text-slate-700">
                {issue.suggestedCopyOrCode}
              </p>
            </div>
          ))}
          {!data.issues.length ? (
            <EmptyState text="Suggested changes will appear after a scan." />
          ) : null}
        </div>
      </ReportSection>

      <ReportSection title="Lead Analysis Summary">
        <p className="text-sm leading-7 text-slate-700">
          {data.leads.length
            ? `${data.leads.length} recent lead record${data.leads.length === 1 ? "" : "s"} are connected to this website. Review lead source, message quality, and CTA paths alongside the website issues above.`
            : "No leads are connected yet. Lead quality and conversion summaries will appear as leads are captured."}
        </p>
      </ReportSection>

      <ReportSection title="Next Actions" icon={CheckCircle2}>
        <ol className="space-y-3">
          {(data.recommendations.length
            ? data.recommendations.slice(0, 5).map((item) => item.title)
            : [
                "Run a new website maintenance scan.",
                "Review all high-severity issues.",
                "Update stale website copy and broken CTAs.",
              ]
          ).map((action, index) => (
            <li key={action} className="flex gap-3 text-sm text-slate-700">
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-moss text-xs font-bold text-white">
                {index + 1}
              </span>
              <span className="pt-0.5">{action}</span>
            </li>
          ))}
        </ol>
      </ReportSection>
    </div>
  );
}

function ReportSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-6 print-card">
      <div className="mb-5 flex items-center gap-3">
        {Icon ? <Icon className="h-5 w-5 text-ember" /> : null}
        <h2 className="text-xl font-bold text-ink">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ReportMetric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div>
      <Icon className="h-5 w-5 text-ember" />
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold leading-6 text-ink">
        {value}
      </p>
    </div>
  );
}

function MiniScore({ label, score }: { label: string; score: number }) {
  return (
    <div className="rounded-md bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-ink">
        {score ? `${score}/100` : "--"}
      </p>
    </div>
  );
}

function IssueList({ issues, empty }: { issues: any[]; empty: string }) {
  if (!issues.length) {
    return <EmptyState text={empty} />;
  }

  return (
    <div className="space-y-4">
      {issues.map((issue) => (
        <IssueDetailCard key={issue.id} issue={issue} />
      ))}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-600">
      {text}
    </div>
  );
}
