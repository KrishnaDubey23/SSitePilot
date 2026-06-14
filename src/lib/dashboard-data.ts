import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  EmailReport,
  Issue,
  Lead,
  Recommendation,
  ReportSetting,
  ScanResult,
  Website,
} from "@/models";

type PlainRecord = Record<string, any>;

export type DashboardIssue = {
  id: string;
  title: string;
  type: string;
  category: string;
  severity: string;
  affectedPageUrl: string;
  explanation: string;
  recommendedFix: string;
  businessImpact: string;
  suggestedCopyOrCode: string;
  status: string;
  evidence?: string;
  check: string;
  createdAt?: string;
};

export type DashboardRecommendation = {
  id: string;
  recommendedAction: string;
  title: string;
  description: string;
  whyItMatters: string;
  aiSuggestion: string;
  businessImpact: string;
  suggestedCopyOrCode: string;
  priority: string;
  effort: string;
  impact: string;
  sourceCheck?: string;
  status: string;
  developerStatus: string;
  relatedIssue?: {
    id: string;
    title: string;
    type: string;
    severity: string;
  };
};

export type DashboardLead = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  businessType?: string;
  serviceRequired?: string;
  message?: string;
  source?: string;
  status?: string;
  capturedAt?: string;
  analysis?: {
    buyingIntent?: number;
    urgency?: number;
    budgetMention?: string;
    businessSize?: string;
    serviceFit?: number;
    timeline?: string;
    leadScore?: number;
    category?: string;
    aiSummary?: string;
    reason?: string;
    suggestedNextAction?: string;
  };
};

export type DashboardData = {
  user: PlainRecord;
  website: PlainRecord;
  latestScan: PlainRecord | null;
  scores: {
    overall: number;
    seo: number;
    content: number;
    health: number;
    performance: number;
  };
  issues: DashboardIssue[];
  recommendations: DashboardRecommendation[];
  leads: DashboardLead[];
  openIssues: number;
  highSeverityIssues: number;
  sentReports: number;
  reportEmail: string;
  reportSettings: {
    recipientEmail: string;
    cadence: string;
    scanFrequency: string;
    enabled: boolean;
    dailyReportEnabled: boolean;
    weeklyReportEnabled: boolean;
    leadAlertsEnabled: boolean;
  };
};

export async function getDashboardData(): Promise<DashboardData> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  await connectToDatabase();

  const website = await Website.findOne({ userId: user._id })
    .sort({ createdAt: -1 })
    .lean();

  if (!website) {
    redirect("/onboarding");
  }

  const latestScan = await ScanResult.findOne({ websiteId: website._id })
    .sort({ createdAt: -1 })
    .lean();
  const issueQuery = latestScan
    ? { scanResultId: latestScan._id }
    : { websiteId: website._id };

  const [
    issues,
    recommendations,
    leads,
    reportSetting,
    sentReports,
  ] = await Promise.all([
    Issue.find(issueQuery).sort({ createdAt: -1 }).lean(),
    Recommendation.find({ websiteId: website._id })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean(),
    Lead.find({ websiteId: website._id })
      .sort({ capturedAt: -1, createdAt: -1 })
      .limit(8)
      .lean(),
    ReportSetting.findOne({ websiteId: website._id }).lean(),
    EmailReport.countDocuments({ websiteId: website._id, status: "sent" }),
  ]);

  const rawIssues = serialize(issues) as PlainRecord[];
  const rawRecommendations = serialize(recommendations) as PlainRecord[];
  const serializedRecommendations: DashboardRecommendation[] =
    rawRecommendations.map((recommendation) =>
      mapRecommendation(recommendation, rawIssues),
    );
  const serializedIssues: DashboardIssue[] = rawIssues
    .map((issue: PlainRecord) => mapIssue(issue, serializedRecommendations))
    .sort(sortIssues);
  const serializedLeads: DashboardLead[] = (serialize(leads) as PlainRecord[]).map(
    mapLead,
  );

  const serializedReportSetting = serialize(reportSetting);
  const reportEmail =
    serializedReportSetting?.recipientEmail ?? serialize(website).reportEmail;

  return {
    user: serialize(user),
    website: serialize(website),
    latestScan: latestScan ? serialize(latestScan) : null,
    scores: getScores(latestScan ? serialize(latestScan) : null),
    issues: serializedIssues,
    recommendations: serializedRecommendations,
    leads: serializedLeads,
    openIssues: serializedIssues.filter((issue) => issue.status === "open")
      .length,
    highSeverityIssues: serializedIssues.filter((issue) =>
      ["high", "critical"].includes(issue.severity),
    ).length,
    sentReports,
    reportEmail,
    reportSettings: {
      recipientEmail: reportEmail,
      cadence: serializedReportSetting?.cadence ?? "weekly",
      scanFrequency: serializedReportSetting?.scanFrequency ?? "weekly",
      enabled: serializedReportSetting?.enabled ?? true,
      dailyReportEnabled: serializedReportSetting?.dailyReportEnabled ?? true,
      weeklyReportEnabled: serializedReportSetting?.weeklyReportEnabled ?? true,
      leadAlertsEnabled: serializedReportSetting?.leadAlertsEnabled ?? true,
    },
  };
}

