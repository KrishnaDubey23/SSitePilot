import type { CheerioAPI } from "cheerio";
import type { MaintenanceIssue } from "./types";

const WEAK_TEXT_WORD_LIMIT = 250;

export function analyzeSeo($: CheerioAPI, pageUrl: string): MaintenanceIssue[] {
  const issues: MaintenanceIssue[] = [];
  const title = $("title").first().text().trim();
  const metaDescription = $('meta[name="description"]').attr("content")?.trim();
  const h1Tags = $("h1");
  const missingAltCount = $("img")
    .toArray()
    .filter((image) => !($(image).attr("alt") ?? "").trim()).length;
  const pageText = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = pageText ? pageText.split(/\s+/).length : 0;
  const ogTitle = $('meta[property="og:title"]').attr("content")?.trim();
  const ogDescription = $('meta[property="og:description"]')
    .attr("content")
    ?.trim();

  if (!title) {
    issues.push({
      category: "seo",
      check: "missing-title",
      severity: "high",
      title: "Missing title tag",
      description:
        "The page does not have a title tag, which weakens search snippets and browser context.",
      pageUrl,
    });
  }

  if (!metaDescription) {
    issues.push({
      category: "seo",
      check: "missing-meta-description",
      severity: "medium",
      title: "Missing meta description",
      description:
        "The page is missing a meta description, so search engines may choose less persuasive snippet text.",
      pageUrl,
    });
  }

  if (h1Tags.length === 0) {
    issues.push({
      category: "seo",
      check: "missing-h1",
      severity: "high",
      title: "Missing H1 heading",
      description:
        "The page does not have a primary H1 heading to clarify the main topic.",
      pageUrl,
    });
  }

  if (h1Tags.length > 1) {
    issues.push({
      category: "seo",
      check: "multiple-h1",
      severity: "medium",
      title: "Multiple H1 headings",
      description: `Found ${h1Tags.length} H1 headings. Use one primary H1 and support it with lower-level headings.`,
      pageUrl,
      evidence: h1Tags
        .toArray()
        .slice(0, 3)
        .map((element) => $(element).text().trim())
        .filter(Boolean)
        .join(" | "),
    });
  }

  if (missingAltCount > 0) {
    issues.push({
      category: "seo",
      check: "images-missing-alt",
      severity: missingAltCount > 5 ? "high" : "medium",
      title: "Images missing alt text",
      description: `${missingAltCount} image${missingAltCount === 1 ? "" : "s"} missing alt text. Add descriptive alt text for accessibility and image search context.`,
      pageUrl,
    });
  }

  if (wordCount < WEAK_TEXT_WORD_LIMIT) {
    issues.push({
      category: "seo",
      check: "weak-page-text-length",
      severity: "medium",
      title: "Weak page text length",
      description: `The page has about ${wordCount} visible words. Add useful copy, proof, and service details so visitors and search engines understand the offer.`,
      pageUrl,
    });
  }

  if (!ogTitle || !ogDescription) {
    issues.push({
      category: "seo",
      check: "missing-open-graph",
      severity: "low",
      title: "Missing Open Graph title or description",
      description:
        "The page is missing Open Graph title and/or description tags, which can make shared links less compelling.",
      pageUrl,
    });
  }

  return issues;
}
