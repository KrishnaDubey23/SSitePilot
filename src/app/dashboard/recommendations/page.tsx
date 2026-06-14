import { Lightbulb } from "lucide-react";
import { getDashboardData } from "@/lib/dashboard-data";
import { RecommendationActions } from "./recommendation-actions";

export default async function RecommendationsPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-moss">Recommendations</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">
          Recommendation Agent
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Review AI-ready website actions, generate copy, and move fixes toward
          implementation.
        </p>
      </header>

      {data.recommendations.length ? (
        <section className="grid gap-4 xl:grid-cols-2">
          {data.recommendations.map((recommendation) => (
            <article
              key={recommendation.id}
              className="rounded-md border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <Lightbulb className="h-5 w-5 flex-none text-ember" />
                <span className="rounded-md bg-slate-50 px-2 py-1 text-xs font-semibold capitalize text-moss">
                  Priority: {recommendation.priority}
                </span>
              </div>

              <div className="mt-5 grid gap-4">
                <Detail
                  label="Recommended action"
                  value={recommendation.recommendedAction}
                  strong
                />
                <Detail label="Why it matters" value={recommendation.whyItMatters} />
                <Detail label="AI suggestion" value={recommendation.aiSuggestion} />
                <Detail
                  label="Business impact"
                  value={recommendation.businessImpact}
                />
                <Detail
                  label="Related issue"
                  value={
                    recommendation.relatedIssue
                      ? `${recommendation.relatedIssue.title} (${recommendation.relatedIssue.type}, ${recommendation.relatedIssue.severity})`
                      : "No related issue linked"
                  }
                />
              </div>

              <RecommendationActions
                recommendationId={recommendation.id}
                initialSuggestedCopyOrCode={recommendation.suggestedCopyOrCode}
                status={recommendation.status}
                developerStatus={recommendation.developerStatus}
              />
            </article>
          ))}
        </section>
      ) : (
        <EmptyState text="Run a scan to generate recommendations." />
      )}
    </div>
  );
}

function Detail({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p
        className={`mt-2 text-sm leading-6 ${
          strong ? "font-bold text-ink" : "text-slate-700"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-dashed border-slate-200 bg-white p-8 text-sm leading-6 text-slate-600">
      {text}
    </div>
  );
}
