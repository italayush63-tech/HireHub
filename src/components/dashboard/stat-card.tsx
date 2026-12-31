import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: number;
  detail: string;
  icon: LucideIcon;
  iconClassName: string;
};

export default function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  iconClassName,
}: StatCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{detail}</p>
        </div>
        <span className={`rounded-xl p-3 ${iconClassName}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
