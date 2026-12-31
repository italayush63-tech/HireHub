"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, LoaderCircle, RefreshCw } from "lucide-react";
import ProtectedRoute from "@/components/auth/protected-route";
import { useAuth } from "@/components/auth/auth-provider";
import ApplicationStatusBadge from "@/components/dashboard/application-status-badge";
import {
  downloadApplicationResume,
  getApplication,
  withApplicationAccessToken,
} from "@/lib/applications-api";
import type { ApplicationResponse } from "@/types/application";

function ApplicationDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, refreshAccessToken } = useAuth();
  const applicationId = Number(id);
  const [application, setApplication] = useState<ApplicationResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  const loadApplication = useCallback(() => {
    if (!Number.isSafeInteger(applicationId) || applicationId <= 0) {
      return Promise.reject(new Error("This application ID is invalid."));
    }

    return withApplicationAccessToken(
        accessToken,
        refreshAccessToken,
        (token) => getApplication(applicationId, token),
      );
  }, [accessToken, applicationId, refreshAccessToken]);

  useEffect(() => {
    let isCurrent = true;
    void loadApplication()
      .then((result) => {
        if (isCurrent) setApplication(result);
      })
      .catch((requestError: unknown) => {
        if (isCurrent) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load this application.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [attempt, loadApplication]);

  const downloadResume = async () => {
    if (!application) return;
    setIsDownloading(true);
    setError("");
    try {
      const file = await withApplicationAccessToken(
        accessToken,
        refreshAccessToken,
        (token) => downloadApplicationResume(application.id, token),
      );
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = application.resumeFileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to download your resume.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-24 text-sm text-slate-500">
        <LoaderCircle size={18} className="animate-spin" />
        Loading application details…
      </p>
    );
  }

  if (error && !application) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <p className="text-sm text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            setError("");
            setAttempt((current) => current + 1);
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>
    );
  }

  if (!application) return null;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Link
        href="/dashboard#applications"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft size={17} />
        Back to applications
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {application.jobTitle}
          </h1>
          <p className="mt-1 text-slate-600">{application.company}</p>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </div>

      <dl className="grid gap-5 py-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Applied
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {new Date(application.appliedAt).toLocaleString()}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Last updated
          </dt>
          <dd className="mt-1 text-sm text-slate-800">
            {new Date(application.updatedAt).toLocaleString()}
          </dd>
        </div>
      </dl>

      {application.coverLetter && (
        <section className="border-t border-slate-100 py-6">
          <h2 className="font-semibold text-slate-900">Cover letter</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {application.coverLetter}
          </p>
        </section>
      )}

      {error && (
        <p role="alert" className="mb-4 text-sm text-rose-700">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={isDownloading}
        onClick={() => void downloadResume()}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
      >
        {isDownloading ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}
        {isDownloading ? "Downloading..." : `Download ${application.resumeFileName}`}
      </button>
    </article>
  );
}

export default function ApplicationDetailsPage() {
  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:py-12">
        <div className="mx-auto max-w-4xl">
          <ApplicationDetailsContent />
        </div>
      </main>
    </ProtectedRoute>
  );
}
