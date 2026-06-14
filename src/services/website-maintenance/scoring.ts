import type {
  MaintenanceIssue,
  MaintenanceIssueCategory,
  MaintenanceSeverity,
  ScoreBreakdown,
} from "./types";

const severityPenalty: Record<MaintenanceSeverity, number> = {
  low: 4,
  medium: 10,
  high: 18,
  critical: 30,
};

const scoreWeights: Record<MaintenanceIssueCategory, number> = {
  seo: 0.3,
  content: 0.25,
  health: 0.25,
};

export function calculateScores(
  issues: MaintenanceIssue[],
  responseTimeMs = 0,
): ScoreBreakdown {
  const categoryScores: Record<MaintenanceIssueCategory, number> = {
    seo: 100,
    content: 100,
    health: 100,
  };

  for (const issue of issues) {
    categoryScores[issue.category] -= severityPenalty[issue.severity];
  }

  const seo = clampScore(categoryScores.seo);
  const content = clampScore(categoryScores.content);
  const health = clampScore(categoryScores.health);
  const performance = calculatePerformanceScore(responseTimeMs, issues);
  const overall = Math.round(
    seo * scoreWeights.seo +
      content * scoreWeights.content +
      health * scoreWeights.health +
      performance * 0.2,
  );

  return {
    seo,
    content,
    health,
    performance,
    overall: clampScore(overall),
  };
}

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function calculatePerformanceScore(
  responseTimeMs: number,
  issues: MaintenanceIssue[],
) {
  let score = 100;

  if (responseTimeMs > 6000) {
    score = 30;
  } else if (responseTimeMs > 4000) {
    score = 45;
  } else if (responseTimeMs > 2500) {
    score = 62;
  } else if (responseTimeMs > 1500) {
    score = 78;
  } else if (responseTimeMs > 800) {
    score = 90;
  }

  const slowResponseIssue = issues.find(
    (issue) => issue.check === "slow-response-timing",
  );

  if (slowResponseIssue) {
    score -= slowResponseIssue.severity === "high" ? 18 : 10;
  }

  return clampScore(score);
}