function mapIssue(
  issue: PlainRecord,
  recommendations: DashboardRecommendation[],
): DashboardIssue {
  const matchingRecommendation = recommendations.find(
    (recommendation) => recommendation.sourceCheck === issue.check,
  );

  return {
    id: issue._id,
    title: issue.title,
    type: titleCase(issue.category),
    category: issue.category,
    severity: issue.severity,
    affectedPageUrl: issue.pageUrl ?? "Site-wide",
    explanation: issue.description,
    recommendedFix:
      matchingRecommendation?.description ?? getRecommendedFix(issue.check),
    businessImpact: getBusinessImpact(issue.category, issue.severity),
    suggestedCopyOrCode: getSuggestedCopyOrCode(issue.check),
    status: normalizeIssueStatus(issue.status),
    evidence: issue.evidence,
    check: issue.check,
    createdAt: issue.createdAt,
  };
}

function mapRecommendation(
  recommendation: PlainRecord,
  issues: PlainRecord[],
): DashboardRecommendation {
  const relatedIssue = issues.find(
    (issue) =>
      issue._id === recommendation.issueId ||
      issue.check === recommendation.sourceCheck,
  );
  const sourceCheck = recommendation.sourceCheck ?? relatedIssue?.check;
  const issueCategory = relatedIssue?.category ?? "conversion";
  const issueSeverity = relatedIssue?.severity ?? "medium";
  const businessImpact =
    recommendation.businessImpact ??
    getBusinessImpact(issueCategory, issueSeverity);
  const suggestedCopyOrCode =
    recommendation.suggestedCopyOrCode ??
    getSuggestedCopyOrCode(sourceCheck ?? "");

  return {
    id: recommendation._id,
    recommendedAction: recommendation.title,
    title: recommendation.title,
    description: recommendation.description,
    whyItMatters:
      recommendation.whyItMatters ??
      getWhyItMatters(recommendation.impact, issueCategory),
    aiSuggestion: recommendation.aiSuggestion ?? recommendation.description,
    businessImpact,
    suggestedCopyOrCode,
    priority: recommendation.priority,
    effort: recommendation.effort,
    impact: recommendation.impact,
    sourceCheck,
    status: recommendation.status ?? "suggested",
    developerStatus: recommendation.developerStatus ?? "not_sent",
    relatedIssue: relatedIssue
      ? {
          id: relatedIssue._id,
          title: relatedIssue.title,
          type: titleCase(relatedIssue.category),
          severity: relatedIssue.severity,
        }
      : undefined,
  };
}

function mapLead(lead: PlainRecord): DashboardLead {
  return {
    id: lead._id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    businessType: lead.businessType,
    serviceRequired: lead.serviceRequired,
    message: lead.message,
    source: lead.source,
    status: lead.status,
    capturedAt: lead.capturedAt,
    analysis: lead.analysis,
  };
}

function getScores(scan: PlainRecord | null) {
  const scores = scan?.scores ?? {};
  const performance =
    typeof scores.performance === "number"
      ? scores.performance
      : getPerformanceScore(scan?.responseTimeMs ?? 0);

  return {
    overall: numberOrFallback(scores.overall, scan?.score ?? 0),
    seo: numberOrFallback(scores.seo, 0),
    content: numberOrFallback(scores.content, 0),
    health: numberOrFallback(scores.health, 0),
    performance,
  };
}

function getPerformanceScore(responseTimeMs: number) {
  if (!responseTimeMs) {
    return 0;
  }

  if (responseTimeMs > 6000) {
    return 30;
  }

  if (responseTimeMs > 4000) {
    return 45;
  }

  if (responseTimeMs > 2500) {
    return 62;
  }

  if (responseTimeMs > 1500) {
    return 78;
  }

  if (responseTimeMs > 800) {
    return 90;
  }

  return 100;
}

function numberOrFallback(value: unknown, fallback: number) {
  return typeof value === "number" ? value : fallback;
}

function normalizeIssueStatus(status: string) {
  if (status === "resolved") {
    return "fixed";
  }

  if (status === "in_progress") {
    return "open";
  }

  return status || "open";
}

