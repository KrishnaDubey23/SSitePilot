import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  FileText,
  Gauge,
  Lightbulb,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { ScoreCard } from "@/components/dashboard/score-card";
import { getDashboardData } from "@/lib/dashboard-data";
import { ScanButton } from "./scan-button";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const lastScanned = data.latestScan?.scannedAt
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(data.latestScan.scannedAt))
    : "No scan has run yet";
  const priorityActions = data.recommendations.slice(0, 4);
  const recentLeads = data.leads.slice(0, 4);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-moss">
            {data.website.category}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-ink">
            Dashboard
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            {data.website.businessName} is connected at{" "}
            <a
              href={data.website.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-ink hover:text-moss"
            >
              {data.website.url}
            </a>
            .
          </p>
        </div>
        <ScanButton />
      </header>

      {data.latestScan?.usedFallback ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {data.latestScan.fallbackMessage ??
            "Live scan unavailable, showing demo analysis."}
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <ScoreCard
          label="Overall Website Health Score"
          score={data.scores.overall}
          icon={Activity}
        />
        <ScoreCard label="SEO Score" score={data.scores.seo} icon={Search} />
        <ScoreCard
          label="Content Score"
          score={data.scores.content}
          icon={FileText}
        />
        <ScoreCard
          label="Technical Health Score"
          score={data.scores.health}
          icon={Gauge}
        />
        <ScoreCard
          label="Performance Score"
          score={data.scores.performance}
          icon={BarChart3}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr_0.85fr]">
        <div className="rounded-md border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-ember" />
            <h2 className="text-lg font-bold text-ink">Last scanned time</h2>
          </div>
          <p className="mt-4 text-2xl font-bold text-ink">{lastScanned}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            New scans update the report, issues list, and recommendations saved
            in MongoDB.
          </p>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-ember" />
            <h2 className="text-lg font-bold text-ink">Issues found summary</h2>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <SummaryValue label="Total" value={data.issues.length} />
            <SummaryValue label="Open" value={data.openIssues} />
            <SummaryValue label="High" value={data.highSeverityIssues} />
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-ember" />
            <h2 className="text-lg font-bold text-ink">Quick paths</h2>
          </div>
          <div className="mt-4 grid gap-2">
            <Link
              href="/dashboard/detailed-report"
              className="rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Open Detailed Report
            </Link>
            <Link
              href="/dashboard/issues"
              className="rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Review Website Issues
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-md border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink">
                Recommended actions
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Highest-priority actions from the latest scan.
              </p>
            </div>
            <Lightbulb className="h-5 w-5 flex-none text-ember" />
          </div>
          {priorityActions.length ? (
            <div className="space-y-3">
              {priorityActions.map((action) => (
                <div
                  key={action.id}
                  className="rounded-md border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-ink">{action.title}</h3>
                    <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold capitalize text-moss">
                      {action.priority}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {action.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="Run a scan to generate recommended actions." />
          )}
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink">Recent leads</h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest lead records connected to this website.
              </p>
            </div>
            <Users className="h-5 w-5 flex-none text-ember" />
          </div>
          {recentLeads.length ? (
            <div className="space-y-3">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-md border border-slate-100 bg-slate-50 p-4"
                >
                  <p className="font-semibold text-ink">
                    {lead.name || lead.email || "Unnamed lead"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {[lead.company, lead.source].filter(Boolean).join(" - ")}
                  </p>
                  {lead.message ? (
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {lead.message}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="Lead activity will appear here when captured." />
          )}
        </div>
      </section>
    </div>
  );
}

function SummaryValue({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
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
