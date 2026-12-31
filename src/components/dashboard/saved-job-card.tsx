"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, MapPin, Trash2 } from "lucide-react";
import { toDisplayEmploymentType } from "@/lib/job-display";
import type { SavedJobResponse } from "@/types/job-api";

type SavedJobCardProps = {
  savedJob: SavedJobResponse;
  onRemove: (id: number) => Promise<void>;
};

export default function SavedJobCard({
  savedJob,
  onRemove,
}: SavedJobCardProps) {
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState("");
  const savedAt = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(savedJob.savedAt));

  const handleRemove = async () => {
    setError("");
    setIsRemoving(true);
    try {
      await onRemove(savedJob.jobId);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to remove this saved job.",
      );
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-600"
          aria-hidden="true"
        >
          {savedJob.company.trim().charAt(0).toUpperCase() || "J"}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold text-slate-900">{savedJob.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{savedJob.company}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin size={14} aria-hidden="true" />
            {savedJob.location}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
            <span className="font-semibold">{savedJob.salary}</span>
            <span className="flex items-center gap-1">
              <BriefcaseBusiness size={13} aria-hidden="true" />
              {toDisplayEmploymentType(savedJob.employmentType)}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">Saved {savedAt}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <Link
          href={`/jobs/${savedJob.jobId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
        >
          View Details <ArrowRight size={15} />
        </Link>
        <button
          type="button"
          onClick={() => void handleRemove()}
          disabled={isRemoving}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-wait disabled:opacity-60"
        >
          <Trash2 size={14} aria-hidden="true" />
          {isRemoving ? "Removing…" : "Remove Saved Job"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-xs text-rose-700">
          {error}
        </p>
      )}
    </article>
  );
}
