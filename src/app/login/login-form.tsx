"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, PlayCircle } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to log in.");
      return;
    }

    router.push(data.redirectPath ?? "/dashboard");
    router.refresh();
  }

  async function handleDemoLogin() {
    setError("");
    setIsDemoLoading(true);

    const response = await fetch("/api/auth/demo-login", {
      method: "POST",
    });

    const data = await response.json();
    setIsDemoLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to start demo.");
      return;
    }

    router.push(data.redirectPath ?? "/dashboard");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input
            name="email"
            required
            type="email"
            className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
            placeholder="alex@example.com"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Password</span>
          <input
            name="password"
            required
            type="password"
            className="mt-2 w-full rounded-md border border-slate-200 px-3 py-3 text-sm outline-none focus:border-moss focus:ring-2 focus:ring-emerald-100"
            placeholder="Your password"
          />
        </label>

        {error ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting || isDemoLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Log in
          {!isSubmitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        or
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={isSubmitting || isDemoLoading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isDemoLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <PlayCircle className="h-4 w-4 text-ember" />
        )}
        Demo login
      </button>
    </div>
  );
}
