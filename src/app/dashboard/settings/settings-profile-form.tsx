"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

type SettingsProfileFormProps = {
  website: {
    businessName: string;
    url: string;
    category: string;
    githubRepositoryUrl?: string;
  };
  reportEmail: string;
  scanFrequency: string;
};

export function SettingsProfileForm({
  website,
  reportEmail,
  scanFrequency,
}: SettingsProfileFormProps) {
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

    const response = await fetch("/api/settings/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: formData.get("businessName"),
        websiteUrl: formData.get("websiteUrl"),
        category: formData.get("category"),
        reportEmail: formData.get("reportEmail"),
        scanFrequency: formData.get("scanFrequency"),
        githubRepositoryUrl: formData.get("githubRepositoryUrl"),
      }),
    });
    const data = await response.json();

    setIsSaving(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to update settings.");
      return;
    }

    setMessage("Settings saved.");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-slate-200 bg-white p-6"
    >
      <div className="mb-5">
        <h2 className="text-lg font-bold text-ink">Business profile</h2>
        <p className="mt-1 text-sm text-slate-500">
          Keep the website profile and reporting defaults current.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Business profile"
          name="businessName"
          defaultValue={website.businessName}
          required
        />
        <Field
          label="Website URL"
          name="websiteUrl"
          defaultValue={website.url}
          required
        />
        <Field
          label="Business category"
          name="category"
          defaultValue={website.category}
          required
        />
        <Field
          label="Report email"
          name="reportEmail"
          type="email"
          defaultValue={reportEmail}
          required
        />
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Scan frequency
          </span>
          <select
            name="scanFrequency"
            defaultValue={scanFrequency}
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          >
            <option value="manual">Manual</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>
        <Field
          label="GitHub repository URL"
          name="githubRepositoryUrl"
          defaultValue={website.githubRepositoryUrl ?? ""}
          placeholder="https://github.com/acme/site"
        />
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

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
      />
    </label>
  );
}
