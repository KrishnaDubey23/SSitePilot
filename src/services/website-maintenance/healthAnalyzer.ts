import type { CheerioAPI } from "cheerio";
import type { MaintenanceIssue, WebsiteFetchResult } from "./types";

const IMPORTANT_LINK_TEXT =
  /\b(contact|book|buy|shop|quote|pricing|demo|signup|sign up|get started|apply|learn more|schedule)\b/i;

export async function analyzeWebsiteHealth(
  $: CheerioAPI,
  fetchResult: WebsiteFetchResult,
): Promise<MaintenanceIssue[]> {
  const issues: MaintenanceIssue[] = [];
  const pageUrl = fetchResult.finalUrl || fetchResult.requestedUrl;
  const links = $("a")
    .toArray()
    .map((element) => ({
      href: ($(element).attr("href") ?? "").trim(),
      text: $(element).text().replace(/\s+/g, " ").trim(),
    }));

  if (fetchResult.status >= 400) {
    issues.push({
      category: "health",
      check: "http-status-error",
      severity: fetchResult.status >= 500 ? "critical" : "high",
      title: "Page returned an HTTP status error",
      description: `The scanned page returned HTTP ${fetchResult.status}. Fix the server response before relying on SEO or conversion analysis.`,
      pageUrl,
    });
  }

  if (fetchResult.responseTimeMs > 3000) {
    issues.push({
      category: "health",
      check: "slow-response-timing",
      severity: fetchResult.responseTimeMs > 6000 ? "high" : "medium",
      title: "Slow response timing",
      description: `The initial HTML response took ${fetchResult.responseTimeMs}ms. Slow responses can reduce conversion and search performance.`,
      pageUrl,
    });
  }

  const emptyHrefCount = links.filter((link) => !link.href).length;

  if (emptyHrefCount > 0) {
    issues.push({
      category: "health",
      check: "empty-hrefs",
      severity: "medium",
      title: "Empty href attributes found",
      description: `${emptyHrefCount} link${emptyHrefCount === 1 ? "" : "s"} have empty href attributes. Replace placeholders with real destinations or buttons.`,
      pageUrl,
    });
  }

  const brokenLookingLinks = links.filter((link) =>
    /^(javascript:void\(0\)|javascript:;|#\!?)$/i.test(link.href) ||
    /\b(undefined|null|todo|placeholder|broken|404)\b/i.test(link.href),
  );

  if (brokenLookingLinks.length > 0) {
    issues.push({
      category: "health",
      check: "broken-looking-links",
      severity: "medium",
      title: "Broken-looking links found",
      description: `${brokenLookingLinks.length} link${brokenLookingLinks.length === 1 ? "" : "s"} look like placeholders or broken destinations.`,
      pageUrl,
      evidence: brokenLookingLinks
        .slice(0, 3)
        .map((link) => link.href || link.text)
        .join(" | "),
    });
  }

  const hashOnlyImportantLinks = links.filter(
    (link) => /^#[\w-]*$/.test(link.href) && IMPORTANT_LINK_TEXT.test(link.text),
  );

  if (hashOnlyImportantLinks.length > 0) {
    issues.push({
      category: "health",
      check: "hash-only-important-links",
      severity: "medium",
      title: "Important links point only to page hashes",
      description:
        "Important CTA links should lead to working destinations, forms, or tracked sections instead of placeholder hash links.",
      pageUrl,
      evidence: hashOnlyImportantLinks
        .slice(0, 3)
        .map((link) => `${link.text || "CTA"} -> ${link.href}`)
        .join(" | "),
    });
  }

  const statusIssues = await findLinkStatusIssues(links, pageUrl);
  issues.push(...statusIssues);

  return issues;
}

async function findLinkStatusIssues(
  links: Array<{ href: string; text: string }>,
  pageUrl: string,
): Promise<MaintenanceIssue[]> {
  let baseUrl: URL;

  try {
    baseUrl = new URL(pageUrl);
  } catch {
    return [];
  }

  const urls = Array.from(
    new Set(
      links
        .map((link) => toHttpUrl(link.href, baseUrl))
        .filter((url): url is string => Boolean(url))
        .filter((url) => {
          try {
            return new URL(url).origin === baseUrl.origin;
          } catch {
            return false;
          }
        }),
    ),
  ).slice(0, 8);

  if (urls.length === 0) {
    return [];
  }

  const results = await Promise.all(urls.map((url) => probeStatus(url)));
  const errors = results.filter(
    (result) => result.status && result.status >= 400,
  );

  if (errors.length === 0) {
    return [];
  }

  return [
    {
      category: "health",
      check: "linked-page-http-errors",
      severity: errors.some((error) => (error.status ?? 0) >= 500)
        ? "high"
        : "medium",
      title: "Linked pages returned HTTP errors",
      description: `${errors.length} checked internal link${errors.length === 1 ? "" : "s"} returned HTTP error statuses.`,
      pageUrl,
      evidence: errors
        .slice(0, 3)
        .map((error) => `${error.url} (${error.status})`)
        .join(" | "),
    },
  ];
}

function toHttpUrl(href: string, baseUrl: URL) {
  if (!href || href.startsWith("#") || href.startsWith("mailto:")) {
    return null;
  }

  try {
    const url = new URL(href, baseUrl);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

async function probeStatus(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    let response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });

    if (response.status === 405 || response.status === 403) {
      response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
      });
    }

    return { url, status: response.status };
  } catch {
    return { url, status: null };
  } finally {
    clearTimeout(timeout);
  }
}
