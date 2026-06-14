"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Radar } from "lucide-react";

export function ScanButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);

  async function runScan() {
    setError("");
    setIsScanning(true);

    const response = await fetch("/api/scan", {
      method: "POST",
    });
    const data = await response.json();

    setIsScanning(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to run scan.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <button
        type="button"
        onClick={runScan}
        disabled={isScanning}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-moss px-4 py-2 text-sm font-semibold text-white hover:bg-[#19684d] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isScanning ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Radar className="h-4 w-4" />
        )}
        Run maintenance scan
      </button>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
