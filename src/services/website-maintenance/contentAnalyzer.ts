import type { CheerioAPI } from "cheerio";
import type { MaintenanceIssue } from "./types";

const MONTH_PATTERN =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";

export function analyzeContentFreshness(
  $: CheerioAPI,
  pageUrl: string,
  now = new Date(),
): MaintenanceIssue[] {
  const issues: MaintenanceIssue[] = [];
  const currentYear = now.getFullYear();
  const text = $("body").text().replace(/\s+/g, " ").trim();
  const lowerText = text.toLowerCase();

  if (!text) {
    return issues;
  }

  const expiredOfferMatch = lowerText.match(
    /\b(expired|offer ended|deal ended|sale ended|promotion ended|valid until|expires?|ends on)\b.{0,80}\b(20\d{2})?\b/i,
  );

  if (expiredOfferMatch) {
    const year = expiredOfferMatch[2] ? Number(expiredOfferMatch[2]) : null;

    if (!year || year < currentYear) {
      issues.push({
        category: "content",
        check: "expired-offers",
        severity: "high",
        title: "Expired offer language found",
        description:
          "The page includes offer or expiry language that may look stale to visitors.",
        pageUrl,
        evidence: expiredOfferMatch[0].trim(),
      });
    }
  }

  const oldYears = Array.from(new Set(text.match(/\b20\d{2}\b/g) ?? []))
    .map(Number)
    .filter((year) => year < currentYear)
    .sort((a, b) => b - a);

  if (oldYears.length > 0) {
    issues.push({
      category: "content",
      check: "old-year-references",
      severity: oldYears[0] < currentYear - 2 ? "medium" : "low",
      title: "Old year references found",
      description: `The page references ${oldYears.slice(0, 4).join(", ")}. Review stale dates, offers, testimonials, and footer copy.`,
      pageUrl,
    });
  }

  const oldMonthDateMatch = text.match(
    new RegExp(`\\b${MONTH_PATTERN}\\s+\\d{1,2},?\\s+(20\\d{2})\\b`, "i"),
  );

  if (oldMonthDateMatch && Number(oldMonthDateMatch[2]) < currentYear) {
    issues.push({
      category: "content",
      check: "old-dates",
      severity: "medium",
      title: "Old dates visible on page",
      description:
        "The page includes past dates that may make the business look inactive unless they are historical context.",
      pageUrl,
      evidence: oldMonthDateMatch[0],
    });
  }

  const oldEventMatch = text.match(
    /\b(event|webinar|workshop|conference|seminar|open house|launch)\b.{0,100}\b(20\d{2})\b/i,
  );

  if (oldEventMatch && Number(oldEventMatch[2]) < currentYear) {
    issues.push({
      category: "content",
      check: "old-events",
      severity: "medium",
      title: "Old event content found",
      description:
        "Past event language is still visible. Archive it or replace it with the next active event.",
      pageUrl,
      evidence: oldEventMatch[0].trim(),
    });
  }

  const staleUpdateMatch = text.match(
    /\b(last updated|published|posted on|updated on)\b.{0,60}\b(20\d{2})\b/i,
  );

  if (staleUpdateMatch && Number(staleUpdateMatch[2]) < currentYear) {
    issues.push({
      category: "content",
      check: "blog-not-updated",
      severity: "medium",
      title: "Blog or content update looks stale",
      description:
        "The page shows older published or updated dates. Add recent updates or remove stale date labels.",
      pageUrl,
      evidence: staleUpdateMatch[0].trim(),
    });
  }

  const seasonalMatch = text.match(
    /\b(summer|spring|winter|fall|autumn)\s+(offer|sale|special|promo|promotion|deal)\b/i,
  );

  if (seasonalMatch) {
    issues.push({
      category: "content",
      check: "outdated-seasonal-text",
      severity: "medium",
      title: "Seasonal offer text may be outdated",
      description:
        "Seasonal promotion language can age quickly. Confirm the offer is current or replace it with evergreen copy.",
      pageUrl,
      evidence: seasonalMatch[0],
    });
  }

  return issues;
}
