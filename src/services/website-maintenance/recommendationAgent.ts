import type {
  MaintenanceIssue,
  MaintenanceRecommendation,
  MaintenanceSeverity,
  ScoreBreakdown,
} from "./types";

const severityRank: Record<MaintenanceSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function generateRecommendations(
  issues: MaintenanceIssue[],
  scores: ScoreBreakdown,
): MaintenanceRecommendation[] {
  if (issues.length === 0) {
    return [
      {
        title: "Keep monitoring the website weekly",
        description:
          "No major maintenance problems were found. Schedule recurring scans to catch stale content, broken links, and SEO regressions early.",
        priority: "low",
        effort: "small",
        impact: "trust",
      },
    ];
  }

  const sortedIssues = [...issues].sort(
    (a, b) => severityRank[b.severity] - severityRank[a.severity],
  );

  const recommendations = sortedIssues
    .slice(0, 8)
    .map((issue) => recommendationForIssue(issue));

  if (scores.overall < 70) {
    recommendations.unshift({
      title: "Prioritize a maintenance sprint",
      description:
        "The scan found enough issues to justify a focused cleanup sprint before investing in new acquisition campaigns.",
      priority: "high",
      effort: "medium",
      impact: "conversion",
    });
  }

  return dedupeRecommendations(recommendations).slice(0, 8);
}

function recommendationForIssue(
  issue: MaintenanceIssue,
): MaintenanceRecommendation {
  const priority =
    issue.severity === "critical" || issue.severity === "high"
      ? "high"
      : issue.severity === "medium"
        ? "medium"
        : "low";

  const common = {
    priority,
    sourceIssueCheck: issue.check,
  } satisfies Pick<
    MaintenanceRecommendation,
    "priority" | "sourceIssueCheck"
  >;

  switch (issue.check) {
    case "missing-title":
      return {
        ...common,
        title: "Write a unique search title",
        description:
          "Add a concise title tag with the core service, brand, and location or audience signal.",
        effort: "small",
        impact: "traffic",
      };
    case "missing-meta-description":
      return {
        ...common,
        title: "Add a persuasive meta description",
        description:
          "Write a 140 to 160 character summary that explains the offer and gives searchers a reason to click.",
        effort: "small",
        impact: "traffic",
      };
    case "missing-h1":
    case "multiple-h1":
      return {
        ...common,
        title: "Clarify the primary page heading",
        description:
          "Use one clear H1 that matches visitor intent, then organize supporting sections with H2 and H3 headings.",
        effort: "small",
        impact: "conversion",
      };
    case "images-missing-alt":
      return {
        ...common,
        title: "Add useful alt text to key images",
        description:
          "Describe meaningful images in plain language and leave decorative images empty only when appropriate.",
        effort: "medium",
        impact: "trust",
      };
    case "weak-page-text-length":
      return {
        ...common,
        title: "Strengthen the page copy",
        description:
          "Add specific service details, outcomes, proof points, FAQs, and clear next steps for visitors.",
        effort: "medium",
        impact: "leads",
      };
    case "missing-open-graph":
      return {
        ...common,
        title: "Add Open Graph sharing tags",
        description:
          "Set og:title and og:description so shared links have clear social preview copy.",
        effort: "small",
        impact: "trust",
      };
    case "expired-offers":
    case "outdated-seasonal-text":
      return {
        ...common,
        title: "Refresh stale offer copy",
        description:
          "Remove expired promotion language or replace it with current, evergreen offer messaging.",
        effort: "small",
        impact: "conversion",
      };
    case "old-dates":
    case "old-events":
    case "old-year-references":
    case "blog-not-updated":
      return {
        ...common,
        title: "Update stale content signals",
        description:
          "Review old dates, events, and update labels so visitors see an active and maintained business.",
        effort: "medium",
        impact: "trust",
      };
    case "http-status-error":
    case "linked-page-http-errors":
      return {
        ...common,
        title: "Fix HTTP errors",
        description:
          "Repair failed pages, redirects, or server responses before running deeper SEO and conversion work.",
        effort: "medium",
        impact: "trust",
      };
    case "slow-response-timing":
      return {
        ...common,
        title: "Improve initial response speed",
        description:
          "Check hosting, caching, server rendering, and heavy middleware that may slow the first HTML response.",
        effort: "large",
        impact: "speed",
      };
    case "empty-hrefs":
    case "broken-looking-links":
    case "hash-only-important-links":
      return {
        ...common,
        title: "Repair placeholder links and CTAs",
        description:
          "Replace placeholder hrefs with working pages, forms, anchors, or tracked conversion destinations.",
        effort: "small",
        impact: "leads",
      };
    default:
      return {
        ...common,
        title: `Fix ${issue.title.toLowerCase()}`,
        description: issue.description,
        effort: "medium",
        impact: issue.category === "health" ? "trust" : "traffic",
      };
  }
}

function dedupeRecommendations(
  recommendations: MaintenanceRecommendation[],
): MaintenanceRecommendation[] {
  const seen = new Set<string>();

  return recommendations.filter((recommendation) => {
    if (seen.has(recommendation.title)) {
      return false;
    }

    seen.add(recommendation.title);
    return true;
  });
}
