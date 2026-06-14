import Link from "next/link";
import { Bot } from "lucide-react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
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
          <h1 className="text-2xl font-bold text-ink">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Log in to continue to your website growth dashboard.
          </p>
        </div>
        <LoginForm />
        <p className="mt-6 text-sm text-slate-600">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-moss">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
