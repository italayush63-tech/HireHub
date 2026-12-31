"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FileText,
  IndianRupee,
  LoaderCircle,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import SaveJobButton from "@/components/save-job-button";
import {
  applyForJob,
  getEmailDeliveryStatus,
  getMyApplications,
  withApplicationAccessToken,
} from "@/lib/applications-api";
import { getJobById, JobApiError } from "@/lib/jobs-api";
import { toDisplayJob } from "@/lib/job-display";
import type { Job } from "@/data/jobs";

function JobDetailsLoading() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl animate-pulse">
        <div className="mb-8 h-5 w-28 rounded bg-slate-200" />
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="h-16 w-72 rounded bg-slate-200" />
          <div className="my-8 h-24 rounded bg-slate-100" />
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="mt-4 h-20 rounded bg-slate-100" />
        </div>
      </div>
    </main>
  );
}

function JobDetailsContent({ job }: { job: Job }) {
  const router = useRouter();
  const {
    user,
    accessToken,
    isLoading: isAuthLoading,
    refreshAccessToken,
  } = useAuth();
  const [isApplicationFormOpen, setIsApplicationFormOpen] = useState(false);
  const [resume, setResume] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [isCheckingApplication, setIsCheckingApplication] = useState(false);
  const [isSubmittingApplication, setIsSubmittingApplication] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationMessage, setApplicationMessage] = useState("");

  const openApplicationForm = async () => {
    if (!user) {
      router.push(`/login?returnTo=${encodeURIComponent(`/jobs/${job.id}`)}`);
      return;
    }

    setIsCheckingApplication(true);
    setApplicationError("");
    setApplicationMessage("");
    try {
      const applications = await withApplicationAccessToken(
        accessToken,
        refreshAccessToken,
        getMyApplications,
      );
      if (applications.some((application) => application.jobId === job.id)) {
        setApplicationMessage("You have already applied for this job.");
        return;
      }
      setIsApplicationFormOpen(true);
    } catch (error) {
      setApplicationError(
        error instanceof Error
          ? error.message
          : "Unable to check your application status.",
      );
    } finally {
      setIsCheckingApplication(false);
    }
  };

  const submitApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApplicationError("");
    setApplicationMessage("");
    if (!resume) {
      setApplicationError("Choose a PDF or DOCX resume to continue.");
      return;
    }
    if (resume.size > 5 * 1024 * 1024) {
      setApplicationError("Resume files must not exceed 5 MB.");
      return;
    }
    if (!/\.(pdf|docx)$/i.test(resume.name)) {
      setApplicationError("Choose a PDF or DOCX resume.");
      return;
    }
    if (coverLetter.length > 5000) {
      setApplicationError("Cover letters must not exceed 5,000 characters.");
      return;
    }

    setIsSubmittingApplication(true);
    try {
      const submission = await withApplicationAccessToken(
        accessToken,
        refreshAccessToken,
        (token) => applyForJob(job.id, resume, coverLetter, token),
      );
      setIsApplicationFormOpen(false);
      setResume(null);
      setCoverLetter("");
      setApplicationMessage(
        `Your application was submitted successfully. ${submission.confirmationEmail.message}`,
      );
      void (async () => {
        for (let attempt = 0; attempt < 8; attempt += 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 1000));
          try {
            const delivery = await withApplicationAccessToken(
              accessToken,
              refreshAccessToken,
              (token) =>
                getEmailDeliveryStatus(
                  submission.confirmationEmail.id,
                  token,
                ),
            );
            setApplicationMessage(
              `Your application was submitted successfully. ${delivery.message}`,
            );
            if (delivery.status === "SENT" || delivery.status === "FAILED") {
              return;
            }
          } catch (error) {
            const statusMessage =
              error instanceof Error
                ? "Email delivery status is temporarily unavailable."
                : "Email delivery status could not be checked.";
            setApplicationMessage(
              `Your application was submitted successfully. ${statusMessage}`,
            );
            return;
          }
        }
      })();
    } catch (error) {
      setApplicationError(
        error instanceof Error
          ? error.message
          : "Unable to submit your application.",
      );
    } finally {
      setIsSubmittingApplication(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/#jobs"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to jobs
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-2xl font-bold ${job.color}`}
              aria-hidden="true"
            >
              {job.logo}
            </div>

            <div>
              <p className="mb-2 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {job.category}
              </p>
              <h1 className="text-3xl font-bold text-slate-900">{job.title}</h1>
              <p className="mt-2 flex items-center gap-2 text-slate-600">
                <Building2 size={17} aria-hidden="true" />
                {job.company}
              </p>
            </div>
          </header>

          <div className="my-8 grid gap-5 border-y border-slate-100 py-6 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <MapPin className="shrink-0 text-blue-600" aria-hidden="true" />
              <div>
                <p className="text-xs text-slate-500">Location</p>
                <p className="font-semibold">{job.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <BriefcaseBusiness
                className="shrink-0 text-blue-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs text-slate-500">Job type</p>
                <p className="font-semibold">{job.type}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <IndianRupee
                className="shrink-0 text-blue-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs text-slate-500">Salary</p>
                <p className="font-semibold">{job.salary}</p>
              </div>
            </div>
          </div>

          <section aria-labelledby="job-description">
            <h2
              id="job-description"
              className="mb-4 text-xl font-bold text-slate-900"
            >
              Job description
            </h2>
            <p className="leading-7 text-slate-600">{job.description}</p>
          </section>

          <section className="mt-8" aria-labelledby="required-skills">
            <h2
              id="required-skills"
              className="mb-4 text-xl font-bold text-slate-900"
            >
              Required skills
            </h2>
            <div className="flex flex-wrap gap-3">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <div className="mt-10 border-t border-slate-100 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openApplicationForm}
                disabled={isAuthLoading || isCheckingApplication}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
              >
                {isCheckingApplication ? (
                  <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={18} aria-hidden="true" />
                )}
                {isAuthLoading
                  ? "Checking session..."
                  : isCheckingApplication
                    ? "Checking..."
                    : "Apply Now"}
              </button>
              <SaveJobButton
                jobId={job.id}
                jobTitle={job.title}
                variant="button"
                showLoadError
              />
            </div>
            {applicationMessage && (
              <p role="status" className="mt-3 text-sm text-emerald-700">
                {applicationMessage}
              </p>
            )}
            {applicationError && !isApplicationFormOpen && (
              <p role="alert" className="mt-3 text-sm text-rose-700">
                {applicationError}
              </p>
            )}
            {isApplicationFormOpen && (
              <form
                onSubmit={submitApplication}
                className="mt-6 max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  Submit your application
                </h2>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Resume (PDF or DOCX, max 5 MB)
                  </span>
                  <span className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-600">
                    <FileText size={17} aria-hidden="true" />
                    <input
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(event) =>
                        setResume(event.target.files?.[0] ?? null)
                      }
                      className="min-w-0 flex-1 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:font-semibold file:text-blue-700"
                      required
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Cover letter (optional)
                  </span>
                  <textarea
                    value={coverLetter}
                    onChange={(event) => setCoverLetter(event.target.value)}
                    maxLength={5000}
                    rows={5}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Tell the hiring team why you are a good fit."
                  />
                  <span className="mt-1 block text-right text-xs text-slate-500">
                    {coverLetter.length}/5000
                  </span>
                </label>
                {applicationError && (
                  <p role="alert" className="text-sm text-rose-700">
                    {applicationError}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSubmittingApplication}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
                  >
                    {isSubmittingApplication && (
                      <LoaderCircle size={16} className="animate-spin" />
                    )}
                    {isSubmittingApplication ? "Submitting..." : "Submit application"}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmittingApplication}
                    onClick={() => {
                      setIsApplicationFormOpen(false);
                      setApplicationError("");
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}

function JobDetailsPageContent() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loadedId, setLoadedId] = useState("");
  const numericId = Number(id);
  const hasValidId = Number.isSafeInteger(numericId) && numericId > 0;

  useEffect(() => {
    let isCurrent = true;

    if (!hasValidId) return;

    void getJobById(numericId)
      .then((result) => {
        if (isCurrent) {
          setJob(toDisplayJob(result));
          setLoadedId(id);
          setError("");
          setIsNotFound(false);
        }
      })
      .catch((requestError: unknown) => {
        if (isCurrent) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load this job.",
          );
          setLoadedId(id);
          const notFound =
            requestError instanceof JobApiError && requestError.status === 404;
          setIsNotFound(notFound);
          setCanRetry(!notFound);
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [hasValidId, id, numericId, attempt]);

  const isLoadingJob = hasValidId && (isLoading || loadedId !== id);
  const displayedError = hasValidId
    ? loadedId === id
      ? error
      : ""
    : "This job ID is invalid.";

  if (isLoadingJob) {
    return <JobDetailsLoading />;
  }

  if (displayedError || !job) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/#jobs"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to jobs
          </Link>
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm"
          >
            <h1 className="text-xl font-bold text-slate-900">
              {!hasValidId
                ? "Invalid job listing"
                : isNotFound
                  ? "Job listing not found"
                : "Unable to load this job"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{displayedError}</p>
            {hasValidId && canRetry && (
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setError("");
                  setIsNotFound(false);
                  setAttempt((current) => current + 1);
                }}
                className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Retry
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  return <JobDetailsContent job={job} />;
}

export default function JobDetailsPage() {
  return (
    <Suspense fallback={<JobDetailsLoading />}>
      <JobDetailsPageContent />
    </Suspense>
  );
}
