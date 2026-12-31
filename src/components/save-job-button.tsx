"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useSavedJobs } from "@/components/saved-jobs-provider";

type SaveJobButtonProps = {
  jobId: number;
  jobTitle: string;
  variant?: "icon" | "button";
  showLoadError?: boolean;
};

export default function SaveJobButton({
  jobId,
  jobTitle,
  variant = "icon",
  showLoadError = false,
}: SaveJobButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading: isAuthLoading } = useAuth();
  const {
    savedJobIds,
    isLoading: isLoadingSavedJobs,
    error: savedJobsError,
    retry,
    toggleSavedJob,
  } = useSavedJobs();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isSaved = savedJobIds.includes(jobId);
  const isDisabled =
    isSaving ||
    isAuthLoading ||
    (Boolean(user) && (isLoadingSavedJobs || Boolean(savedJobsError)));

  const handleClick = async () => {
    if (!user) {
      router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      await toggleSavedJob(jobId);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update this saved job.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const label = isSaved ? `Remove ${jobTitle} from saved jobs` : `Save ${jobTitle}`;
  const buttonClassName =
    variant === "icon"
      ? `rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isSaved
            ? "bg-blue-50 text-blue-600"
            : "text-slate-400 hover:bg-slate-100"
        }`
      : `inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isSaved
            ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
            : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:text-blue-700"
        }`;

  return (
    <div className={variant === "button" ? "flex flex-col items-start" : "flex flex-col items-end"}>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={isDisabled}
        aria-label={label}
        aria-pressed={isSaved}
        aria-busy={isSaving}
        className={buttonClassName}
      >
        {isSaving ? (
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
        ) : (
          <Bookmark
            size={20}
            fill={isSaved ? "currentColor" : "none"}
            aria-hidden="true"
          />
        )}
        {variant === "button" && (isSaved ? "Saved" : "Save job")}
      </button>
      {error && (
        <p role="alert" className="mt-1 max-w-48 text-right text-xs text-rose-700">
          {error}
        </p>
      )}
      {showLoadError && user && savedJobsError && (
        <p role="alert" className="mt-2 max-w-xs text-xs text-rose-700">
          Could not load saved jobs.{" "}
          <button
            type="button"
            onClick={retry}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </p>
      )}
    </div>
  );
}
