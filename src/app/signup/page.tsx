import Link from "next/link";
import { Bot } from "lucide-react";
import { SignupForm } from "./signup-form";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fb] px-5 py-10">
      <section className="w-full max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-soft">
        <Link href="/" className="mb-8 flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-white">
            <Bot className="h-5 w-5" />
          </span>
          <span>AI Website Growth Agent</span>
        </Link>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-ink">Create your account</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Start with a user account, then add your business website in
            onboarding.
          </p>
        </div>
        <SignupForm />
        <p className="mt-6 text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-moss">
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}
