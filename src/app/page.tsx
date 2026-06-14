import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  Gauge,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const growthSignals = [
  {
    icon: Search,
    label: "SEO",
    value: "18 fixes",
  },
  {
    icon: Gauge,
    label: "Speed",
    value: "84 score",
  },
  {
    icon: Mail,
    label: "Reports",
    value: "Weekly",
  },
];

const workflow = [
  "Connect a business website",
  "Run growth scans and capture issues",
  "Turn findings into prioritized recommendations",
  "Send recurring reports to the right inbox",
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#f7f8fb]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-white">
            <Bot className="h-5 w-5" />
          </span>
          <span>AI Website Growth Agent</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white shadow-soft hover:bg-slate-800"
          >
            Get started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-84px)] w-full max-w-6xl items-center gap-10 px-5 pb-14 pt-8 lg:grid-cols-[1.02fr_0.98fr]">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700">
            <Sparkles className="h-4 w-4 text-ember" />
            Local MongoDB MVP foundation
          </div>
          <h1 className="max-w-3xl text-4xl font-bold tracking-normal text-ink sm:text-5xl lg:text-6xl">
            AI Website Growth Agent
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            A starter web app for scanning business websites, organizing growth
            issues, recommending next actions, and sending report emails from a
            MongoDB-backed dashboard.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-moss px-5 py-3 text-sm font-semibold text-white shadow-soft hover:bg-[#19684d]"
            >
              Create account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-slate-300"
            >
              Try demo login
            </Link>
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-sm font-semibold text-ink">Growth cockpit</p>
              <p className="mt-1 text-sm text-slate-500">exampleco.com</p>
            </div>
            <span className="rounded-md bg-emerald-50 px-3 py-1 text-sm font-semibold text-moss">
              Live
            </span>
          </div>
          <div className="grid gap-3 py-4 sm:grid-cols-3">
            {growthSignals.map((signal) => (
              <div
                key={signal.label}
                className="rounded-md border border-slate-100 bg-slate-50 p-4"
              >
                <signal.icon className="h-5 w-5 text-ember" />
                <p className="mt-4 text-sm text-slate-500">{signal.label}</p>
                <p className="text-lg font-bold text-ink">{signal.value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md bg-ink p-4 text-white">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#8de0c1]" />
              <p className="text-sm font-semibold">Recommended next moves</p>
            </div>
            <div className="space-y-3">
              {workflow.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-[#8de0c1]" />
                  <p className="text-sm leading-6 text-slate-100">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-md border border-slate-100 bg-[#fff8f4] p-4">
            <ShieldCheck className="h-5 w-5 flex-none text-ember" />
            <p className="text-sm leading-6 text-slate-700">
              Built for local MongoDB Community Edition, Mongoose models, and
              JWT-backed sessions.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
