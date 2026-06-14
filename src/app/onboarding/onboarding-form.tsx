"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

type OnboardingFormProps = {
  defaultEmail: string;
};

const categories = [
  "Professional services",
  "Ecommerce",
  "Local business",
  "SaaS",
  "Healthcare",
  "Real estate",
  "Education",
  "Other",
];

export function OnboardingForm({ defaultEmail }: OnboardingFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: formData.get("businessName"),
        websiteUrl: formData.get("websiteUrl"),
        businessCategory: formData.get("businessCategory"),
        reportEmail: formData.get("reportEmail"),
        githubRepositoryUrl: formData.get("githubRepositoryUrl"),
      }),
    });

    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to save onboarding details.");
      return;
    }

    router.push(data.redirectPath ?? "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="text-sm font-medium text-slate-700">
          Business name
        </span>
        <input
          name="businessName"
          required
          minLength={2}
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          placeholder="Example Growth Studio"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Website URL</span>
        <input
          name="websiteUrl"
          required
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          placeholder="https://example.com"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          Business category
        </span>
        <select
          name="businessCategory"
          required
          defaultValue=""
          className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
        >
          <option value="" disabled>
            Select a category
          </option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          Report email
        </span>
        <input
          name="reportEmail"
          required
          type="email"
          defaultValue={defaultEmail}
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          placeholder="reports@example.com"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          GitHub repository URL
        </span>
        <input
          name="githubRepositoryUrl"
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
          placeholder="https://github.com/acme/site"
        />
      </label>

      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">
          {error}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-moss px-4 py-3 text-sm font-semibold text-white hover:bg-[#19684d] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Save and open dashboard
          {!isSubmitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </div>
    </form>
  );
}
