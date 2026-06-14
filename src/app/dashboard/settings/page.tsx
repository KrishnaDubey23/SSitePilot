import { Code2, CreditCard, Settings, Trash2 } from "lucide-react";
import { getDashboardData } from "@/lib/dashboard-data";
import { ClearDemoDataButton } from "./clear-demo-data-button";
import { SettingsProfileForm } from "./settings-profile-form";

export default async function SettingsPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-moss">Settings</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">
          Workspace settings
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Manage business profile, website configuration, lead instructions,
          and future account controls.
        </p>
      </header>

      <SettingsProfileForm
        website={{
          businessName: data.website.businessName,
          url: data.website.url,
          category: data.website.category,
          githubRepositoryUrl: data.website.githubRepositoryUrl,
        }}
        reportEmail={data.reportEmail}
        scanFrequency={data.reportSettings.scanFrequency}
      />

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-6">
          <Code2 className="h-6 w-6 text-ember" />
          <h2 className="mt-4 text-lg font-bold text-ink">
            Lead form integration instructions
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Add the lead form to any website page and submit captured fields to
            the MVP endpoint below. A future embeddable script can automate this
            setup.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-md bg-ink p-4 text-sm leading-6 text-slate-100">
{`POST /api/leads
{
  "name": "Lead name",
  "email": "lead@example.com",
  "phone": "+1 555 0100",
  "businessType": "Local service business",
  "serviceRequired": "Website SEO",
  "message": "We need help this month."
}`}
          </pre>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-6">
          <CreditCard className="h-6 w-6 text-ember" />
          <h2 className="mt-4 text-lg font-bold text-ink">
            Future billing placeholder
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Billing is not active in this MVP. Future plans can include usage
            limits, report credits, lead alert volume, and GitHub or CMS
            integration tiers.
          </p>
          <div className="mt-4 rounded-md bg-slate-50 p-4 text-sm font-semibold text-slate-700">
            Current plan: MVP Demo
          </div>
        </div>
      </section>

      <section className="rounded-md border border-red-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <Trash2 className="h-6 w-6 text-red-600" />
            <h2 className="mt-4 text-lg font-bold text-ink">
              Clear demo data
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Removes scans, issues, recommendations, leads, and email report
              records for the current website. Business profile settings remain.
            </p>
          </div>
          <ClearDemoDataButton />
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-6">
        <Settings className="h-6 w-6 text-ember" />
        <h2 className="mt-4 text-lg font-bold text-ink">Current snapshot</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Setting label="Business profile" value={data.website.businessName} />
          <Setting label="Website URL" value={data.website.url} />
          <Setting label="Business category" value={data.website.category} />
          <Setting label="Report email" value={data.reportEmail} />
          <Setting
            label="Scan frequency"
            value={data.reportSettings.scanFrequency}
          />
          <Setting
            label="GitHub repository URL"
            value={data.website.githubRepositoryUrl || "Not connected"}
          />
        </div>
      </section>
    </div>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
