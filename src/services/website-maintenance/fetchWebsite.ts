import type { WebsiteFetchResult } from "./types";

const DEFAULT_TIMEOUT_MS = 10000;

export async function fetchWebsite(
  websiteUrl: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<WebsiteFetchResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const response = await fetch(websiteUrl, {
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent":
          "AIWebsiteGrowthAgent/0.1 (+https://local.ai-website-growth-agent)",
      },
    });

    const html = await response.text();
    const responseTimeMs = Date.now() - startedAt;

    return {
      requestedUrl: websiteUrl,
      finalUrl: response.url || websiteUrl,
      html,
      status: response.status,
      ok: response.ok,
      responseTimeMs,
      headers: Object.fromEntries(response.headers.entries()),
    };
  } catch (error) {
    return {
      requestedUrl: websiteUrl,
      finalUrl: websiteUrl,
      html: "",
      status: 0,
      ok: false,
      responseTimeMs: Date.now() - startedAt,
      headers: {},
      error:
        error instanceof Error
          ? error.message
          : "Unable to fetch website HTML.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
