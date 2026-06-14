"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type IssueStatusSelectProps = {
  issueId: string;
  initialStatus: string;
};

const statuses = ["open", "fixed", "ignored"];

export function IssueStatusSelect({
  issueId,
  initialStatus,
}: IssueStatusSelectProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(nextStatus: string) {
    setStatus(nextStatus);
    setError("");
    setIsSaving(true);

    const response = await fetch(`/api/issues/${issueId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    setIsSaving(false);

    if (!response.ok) {
      const data = await response.json();
      setStatus(status);
      setError(data.error ?? "Unable to update status.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="no-print flex min-w-36 flex-col gap-2">
      <select
        value={status}
        disabled={isSaving}
        onChange={(event) => updateStatus(event.target.value)}
        className={`rounded-md border px-3 py-2 text-sm font-semibold capitalize outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100 disabled:opacity-70 ${getStatusClass(status)}`}
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}

function getStatusClass(status: string) {
  if (status === "fixed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }

  if (status === "ignored") {
    return "border-slate-200 bg-slate-50 text-slate-700";
  }

  return "border-blue-200 bg-blue-50 text-blue-800";
}
