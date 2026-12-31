"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  BriefcaseBusiness,
  Clock3,
  ExternalLink,
  Info,
  LoaderCircle,
  MapPin,
  Pencil,
  RefreshCw,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import ApplicationStatusBadge from "@/components/dashboard/application-status-badge";
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar";
import SavedJobCard from "@/components/dashboard/saved-job-card";
import StatCard from "@/components/dashboard/stat-card";
import ProtectedRoute from "@/components/auth/protected-route";
import { useSavedJobs } from "@/components/saved-jobs-provider";
import {
  getMyApplications,
  withApplicationAccessToken,
  withdrawApplication as withdrawApplicationRequest,
} from "@/lib/applications-api";
import { isValidEmail } from "@/lib/auth-validation";
import type { ApplicationResponse } from "@/types/application";

type DemoProfile = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  skills: string[];
};

const initialDemoProfile: DemoProfile = {
  fullName: "Jordan Lee",
  email: "jordan.lee@example.com",
  phone: "+1 (555) 010-2048",
  location: "Austin, TX",
  skills: ["React.js", "TypeScript", "UI Design", "Accessibility"],
};

function DashboardContent() {
  const { accessToken, refreshAccessToken } = useAuth();
  const {
    savedJobs,
    isLoading: isLoadingSavedJobs,
    error: savedJobsError,
    retry: retrySavedJobs,
    removeSavedJob,
  } = useSavedJobs();
  const [profile, setProfile] = useState(initialDemoProfile);
  const [profileDraft, setProfileDraft] = useState(initialDemoProfile);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [applications, setApplications] = useState<ApplicationResponse[]>([]);
  const [isLoadingApplications, setIsLoadingApplications] = useState(true);
  const [applicationsError, setApplicationsError] = useState("");
  const [applicationMessage, setApplicationMessage] = useState("");
  const [withdrawingApplicationId, setWithdrawingApplicationId] = useState<
    number | null
  >(null);
  const [applicationsAttempt, setApplicationsAttempt] = useState(0);

  const pendingApplications = applications.filter(
    (application) =>
      application.status === "APPLIED" ||
      application.status === "UNDER_REVIEW",
  ).length;
  const shortlistedApplications = applications.filter(
    (application) =>
      application.status === "SHORTLISTED" || application.status === "HIRED",
  ).length;

  useEffect(() => {
    let isCurrent = true;
    void withApplicationAccessToken(
      accessToken,
      refreshAccessToken,
      getMyApplications,
    )
      .then((results) => {
        if (isCurrent) setApplications(results);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setApplicationsError(
            error instanceof Error
              ? error.message
              : "Unable to load your applications.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingApplications(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [accessToken, applicationsAttempt, refreshAccessToken]);

  const withdrawApplication = async (application: ApplicationResponse) => {
    if (!window.confirm(`Withdraw your application for ${application.jobTitle}?`)) {
      return;
    }
    setWithdrawingApplicationId(application.id);
    setApplicationMessage("");
    setApplicationsError("");
    try {
      await withApplicationAccessToken(
        accessToken,
        refreshAccessToken,
        (token) => withdrawApplicationRequest(application.id, token),
      );
      setApplications((current) =>
        current.filter((item) => item.id !== application.id),
      );
      setApplicationMessage("Application withdrawn.");
    } catch (error) {
      setApplicationsError(
        error instanceof Error
          ? error.message
          : "Unable to withdraw this application.",
      );
    } finally {
      setWithdrawingApplicationId(null);
    }
  };

  const updateProfileDraft = <Field extends keyof DemoProfile>(
    field: Field,
    value: DemoProfile[Field],
  ) => {
    setProfileDraft((current) => ({ ...current, [field]: value }));
    setProfileError("");
    setProfileMessage("");
  };

  const startEditingProfile = () => {
    setProfileDraft(profile);
    setProfileError("");
    setProfileMessage("");
    setIsEditingProfile(true);
  };

  const saveProfile = () => {
    if (!profileDraft.fullName.trim()) {
      setProfileError("Enter your full name.");
      return;
    }
    if (!isValidEmail(profileDraft.email)) {
      setProfileError("Enter a valid email address.");
      return;
    }

    setProfile({
      ...profileDraft,
      fullName: profileDraft.fullName.trim(),
      email: profileDraft.email.trim(),
    });
    setIsEditingProfile(false);
    setProfileMessage("Demo profile updated in memory for this visit only.");
  };

  const cancelProfileEdit = () => {
    setProfileDraft(profile);
    setProfileError("");
    setIsEditingProfile(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardSidebar />
      <main className="min-w-0 lg:ml-72">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div
            id="demo-notice"
            role="note"
            className="mb-7 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3.5 text-sm leading-6 text-blue-900"
          >
            <Info size={19} className="mt-0.5 shrink-0 text-blue-600" />
            <p>
              <span className="font-bold">Dashboard preview.</span> Your
              applications and saved jobs are synced with your account.
              Profile editing remains a local preview.
            </p>
          </div>

          <header className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-600">
              Candidate overview
            </p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Welcome, {profile.fullName}
                </h1>
                <p className="mt-2 text-slate-500">
                  Here&apos;s a snapshot of your dashboard.
                </p>
              </div>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                Sample profile
              </span>
            </div>
          </header>

          <section aria-label="Dashboard statistics" className="mb-9">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Saved jobs"
                value={savedJobs.length}
                detail="Saved to your account"
                icon={BookmarkCheck}
                iconClassName="bg-blue-50 text-blue-700"
              />
              <StatCard
                label="Total applications"
                value={applications.length}
                detail="Submitted applications"
                icon={BriefcaseBusiness}
                iconClassName="bg-violet-50 text-violet-700"
              />
              <StatCard
                label="Pending applications"
                value={pendingApplications}
                detail="Applied or under review"
                icon={Clock3}
                iconClassName="bg-amber-50 text-amber-700"
              />
              <StatCard
                label="Shortlisted"
                value={shortlistedApplications}
                detail="Shortlisted or hired"
                icon={Star}
                iconClassName="bg-emerald-50 text-emerald-700"
              />
            </div>
          </section>

          <section
            id="applications"
            aria-labelledby="applications-heading"
            className="mb-9 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="applications-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Recent applications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Track your submitted applications and their current status.
                </p>
              </div>
            </div>

            {applicationMessage && (
              <p role="status" className="mb-4 text-sm text-emerald-700">
                {applicationMessage}
              </p>
            )}
            {isLoadingApplications ? (
              <p role="status" className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-10 text-sm text-slate-500">
                <LoaderCircle size={17} className="animate-spin" />
                Loading your applications…
              </p>
            ) : applicationsError ? (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-center">
                <p className="text-sm text-rose-800">{applicationsError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoadingApplications(true);
                    setApplicationsError("");
                    setApplicationsAttempt((current) => current + 1);
                  }}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
                >
                  <RefreshCw size={15} />
                  Retry
                </button>
              </div>
            ) : applications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                <BriefcaseBusiness className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 font-semibold text-slate-800">
                  No applications yet
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  When you apply for a role, it will appear here.
                </p>
              </div>
            ) : (
              <div className="-mx-5 overflow-x-auto sm:mx-0">
                <table className="w-full min-w-[780px] border-collapse text-left">
                  <thead>
                    <tr className="border-y border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th scope="col" className="px-5 py-3 sm:px-3">
                        Job
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Company
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Applied
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Status
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.map((application) => {
                      return (
                        <tr
                          key={application.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 text-sm font-semibold text-slate-800 sm:px-3">
                            {application.jobTitle}
                          </td>
                          <td className="px-3 py-4 text-sm text-slate-600">
                            {application.company}
                          </td>
                          <td className="px-3 py-4 text-sm text-slate-600">
                            {new Date(application.appliedAt).toLocaleDateString()}
                          </td>
                          <td className="px-3 py-4">
                            <ApplicationStatusBadge
                              status={application.status}
                            />
                          </td>
                          <td className="px-3 py-4">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/dashboard/applications/${application.id}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                              >
                                <ExternalLink size={14} />
                                Details
                              </Link>
                              {(application.status === "APPLIED" ||
                                application.status === "UNDER_REVIEW") && (
                                <button
                                  type="button"
                                  disabled={withdrawingApplicationId === application.id}
                                  onClick={() => void withdrawApplication(application)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 disabled:opacity-60"
                                >
                                  <Trash2 size={14} />
                                  {withdrawingApplicationId === application.id
                                    ? "Withdrawing..."
                                    : "Withdraw"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section
            id="saved-jobs"
            aria-labelledby="saved-jobs-heading"
            className="mb-9 scroll-mt-24"
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="saved-jobs-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Saved jobs
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Saved jobs are synced with your account.
                </p>
              </div>
              <Link
                href="/#jobs"
                className="text-sm font-semibold text-blue-600 transition hover:text-blue-800"
              >
                Browse jobs
              </Link>
            </div>

            {isLoadingSavedJobs ? (
              <p
                role="status"
                className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500"
              >
                Loading your saved jobs…
              </p>
            ) : savedJobsError ? (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-white px-5 py-8 text-center"
              >
                <p className="text-sm text-rose-700">{savedJobsError}</p>
                <button
                  type="button"
                  onClick={retrySavedJobs}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Retry
                </button>
              </div>
            ) : savedJobs.length > 0 ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {savedJobs.map((savedJob) => (
                  <SavedJobCard
                    key={savedJob.id}
                    savedJob={savedJob}
                    onRemove={removeSavedJob}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
                <BookmarkCheck className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 font-semibold text-slate-800">
                  No saved jobs yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
                  Save a job from the homepage or a job details page to keep it
                  here.
                </p>
                <Link
                  href="/#jobs"
                  className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Explore jobs
                </Link>
              </div>
            )}
          </section>

          <section
            id="profile"
            aria-labelledby="profile-heading"
            className="mb-9 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="profile-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  My profile
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Sample profile information for the dashboard preview.
                </p>
              </div>
              {!isEditingProfile && (
                <button
                  type="button"
                  onClick={startEditingProfile}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Pencil size={15} />
                  Edit Profile
                </button>
              )}
            </div>

            {profileMessage && (
              <p
                role="status"
                className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                {profileMessage}
              </p>
            )}

            {isEditingProfile ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Full name
                    <input
                      value={profileDraft.fullName}
                      onChange={(event) =>
                        updateProfileDraft("fullName", event.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Email
                    <input
                      type="email"
                      value={profileDraft.email}
                      onChange={(event) =>
                        updateProfileDraft("email", event.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Phone number
                    <input
                      type="tel"
                      value={profileDraft.phone}
                      onChange={(event) =>
                        updateProfileDraft("phone", event.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Location
                    <input
                      value={profileDraft.location}
                      onChange={(event) =>
                        updateProfileDraft("location", event.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                    Skills (comma-separated)
                    <input
                      value={profileDraft.skills.join(", ")}
                      onChange={(event) =>
                        updateProfileDraft(
                          "skills",
                          event.target.value
                            .split(",")
                            .map((skill) => skill.trim())
                            .filter(Boolean),
                        )
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                </div>
                {profileError && (
                  <p role="alert" className="text-sm text-red-600">
                    {profileError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={saveProfile}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Save size={16} />
                    Save demo profile
                  </button>
                  <button
                    type="button"
                    onClick={cancelProfileEdit}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Full name
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {profile.fullName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email</p>
                    <p className="mt-1 break-all font-semibold text-slate-800">
                      {profile.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Phone number
                    </p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {profile.phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Location
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800">
                      <MapPin size={15} className="text-blue-600" />
                      {profile.location}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="mb-2 text-xs font-medium text-slate-500">
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-5 text-xs text-slate-400">
                  Profile edits stay in memory for this visit only.
                </p>
              </>
            )}
          </section>

          <section
            id="settings"
            aria-labelledby="settings-heading"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="settings-heading"
              className="text-lg font-bold text-slate-900"
            >
              Settings
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Account settings and profile updates are not connected yet.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
