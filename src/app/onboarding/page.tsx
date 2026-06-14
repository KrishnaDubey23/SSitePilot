import Link from "next/link";
import { redirect } from "next/navigation";
import { Bot } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] px-5 py-10">
      <section className="mx-auto w-full max-w-2xl rounded-md border border-slate-200 bg-white p-6 shadow-soft">
        <Link href="/" className="mb-8 flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-white">
            <Bot className="h-5 w-5" />
          </span>
          <span>AI Website Growth Agent</span>
        </Link>
        <div className="mb-6">
          <p className="text-sm font-semibold text-moss">Onboarding</p>
          <h1 className="mt-2 text-2xl font-bold text-ink">
            Add your first website
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            These details create the Website record and default report settings
            in local MongoDB.
          </p>
        </div>
        <OnboardingForm defaultEmail={user.email} />
      </section>
    </main>
  );
}
