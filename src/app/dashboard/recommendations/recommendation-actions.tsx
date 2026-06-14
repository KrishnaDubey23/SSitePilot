"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Code2, Loader2, Send, ThumbsUp, X } from "lucide-react";

type RecommendationActionsProps = {
  recommendationId: string;
  initialSuggestedCopyOrCode: string;
  status: string;
  developerStatus: string;
};

export function RecommendationActions({
  recommendationId,
  initialSuggestedCopyOrCode,
  status,
  developerStatus,
}: RecommendationActionsProps) {
  const router = useRouter();
  const [copy, setCopy] = useState(initialSuggestedCopyOrCode);
  const [message, setMessage] = useState("");
  const [pendingAction, setPendingAction] = useState("");

  async function generateCopy() {
    setMessage("");
    setPendingAction("generate");

    const response = await fetch(
      `/api/recommendations/${recommendationId}/generate-copy`,
      { method: "POST" },
    );
    const data = await response.json();

    setPendingAction("");

    if (!response.ok) {
      setMessage(data.error ?? "Unable to generate copy.");
      return;
    }

    setCopy(data.suggestedCopyOrCode);
    setMessage(data.usedOpenAI ? "Generated with OpenAI." : "Generated with templates.");
    router.refresh();
  }

  async function runAction(action: "mark_fixed" | "ignore" | "send_to_developer") {
    setMessage("");
    setPendingAction(action);

    const response = await fetch(`/api/recommendations/${recommendationId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await response.json();

    setPendingAction("");

    if (!response.ok) {
      setMessage(data.error ?? "Unable to update recommendation.");
      return;
    }

    setMessage(getActionMessage(action));
    router.refresh();
  }

  return (
    <div className="mt-5 space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          Suggested copy/code
        </p>
        <p className="mt-2 rounded-md bg-slate-50 p-3 font-mono text-sm leading-6 text-slate-700">
          {copy}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <ActionButton
          label="Generate Copy"
          icon={Code2}
          active={pendingAction === "generate"}
          onClick={generateCopy}
        />
        <ActionButton
          label={status === "done" ? "Fixed" : "Mark as Fixed"}
          icon={ThumbsUp}
          active={pendingAction === "mark_fixed"}
          disabled={status === "done"}
          onClick={() => runAction("mark_fixed")}
        />
        <ActionButton
          label={status === "dismissed" ? "Ignored" : "Ignore"}
          icon={X}
          active={pendingAction === "ignore"}
          disabled={status === "dismissed"}
          onClick={() => runAction("ignore")}
        />
        <ActionButton
          label={
            developerStatus === "sent_to_developer"
              ? "Sent to Developer"
              : "Send to Developer"
          }
          icon={Send}
          active={pendingAction === "send_to_developer"}
          disabled={developerStatus === "sent_to_developer"}
          onClick={() => runAction("send_to_developer")}
        />
      </div>

      {message ? <p className="text-sm font-medium text-slate-600">{message}</p> : null}
    </div>
  );
}

function ActionButton({
  label,
  icon: Icon,
  active,
  disabled,
  onClick,
}: {
  label: string;
  icon: typeof Code2;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={active || disabled}
      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {active ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {label}
    </button>
  );
}

function getActionMessage(action: string) {
  if (action === "mark_fixed") {
    return "Marked as fixed.";
  }

  if (action === "ignore") {
    return "Recommendation ignored.";
  }

  return "Sent to developer queue.";
}
