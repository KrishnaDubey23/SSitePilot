import Link from "next/link";
import { FileText, Mail, Search, Siren } from "lucide-react";
import { getDashboardData } from "@/lib/dashboard-data";
import { ReportSettingsForm } from "./report-settings-form";

export default async function ReportsPage() {
  const data = await getDashboardData();
  const topLead = [...data.leads].sort(
    (a, b) => (b.analysis?.leadScore ?? 0) - (a.analysis?.leadScore ?? 0),
  )[0];
  const seoSuggestions = data.recommendations
    .filter((recommendation) => recommendation.impact === "traffic")
    .slice(0, 3);
  const contentRecommendations = data.issues
    .filter((issue) => issue.category === "content")
    .slice(0, 3);
  const priorityActions = data.recommendations.slice(0, 4);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-moss">Reports</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">
          Report center
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Preview the report emails this MVP can generate and control delivery
          settings saved in MongoDB.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard icon={Mail} label="Recipient" value={data.reportEmail} />
        <MetricCard
          icon={FileText}
          label="Sent reports"
          value={String(data.sentReports)}
        />
        <Link
          href="/dashboard/detailed-report"
          className="rounded-md border border-slate-200 bg-white p-5 hover:border-slate-300"
        >
          <FileText className="h-5 w-5 text-ember" />
          <p className="mt-4 text-sm text-slate-500">Latest export</p>
          <p className="mt-1 text-lg font-bold text-ink">Open report</p>
        </Link>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-4">
          <EmailPreview
            icon={FileText}
            title="Daily Website Health Report"
            enabled={data.reportSettings.dailyReportEnabled}
          >
            <PreviewLine label="Website Score" value={`${data.scores.overall || "--"}/100`} />
            <PreviewLine label="Issues Found" value={String(data.issues.length)} />
            <PreviewList
              label="SEO Suggestions"
              items={
                seoSuggestions.length
                  ? seoSuggestions.map((item) => item.recommendedAction)
                  : ["Run a scan to generate SEO suggestions."]
              }
            />
            <PreviewList
              label="Content Recommendations"
              items={
                contentRecommendations.length
                  ? contentRecommendations.map((item) => item.recommendedFix)
                  : ["No content freshness recommendations yet."]
              }
            />
            <PreviewList
              label="Priority Actions"
              items={
                priorityActions.length
                  ? priorityActions.map((item) => item.recommendedAction)
                  : ["Run a scan to generate priority actions."]
              }
            />
          </EmailPreview>

          <EmailPreview
            icon={Siren}
            title="High-Value Lead Alert"
            enabled={data.reportSettings.leadAlertsEnabled}
          >
            <PreviewLine label="Lead Name" value={topLead?.name ?? "No lead yet"} />
            <PreviewLine label="Lead Email" value={topLead?.email ?? "Pending"} />
            <PreviewLine
              label="Lead Score"
              value={
                topLead?.analysis?.leadScore
                  ? `${topLead.analysis.leadScore}/100`
                  : "Pending"
              }
            />
            <PreviewLine
              label="AI Summary"
              value={topLead?.analysis?.aiSummary ?? "Lead analysis will appear here."}
            />
            <PreviewLine
              label="Suggested Next Action"
              value={
                topLead?.analysis?.suggestedNextAction ??
                "Add and analyze a lead to generate the next action."
              }
            />
          </EmailPreview>

          <EmailPreview
            icon={Search}
            title="Weekly SEO Summary"
            enabled={data.reportSettings.weeklyReportEnabled}
          >
            <PreviewLine label="SEO Score" value={`${data.scores.seo || "--"}/100`} />
            <PreviewLine
              label="Open SEO Issues"
              value={String(
                data.issues.filter(
                  (issue) => issue.category === "seo" && issue.status === "open",
                ).length,
              )}
            />
            <PreviewList
              label="Weekly SEO Focus"
              items={
                seoSuggestions.length
                  ? seoSuggestions.map((item) => item.aiSuggestion)
                  : ["Improve metadata, headings, image alt text, and page copy."]
              }
            />
          </EmailPreview>
        </div>

        <ReportSettingsForm settings={data.reportSettings} />
      </section>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <Icon className="h-5 w-5 text-ember" />
      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <p className="mt-1 break-words text-lg font-bold text-ink">{value}</p>
    </div>
  );
}

function EmailPreview({
  icon: Icon,
  title,
  enabled,
  children,
}: {
  icon: typeof FileText;
  title: string;
  enabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-md border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <Icon className="h-5 w-5 text-ember" />
          <h2 className="font-bold text-ink">{title}</h2>
        </div>
        <span
          className={`rounded-md px-2 py-1 text-xs font-semibold ${
            enabled ? "bg-emerald-50 text-moss" : "bg-slate-100 text-slate-500"
          }`}
        >
          {enabled ? "On" : "Off"}
        </span>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </article>
  );
}

function PreviewLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm leading-6 text-slate-700">{value}</p>
    </div>
  );
}

function PreviewList({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <ul className="mt-2 space-y-2">
        {items.map((item) => (
          <li key={item} className="text-sm leading-6 text-slate-700">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
