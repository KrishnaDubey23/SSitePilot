"use client";

import { useState } from "react";
import { CheckCircle2, Clipboard, Code2, GitPullRequest } from "lucide-react";

type GitHubFixActionsProps = {
  suggestedChange: string;
};

export function GitHubFixActions({ suggestedChange }: GitHubFixActionsProps) {
  const [mode, setMode] = useState<"idle" | "code" | "pr" | "approved" | "copied">(
    "idle",
  );

  async function copySuggestedChange() {
    try {
      await navigator.clipboard.writeText(suggestedChange);
      setMode("copied");
    } catch {
      setMode("code");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("code")}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
        >
          <Code2 className="h-4 w-4" />
          Preview Code Change
        </button>
        <button
          type="button"
          onClick={() => setMode("pr")}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
        >
          <GitPullRequest className="h-4 w-4" />
          Create PR Preview
        </button>
        <button
          type="button"
          onClick={() => setMode("approved")}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
        >
          <CheckCircle2 className="h-4 w-4" />
          Mark Approved
        </button>
        <button
          type="button"
          onClick={copySuggestedChange}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
        >
          <Clipboard className="h-4 w-4" />
          Copy Suggested Change
        </button>
      </div>

      {mode !== "idle" ? (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
          {mode === "code" ? "Code change preview opened below." : null}
          {mode === "pr" ? "PR preview created. No repository changes were made." : null}
          {mode === "approved" ? "Preview marked approved for future developer handoff." : null}
          {mode === "copied" ? "Suggested change copied." : null}
        </div>
      ) : null}
    </div>
  );
}
