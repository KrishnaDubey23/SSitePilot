"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";

export function LeadForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        businessType: formData.get("businessType"),
        serviceRequired: formData.get("serviceRequired"),
        message: formData.get("message"),
      }),
    });
    const data = await response.json();

    setIsSubmitting(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to save lead.");
      return;
    }

    event.currentTarget.reset();
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-slate-200 bg-white p-5"
    >
      <div className="mb-5">
        <h2 className="text-lg font-bold text-ink">Add and analyze a lead</h2>
        <p className="mt-1 text-sm text-slate-500">
          The Lead Analysis Agent scores intent, urgency, fit, budget, business
          size, and timeline.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name" name="name" placeholder="Jordan Lee" required />
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="jordan@example.com"
          required
        />
        <Field label="Phone" name="phone" placeholder="+1 555 0100" />
        <Field
          label="Business type"
          name="businessType"
          placeholder="Local service business"
          required
        />
        <Field
          label="Service required"
          name="serviceRequired"
          placeholder="Website redesign and SEO"
          required
        />
        <label className="block md:col-span-2">
          <span className="text-sm font-medium text-slate-700">Message</span>
          <textarea
            name="message"
            rows={5}
            className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
            placeholder="We need a new site quickly and want pricing for SEO and conversion improvements."
          />
        </label>
      </div>

      {error ? (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-moss px-4 py-3 text-sm font-semibold text-white hover:bg-[#19684d] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        Analyze lead
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
        placeholder={placeholder}
      />
    </label>
  );
}
