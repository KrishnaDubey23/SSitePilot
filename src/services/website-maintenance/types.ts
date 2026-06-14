export type MaintenanceIssueCategory = "seo" | "content" | "health";
export type MaintenanceSeverity = "low" | "medium" | "high" | "critical";
export type MaintenancePriority = "low" | "medium" | "high";
export type MaintenanceEffort = "small" | "medium" | "large";
export type RecommendationImpact =
  | "traffic"
  | "leads"
  | "trust"
  | "speed"
  | "conversion";

export type WebsiteFetchResult = {
  requestedUrl: string;
  finalUrl: string;
  html: string;
  status: number;
  ok: boolean;
  responseTimeMs: number;
  headers: Record<string, string>;
  error?: string;
};

export type MaintenanceIssue = {
  category: MaintenanceIssueCategory;
  check: string;
  severity: MaintenanceSeverity;
  title: string;
  description: string;
  pageUrl?: string;
  evidence?: string;
};

export type ScoreBreakdown = {
  seo: number;
  content: number;
  health: number;
  performance: number;
  overall: number;
};

export type MaintenanceRecommendation = {
  title: string;
  description: string;
  priority: MaintenancePriority;
  effort: MaintenanceEffort;
  impact: RecommendationImpact;
  sourceIssueCheck?: string;
};

export type WebsiteMaintenanceReport = {
  scanResultId: string;
  websiteId: string;
  url: string;
  finalUrl: string;
  status: "completed";
  summary: string;
  scores: ScoreBreakdown;
  responseTimeMs: number;
  usedFallback: boolean;
  fallbackMessage?: string;
  issues: MaintenanceIssue[];
  recommendations: MaintenanceRecommendation[];
};
