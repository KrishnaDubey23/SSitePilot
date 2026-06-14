"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

type ReportSettingsFormProps = {
  settings: {
    recipientEmail: string;
    scanFrequency: string;
    dailyReportEnabled: boolean;
    weeklyReportEnabled: boolean;
    leadAlertsEnabled: boolean;
  };
};

export function ReportSettingsForm({ settings }: ReportSettingsFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSaving(true);

    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/report-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dailyReportEnabled: formData.get("dailyReportEnabled") === "on",
        weeklyReportEnabled: formData.get("weeklyReportEnabled") === "on",
        leadAlertsEnabled: formData.get("leadAlertsEnabled") === "on",
        recipientEmail: formData.get("recipientEmail"),
        scanFrequency: formData.get("scanFrequency"),
      }),
    });
    const data = await response.json();

    setIsSaving(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to save report settings.");
      return;
    }

    setMessage("Report settings saved.");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-slate-200 bg-white p-5"
    >
      <div className="mb-5">
        <h2 className="text-lg font-bold text-ink">Report settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose which email-style reports the app should prepare.
        </p>
      </div>

      <div className="grid gap-4">
        <Toggle
          name="dailyReportEnabled"
          label="Daily report"
          description="Daily Website Health Report on/off"
          defaultChecked={settings.dailyReportEnabled}
        />
        <Toggle
          name="weeklyReportEnabled"
          label="Weekly report"
          description="Weekly SEO Summary on/off"
          defaultChecked={settings.weeklyReportEnabled}
        />
        <Toggle
          name="leadAlertsEnabled"
          label="Lead alerts"
          description="High-Value Lead Alert on/off"
          defaultChecked={settings.leadAlertsEnabled}
        />

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Recipient email
          </span>
          <input
            name="recipientEmail"
            type="email"
            required
            defaultValue={settings.recipientEmail}
            className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Scan frequency
          </span>
          <select
            name="scanFrequency"
            defaultValue={settings.scanFrequency}
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          >
            <option value="manual">Manual</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>
      </div>

      {error ? (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-moss">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSaving}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save settings
      </button>
    </form>
  );
}

function Toggle({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string;
  label: string;
  description: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4">
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        <span className="mt-1 block text-sm text-slate-500">{description}</span>
      </span>
      <input
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="h-5 w-5 accent-[#1f7a5b]"
      />
    </label>
  );
}
