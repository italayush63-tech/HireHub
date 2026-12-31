import type { ApplicationStatus } from "@/types/application";

const statusClassNames: Record<ApplicationStatus, string> = {
  APPLIED: "bg-slate-100 text-slate-700",
  UNDER_REVIEW: "bg-amber-50 text-amber-700",
  SHORTLISTED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-rose-50 text-rose-700",
  HIRED: "bg-blue-50 text-blue-700",
};

export default function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClassNames[status]}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
