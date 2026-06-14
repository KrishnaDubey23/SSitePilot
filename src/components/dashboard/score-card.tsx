import type { LucideIcon } from "lucide-react";

type ScoreCardProps = {
  label: string;
  score: number;
  icon: LucideIcon;
};

export function ScoreCard({ label, score, icon: Icon }: ScoreCardProps) {
  const safeScore = Math.max(0, Math.min(score, 100));

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 print-card">
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-ember" />
        <span className="rounded-md bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600">
          {score ? `${score}/100` : "Pending"}
        </span>
      </div>
      <div className="mt-5 flex items-center gap-4">
        <div
          className="grid h-20 w-20 flex-none place-items-center rounded-full"
          style={{
            background: `conic-gradient(#1f7a5b ${safeScore * 3.6}deg, #e5e7eb 0deg)`,
          }}
        >
          <div className="grid h-16 w-16 place-items-center rounded-full bg-white">
            <span className="text-xl font-bold text-ink">
              {score || "--"}
            </span>
          </div>
        </div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {score ? "Healthy score signal" : "Awaiting scan"}
          </p>
        </div>
      </div>
    </div>
  );
}
