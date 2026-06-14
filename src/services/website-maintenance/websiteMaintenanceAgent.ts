import { load } from "cheerio";
import { connectToDatabase } from "@/lib/mongodb";
import { Issue, Recommendation, ScanResult } from "@/models";
import { analyzeContentFreshness } from "./contentAnalyzer";
import { fetchWebsite } from "./fetchWebsite";
import { analyzeWebsiteHealth } from "./healthAnalyzer";
import { generateRecommendations } from "./recommendationAgent";
import { calculateScores } from "./scoring";
import { analyzeSeo } from "./seoAnalyzer";
import type {
  MaintenanceIssue,
  MaintenanceRecommendation,
  ScoreBreakdown,
  WebsiteFetchResult,
  WebsiteMaintenanceReport,
} from "./types";

const FALLBACK_MESSAGE = "Live scan unavailable, showing demo analysis.";

type RunWebsiteMaintenanceAgentInput = {
  userId: string;
  websiteId: string;
  websiteUrl: string;
};

type ReportDraft = {
  finalUrl: string;
  summary: string;
  scores: ScoreBreakdown;
  responseTimeMs: number;
  usedFallback: boolean;
  fallbackMessage?: string;
  fetchResult?: WebsiteFetchResult;
  issues: MaintenanceIssue[];
  recommendations: MaintenanceRecommendation[];
};

export async function runWebsiteMaintenanceAgent(
  input: RunWebsiteMaintenanceAgentInput,
): Promise<WebsiteMaintenanceReport> {
  await connectToDatabase();

  const fetchResult = await fetchWebsite(input.websiteUrl);
  const draft =
    fetchResult.html.trim().length > 0
      ? await analyzeLiveWebsite(input.websiteUrl, fetchResult)
      : buildFallbackDraft(input.websiteUrl, fetchResult);

  const scan = await ScanResult.create({
    websiteId: input.websiteId,
    status: "completed",
    score: draft.scores.overall,
    scores: draft.scores,
    summary: draft.summary,
    scannedAt: new Date(),
    finalUrl: draft.finalUrl,
    responseTimeMs: draft.responseTimeMs,
    usedFallback: draft.usedFallback,
    fallbackMessage: draft.fallbackMessage,
    rawFindings: {
      fetch: draft.fetchResult,
      issues: draft.issues,
      recommendations: draft.recommendations,
    },
  });

  const savedIssues =
    draft.issues.length > 0
      ? await Issue.insertMany(
          draft.issues.map((issue) => ({
            websiteId: input.websiteId,
            scanResultId: scan._id,
            category: issue.category,
            check: issue.check,
            severity: issue.severity,
            title: issue.title,
            description: issue.description,
            pageUrl: issue.pageUrl ?? draft.finalUrl,
            evidence: issue.evidence,
            status: "open",
          })),
        )
      : [];

  const issueByCheck = new Map(
    savedIssues.map((issue) => [issue.check, issue._id]),
  );

  if (draft.recommendations.length > 0) {
    await Recommendation.insertMany(
      draft.recommendations.map((recommendation) => ({
        websiteId: input.websiteId,
        issueId: recommendation.sourceIssueCheck
          ? issueByCheck.get(recommendation.sourceIssueCheck)
          : undefined,
        sourceCheck: recommendation.sourceIssueCheck,
        title: recommendation.title,
        description: recommendation.description,
        priority: recommendation.priority,
        effort: recommendation.effort,
        impact: recommendation.impact,
        status: "suggested",
      })),
    );
  }

  return {
    scanResultId: scan._id.toString(),
    websiteId: input.websiteId,
    url: input.websiteUrl,
    finalUrl: draft.finalUrl,
    status: "completed",
    summary: draft.summary,
    scores: draft.scores,
    responseTimeMs: draft.responseTimeMs,
    usedFallback: draft.usedFallback,
    fallbackMessage: draft.fallbackMessage,
    issues: draft.issues,
    recommendations: draft.recommendations,
  };
}

async function analyzeLiveWebsite(
  websiteUrl: string,
  fetchResult: WebsiteFetchResult,
): Promise<ReportDraft> {
  const finalUrl = fetchResult.finalUrl || websiteUrl;
  const $ = load(fetchResult.html);
  const issues = [
    ...analyzeSeo($, finalUrl),
    ...analyzeContentFreshness($, finalUrl),
    ...(await analyzeWebsiteHealth($, fetchResult)),
  ];
  const scores = calculateScores(issues, fetchResult.responseTimeMs);
  const recommendations = generateRecommendations(issues, scores);

  return {
    finalUrl,
    summary: buildSummary(scores, issues.length),
    scores,
    responseTimeMs: fetchResult.responseTimeMs,
    usedFallback: false,
    fetchResult,
    issues,
    recommendations,
  };
}

function buildFallbackDraft(
  websiteUrl: string,
  fetchResult: WebsiteFetchResult,
): ReportDraft {
  const issues: MaintenanceIssue[] = [
    {
      category: "seo",
      check: "missing-meta-description",
      severity: "medium",
      title: "Missing meta description",
      description:
        "Demo analysis found a missing meta description that should be replaced with a persuasive search snippet.",
      pageUrl: websiteUrl,
    },
    {
      category: "seo",
      check: "images-missing-alt",
      severity: "medium",
      title: "Images missing alt text",
      description:
        "Demo analysis found key images without descriptive alt text.",
      pageUrl: websiteUrl,
    },
    {
      category: "content",
      check: "outdated-seasonal-text",
      severity: "medium",
      title: "Seasonal offer text may be outdated",
      description:
        "Demo analysis found seasonal promotion language that should be checked for freshness.",
      pageUrl: websiteUrl,
      evidence: "Summer Offer",
    },
    {
      category: "content",
      check: "old-year-references",
      severity: "low",
      title: "Old year references found",
      description:
        "Demo analysis found older year references that may make the page feel stale.",
      pageUrl: websiteUrl,
    },
    {
      category: "health",
      check: "broken-looking-links",
      severity: "medium",
      title: "Broken-looking links found",
      description:
        "Demo analysis found placeholder links that should be replaced with working destinations.",
      pageUrl: websiteUrl,
    },
    {
      category: "health",
      check: "slow-response-timing",
      severity: "medium",
      title: "Slow response timing",
      description:
        "Demo analysis assumes the site may need response-time optimization.",
      pageUrl: websiteUrl,
    },
  ];
  const responseTimeMs =
    fetchResult.responseTimeMs && fetchResult.responseTimeMs > 0
      ? fetchResult.responseTimeMs
      : 4200;
  const scores = calculateScores(issues, responseTimeMs);

  return {
    finalUrl: websiteUrl,
    summary: FALLBACK_MESSAGE,
    scores,
    responseTimeMs,
    usedFallback: true,
    fallbackMessage: FALLBACK_MESSAGE,
    fetchResult,
    issues,
    recommendations: generateRecommendations(issues, scores),
  };
}

function buildSummary(scores: ScoreBreakdown, issueCount: number) {
  if (issueCount === 0) {
    return "No major website maintenance issues found in this scan.";
  }

  return `Found ${issueCount} maintenance issue${issueCount === 1 ? "" : "s"} with an overall score of ${scores.overall}/100.`;
}
