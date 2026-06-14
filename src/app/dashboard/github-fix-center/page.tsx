import { Code2, FileCode2, GitBranch, Github, GitPullRequest } from "lucide-react";
import { getDashboardData } from "@/lib/dashboard-data";
import { GitHubFixActions } from "./github-fix-actions";

export default async function GitHubFixCenterPage() {
  const data = await getDashboardData();
  const issue =
    data.issues.find((item) => item.check === "missing-meta-description") ??
    data.issues[0] ??
    getFallbackIssue(data.website.url);
  const likelyFile = getLikelyFile(issue.check);
  const branchName = getBranchName(issue.title);
  const prTitle = `Fix ${issue.title.toLowerCase()}`;
  const suggestedDiff = getSuggestedDiff(issue.check, issue.suggestedCopyOrCode);
  const prDescription = [
    `## Summary`,
    `Fixes: ${issue.title}`,
    ``,
    `## Why`,
    issue.businessImpact,
    ``,
    `## Proposed change`,
    issue.recommendedFix,
  ].join("\n");

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-moss">GitHub Fix Center</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">
          Safe pull-request preview workflow
        </h1>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
          With only a website URL, the app can scan and generate reports. To
          apply real changes, connect a GitHub repository, WordPress plugin,
          Shopify app, or CMS integration. In this MVP, we show a safe
          pull-request preview workflow.
        </p>
      </header>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-5">
          <Github className="h-6 w-6 text-ember" />
          <p className="mt-4 text-sm text-slate-500">Repository URL</p>
          <p className="mt-2 break-words text-lg font-bold text-ink">
            {data.website.githubRepositoryUrl || "No repository connected"}
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            This screen does not push code. It previews the kind of branch, diff,
            and PR text a future integration could create.
          </p>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-5">
          <GitPullRequest className="h-6 w-6 text-ember" />
          <p className="mt-4 text-sm text-slate-500">Preview status</p>
          <p className="mt-2 text-lg font-bold text-ink">
            Ready for review
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Suggested changes can be copied or marked approved without affecting
            a live repository.
          </p>
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <PreviewField label="Detected issue" value={issue.title} icon={Code2} />
          <PreviewField label="Likely file" value={likelyFile} icon={FileCode2} />
          <PreviewField label="Branch name" value={branchName} icon={GitBranch} />
          <PreviewField label="PR title" value={prTitle} icon={GitPullRequest} />
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            PR description
          </p>
          <pre className="mt-2 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            {prDescription}
          </pre>
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Suggested code/content diff
          </p>
          <pre className="mt-2 overflow-x-auto rounded-md bg-ink p-4 text-sm leading-6 text-slate-100">
            {suggestedDiff}
          </pre>
        </div>

        <div className="mt-6">
          <GitHubFixActions suggestedChange={suggestedDiff} />
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-ink">Example preview</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <ExampleLine label="Issue" value="Missing homepage meta description" />
          <ExampleLine label="Likely file" value="app/layout.tsx" />
          <ExampleLine label="Branch" value="ai/fix-meta-description" />
          <ExampleLine
            label="PR title"
            value="Fix missing homepage meta description"
          />
        </div>
      </section>
    </div>
  );
}

function PreviewField({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Code2;
}) {
  return (
    <div className="rounded-md bg-slate-50 p-4">
      <Icon className="h-5 w-5 text-ember" />
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-bold text-ink">{value}</p>
    </div>
  );
}

function ExampleLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}

function getFallbackIssue(websiteUrl: string) {
  return {
    title: "Missing homepage meta description",
    check: "missing-meta-description",
    suggestedCopyOrCode:
      '<meta name="description" content="Improve your website growth with practical SEO, content, and lead conversion recommendations.">',
    businessImpact:
      "Search impact: this can weaken snippets and reduce qualified organic traffic.",
    recommendedFix:
      "Add a persuasive homepage meta description that explains the offer and encourages qualified clicks.",
    affectedPageUrl: websiteUrl,
  };
}

function getLikelyFile(check: string) {
  if (check.includes("meta") || check.includes("open-graph") || check.includes("title")) {
    return "app/layout.tsx";
  }

  if (check.includes("h1") || check.includes("text") || check.includes("offer")) {
    return "app/page.tsx";
  }

  if (check.includes("link") || check.includes("href")) {
    return "components/navigation.tsx";
  }

  return "app/page.tsx";
}

function getBranchName(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  return `ai/fix-${slug || "website-issue"}`;
}

function getSuggestedDiff(check: string, suggestion: string) {
  if (check.includes("meta")) {
    return `diff --git a/app/layout.tsx b/app/layout.tsx\n+export const metadata = {\n+  description: ${JSON.stringify(stripHtml(suggestion))},\n+};`;
  }

  if (check.includes("title")) {
    return `diff --git a/app/layout.tsx b/app/layout.tsx\n+export const metadata = {\n+  title: ${JSON.stringify(stripHtml(suggestion))},\n+};`;
  }

  return `diff --git a/app/page.tsx b/app/page.tsx\n-  {/* Existing content */}\n+  ${suggestion}`;
}

function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}
