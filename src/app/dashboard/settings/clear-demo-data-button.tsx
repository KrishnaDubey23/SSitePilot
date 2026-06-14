"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";

export function ClearDemoDataButton() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isClearing, setIsClearing] = useState(false);

  async function clearData() {
    setMessage("");
    setError("");
    setIsClearing(true);

    const response = await fetch("/api/demo-data", {
      method: "DELETE",
    });
    const data = await response.json();

    setIsClearing(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to clear demo data.");
      return;
    }

    setMessage(`Cleared ${data.deleted ?? 0} demo records.`);
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={clearData}
        disabled={isClearing}
        className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isClearing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        Clear demo data
      </button>
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      {message ? <p className="mt-3 text-sm text-moss">{message}</p> : null}
    </div>
  );
}
