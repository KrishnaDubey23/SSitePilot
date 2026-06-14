"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  FileText,
  Github,
  Home,
  Lightbulb,
  Mail,
  Settings,
  TriangleAlert,
  Users,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/dashboard/detailed-report", label: "Detailed Report", icon: FileText },
  { href: "/dashboard/issues", label: "Website Issues", icon: TriangleAlert },
  { href: "/dashboard/recommendations", label: "Recommendations", icon: Lightbulb },
  { href: "/dashboard/leads", label: "Leads", icon: Users },
  { href: "/dashboard/reports", label: "Reports", icon: Mail },
  { href: "/dashboard/github-fix-center", label: "GitHub Fix Center", icon: Github },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="no-print border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <Link href="/" className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
            <Bot className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-ink">
              AI Website
            </span>
            <span className="block text-sm font-bold text-ink">
              Growth Agent
            </span>
          </span>
        </Link>

        <nav className="flex gap-2 overflow-x-auto px-3 pb-4 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-w-max items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition lg:min-w-0 ${
                  active
                    ? "bg-ink text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                }`}
              >
                <item.icon className="h-4 w-4 flex-none" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-slate-200 p-4 lg:block">
          <div className="rounded-md bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <BarChart3 className="h-4 w-4 text-ember" />
              Growth workspace
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Scan, prioritize, and track website maintenance work from one
              place.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
