import { Phone, Users } from "lucide-react";
import { type DashboardLead, getDashboardData } from "@/lib/dashboard-data";
import { LeadForm } from "./lead-form";

export default async function LeadsPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-moss">Lead Analysis Agent</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">
          Lead scoring and analysis
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Capture leads, score buying intent, and generate the next best action.
        </p>
      </header>

      <LeadForm />

      {data.leads.length ? (
        <section className="grid gap-4 xl:grid-cols-2">
          {data.leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </section>
      ) : (
        <div className="rounded-md border border-dashed border-slate-200 bg-white p-8 text-center">
          <Users className="mx-auto h-8 w-8 text-ember" />
          <h2 className="mt-4 text-lg font-bold text-ink">No leads yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Add a lead above to generate the first analysis.
          </p>
        </div>
      )}
    </div>
  );
}

function LeadCard({ lead }: { lead: DashboardLead }) {
  const analysis = lead.analysis;
  const score = analysis?.leadScore ?? 0;

  return (
    <article className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h2 className="text-lg font-bold text-ink">
            {lead.name || lead.email || "Unnamed lead"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {[lead.businessType, lead.email].filter(Boolean).join(" - ")}
          </p>
          {lead.phone ? (
            <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600">
              <Phone className="h-4 w-4 text-ember" />
              {lead.phone}
            </p>
          ) : null}
        </div>
        <div className="rounded-md bg-slate-50 px-4 py-3 text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Lead Score
          </p>
          <p className="mt-1 text-2xl font-bold text-ink">
            {score || "--"}/100
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Tag label={analysis?.category ?? "Unscored lead"} />
        <Tag label={`Status: ${lead.status ?? "new"}`} />
        <Tag label={`Service: ${lead.serviceRequired ?? "Not specified"}`} />
      </div>

      {lead.message ? (
        <p className="mt-4 text-sm leading-6 text-slate-600">{lead.message}</p>
      ) : null}

      {analysis ? (
        <div className="mt-5 grid gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Score label="Buying intent" value={analysis.buyingIntent} />
            <Score label="Urgency" value={analysis.urgency} />
            <Score label="Service fit" value={analysis.serviceFit} />
          </div>
          <Detail label="Budget mention" value={analysis.budgetMention} />
          <Detail label="Business size" value={analysis.businessSize} />
          <Detail label="Timeline" value={analysis.timeline} />
          <Detail label="AI Summary" value={analysis.aiSummary} />
          <Detail label="Reason" value={analysis.reason} />
          <Detail
            label="Suggested Next Action"
            value={analysis.suggestedNextAction}
          />
        </div>
      ) : null}
    </article>
  );
}

function Score({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-xl font-bold text-ink">{value ?? "--"}/100</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) {
    return null;
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-700">{value}</p>
    </div>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
      {label}
    </span>
  );
}