function getRecommendedFix(check: string) {
  const fixes: Record<string, string> = {
    "missing-title":
      "Add a concise, keyword-aware title tag that names the service, audience, and brand.",
    "missing-meta-description":
      "Write a clear meta description that explains the offer and encourages qualified clicks.",
    "missing-h1":
      "Add one primary H1 that states what the business does and who it helps.",
    "multiple-h1":
      "Keep one H1 and convert secondary top-level headings into H2 sections.",
    "images-missing-alt":
      "Add descriptive alt text to meaningful images and keep decorative images intentionally empty.",
    "weak-page-text-length":
      "Expand the page with service details, outcomes, proof points, FAQs, and clear CTAs.",
    "missing-open-graph":
      "Add og:title and og:description tags so shared links render with strong preview copy.",
    "expired-offers":
      "Remove expired offer copy or replace it with a current evergreen promotion.",
    "old-year-references":
      "Review older year mentions and update stale proof, footer copy, events, or offer text.",
    "old-dates":
      "Refresh dated content or clarify that it is historical context.",
    "old-events":
      "Archive old event blocks and replace them with the next active event or a lead capture CTA.",
    "blog-not-updated":
      "Publish or surface fresher content so visitors see signs of an active business.",
    "outdated-seasonal-text":
      "Replace seasonal copy with a current campaign or evergreen offer.",
    "empty-hrefs":
      "Replace empty href attributes with working destinations or convert them into buttons.",
    "broken-looking-links":
      "Replace placeholder, undefined, or JavaScript-only links with working URLs.",
    "hash-only-important-links":
      "Point important CTAs to working sections, forms, or conversion pages.",
    "http-status-error":
      "Fix the server response, redirect, or page availability issue before running deeper optimization.",
    "linked-page-http-errors":
      "Repair or redirect internal links that return error statuses.",
    "slow-response-timing":
      "Review hosting, caching, heavy server work, and page rendering paths that delay the first response.",
  };

  return fixes[check] ?? "Review the affected page and apply the recommended maintenance change.";
}

function getBusinessImpact(category: string, severity: string) {
  if (severity === "critical" || severity === "high") {
    return "High impact: this can directly reduce search visibility, trust, or lead conversion.";
  }

  if (category === "seo") {
    return "Search impact: this can weaken rankings, snippets, and qualified organic traffic.";
  }

  if (category === "content") {
    return "Trust impact: stale content can make visitors question whether the business is active.";
  }

  if (category === "health") {
    return "Conversion impact: broken paths and slow responses can interrupt lead flow.";
  }

  return "Operational impact: fixing this improves the website experience and growth readiness.";
}

function getSuggestedCopyOrCode(check: string) {
  const suggestions: Record<string, string> = {
    "missing-title":
      "<title>Primary Service for Target Audience | Brand Name</title>",
    "missing-meta-description":
      '<meta name="description" content="Get practical, measurable help with your website growth. Book a consultation today.">',
    "missing-h1": "<h1>Website Growth Services for Ambitious Businesses</h1>",
    "multiple-h1": "<h2>Proof, process, and outcomes</h2>",
    "images-missing-alt": '<img src="/team.jpg" alt="Team planning website growth improvements">',
    "weak-page-text-length":
      "Add sections for outcomes, services, testimonials, FAQs, and a clear contact CTA.",
    "missing-open-graph":
      '<meta property="og:title" content="Brand Name"><meta property="og:description" content="Clear offer summary">',
    "expired-offers": "Replace with: Current Growth Audit Offer",
    "old-year-references": "Update date references to the current year where the content is still active.",
    "old-dates": "Replace old date blocks with an updated timestamp or evergreen wording.",
    "old-events": "Move past events to an archive and promote the next active event.",
    "blog-not-updated": "Add a recent article, case study, or update summary.",
    "outdated-seasonal-text": "Replace \"Summer Offer\" with a current campaign or evergreen CTA.",
    "empty-hrefs": '<a href="/contact">Book a consultation</a>',
    "broken-looking-links": '<a href="/pricing">View pricing</a>',
    "hash-only-important-links": '<a href="/contact">Get started</a>',
    "http-status-error": "Return HTTP 200 for live pages or add a 301 redirect to the correct URL.",
    "linked-page-http-errors": "Redirect broken URLs to the closest relevant live page.",
    "slow-response-timing": "Enable caching, reduce blocking middleware, and profile server response time.",
  };

  return suggestions[check] ?? "Use concise, benefit-led copy and a working destination for the affected element.";
}

function getWhyItMatters(impact: string, category: string) {
  if (impact === "traffic" || category === "seo") {
    return "This improves how search engines understand the page and how compelling the listing looks to qualified searchers.";
  }

  if (impact === "leads" || impact === "conversion") {
    return "This removes friction from the visitor journey and gives prospects a clearer reason to take action.";
  }

  if (impact === "speed") {
    return "Faster response times reduce drop-off and help visitors reach key conversion paths sooner.";
  }

  if (category === "content") {
    return "Fresh content signals that the business is active, attentive, and trustworthy.";
  }

  return "This strengthens trust and keeps the website aligned with growth goals.";
}

function sortIssues(a: DashboardIssue, b: DashboardIssue) {
  const severityRank: Record<string, number> = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
  };

  return (severityRank[b.severity] ?? 0) - (severityRank[a.severity] ?? 0);
}

function titleCase(value: string) {
  return value
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function serialize<T>(value: T): any {
  return JSON.parse(JSON.stringify(value));
}
