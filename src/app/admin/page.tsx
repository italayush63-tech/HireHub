"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BriefcaseBusiness,
  ClipboardList,
  Download,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import AdminJobForm from "@/components/admin/admin-job-form";
import AdminSidebar from "@/components/admin/admin-sidebar";
import {
  AdminDialog,
  ConfirmDeleteDialog,
} from "@/components/admin/admin-dialogs";
import ProtectedRoute from "@/components/auth/protected-route";
import { useAuth } from "@/components/auth/auth-provider";
import ApplicationStatusBadge from "@/components/dashboard/application-status-badge";
import JobFilterSelect from "@/components/job-filter-select";
import StatCard from "@/components/dashboard/stat-card";
import { useSavedJobs } from "@/components/saved-jobs-provider";
import type { Job, JobFields } from "@/data/jobs";
import {
  downloadApplicationResume,
  getAdminApplications,
  updateApplicationStatus as updateApplicationStatusRequest,
  withApplicationAccessToken,
} from "@/lib/applications-api";
import {
  createJob as createJobRequest,
  deleteJob as deleteJobRequest,
  getAllJobs,
  JobApiError,
  updateJob as updateJobRequest,
} from "@/lib/jobs-api";
import { toDisplayJob, toJobRequest } from "@/lib/job-display";
import {
  demoAdminUsers,
  demoRecentActivity,
} from "@/data/admin-demo-data";
import type {
  DemoAdminUser,
  DemoUserStatus,
} from "@/data/admin-demo-data";
import {
  applicationStatuses,
  type ApplicationResponse,
  type ApplicationStatus,
} from "@/types/application";

const employmentTypes = ["Full-time", "Part-time", "Internship", "Remote"];
function isApplicationStatus(value: string): value is ApplicationStatus {
  return applicationStatuses.some((status) => status === value);
}

const statusClassNames: Record<DemoUserStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700",
  Suspended: "bg-slate-100 text-slate-600",
};

type AdminNotification = {
  type: "success" | "error";
  message: string;
};

function AdminDashboardContent() {
  const { accessToken, refreshAccessToken } = useAuth();
  const { forgetSavedJob } = useSavedJobs();
  const [jobRecords, setJobRecords] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [notification, setNotification] = useState<AdminNotification | null>(
    null,
  );
  const [formSubmissionError, setFormSubmissionError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isSavingJob, setIsSavingJob] = useState(false);
  const [isDeletingJob, setIsDeletingJob] = useState(false);
  const [applications, setApplications] = useState<ApplicationResponse[]>([]);
  const [isLoadingApplications, setIsLoadingApplications] = useState(true);
  const [applicationsError, setApplicationsError] = useState("");
  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationStatusFilter, setApplicationStatusFilter] =
    useState<"" | ApplicationStatus>("");
  const [updatingApplicationId, setUpdatingApplicationId] = useState<
    number | null
  >(null);
  const [applicationAttempt, setApplicationAttempt] = useState(0);
  const [users] = useState<DemoAdminUser[]>(() => [...demoAdminUsers]);
  const [recentActivity, setRecentActivity] = useState(() => [
    ...demoRecentActivity,
  ]);
  const [jobSearch, setJobSearch] = useState("");
  const [jobCategory, setJobCategory] = useState("");
  const [jobType, setJobType] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userStatus, setUserStatus] = useState<"" | DemoUserStatus>("");
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [isAddingJob, setIsAddingJob] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void withApplicationAccessToken(
      accessToken,
      refreshAccessToken,
      getAdminApplications,
    )
      .then((results) => {
        if (isCurrent) setApplications(results);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setApplicationsError(
            error instanceof Error
              ? error.message
              : "Unable to load applications.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingApplications(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [accessToken, applicationAttempt, refreshAccessToken]);

  const refreshJobs = useCallback(async () => {
    setIsLoadingJobs(true);
    setJobsError("");
    try {
      const results = await getAllJobs();
      setJobRecords(results.map(toDisplayJob));
      return true;
    } catch (error) {
      setJobsError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the jobs API.",
      );
      return false;
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    getAllJobs()
      .then((results) => {
        if (isCurrent) setJobRecords(results.map(toDisplayJob));
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setJobsError(
            error instanceof Error
              ? error.message
              : "Unable to connect to the jobs API.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingJobs(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const categories = Array.from(
    new Set(jobRecords.map((job) => job.category)),
  ).sort();
  const filteredJobs = jobRecords.filter((job) => {
    const query = jobSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.skills.some((skill) => skill.toLowerCase().includes(query));
    const matchesCategory = !jobCategory || job.category === jobCategory;
    const matchesType = !jobType || job.type === jobType;

    return matchesSearch && matchesCategory && matchesType;
  });
  const filteredUsers = users.filter((user) => {
    const query = userSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query);
    return matchesSearch && (!userStatus || user.status === userStatus);
  });
  const filteredApplications = applications.filter((application) => {
    const query = applicationSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      application.candidateName.toLowerCase().includes(query) ||
      application.candidateEmail.toLowerCase().includes(query) ||
      application.jobTitle.toLowerCase().includes(query) ||
      application.company.toLowerCase().includes(query);
    return (
      matchesSearch &&
      (!applicationStatusFilter ||
        application.status === applicationStatusFilter)
    );
  });

  const addActivity = (message: string) => {
    setRecentActivity((current) =>
      [
        { id: Date.now(), message, time: "Just now" },
        ...current,
      ].slice(0, 5),
    );
  };

  const runWithAccessToken = async <Result,>(
    request: (token: string) => Promise<Result>,
  ) => {
    let token = accessToken;
    if (!token) {
      token = await refreshAccessToken();
    }

    try {
      return await request(token);
    } catch (error) {
      if (!(error instanceof JobApiError && error.status === 401)) {
        throw error;
      }
      token = await refreshAccessToken();
      return request(token);
    }
  };

  const addJob = async (fields: JobFields) => {
    setIsSavingJob(true);
    setFormSubmissionError("");
    setNotification(null);
    try {
      const created = await runWithAccessToken((token) =>
        createJobRequest(toJobRequest(fields), token),
      );
      setIsAddingJob(false);
      addActivity(`A listing for ${created.title} was created`);
      const refreshed = await refreshJobs();
      setNotification({
        type: refreshed ? "success" : "error",
        message: refreshed
          ? `${created.title} was added successfully.`
          : `${created.title} was added, but the job list could not be refreshed. Retry the listing load.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create the job.";
      setFormSubmissionError(message);
      setNotification({
        type: "error",
        message,
      });
    } finally {
      setIsSavingJob(false);
    }
  };

  const updateJob = async (fields: JobFields) => {
    if (!editingJob) return;

    setIsSavingJob(true);
    setFormSubmissionError("");
    setNotification(null);
    try {
      const updated = await runWithAccessToken((token) =>
        updateJobRequest(
          editingJob.id,
          toJobRequest(fields),
          token,
        ),
      );
      setEditingJob(null);
      addActivity(`The listing for ${updated.title} was updated`);
      const refreshed = await refreshJobs();
      setNotification({
        type: refreshed ? "success" : "error",
        message: refreshed
          ? `${updated.title} was updated successfully.`
          : `${updated.title} was updated, but the job list could not be refreshed. Retry the listing load.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update the job.";
      setFormSubmissionError(message);
      setNotification({
        type: "error",
        message,
      });
    } finally {
      setIsSavingJob(false);
    }
  };

  const deleteJob = async () => {
    if (!jobToDelete) return;

    setIsDeletingJob(true);
    setDeleteError("");
    setNotification(null);
    try {
      await runWithAccessToken((token) =>
        deleteJobRequest(jobToDelete.id, token),
      );
      forgetSavedJob(jobToDelete.id);
      addActivity(`The listing for ${jobToDelete.title} was deleted`);
      const deletedTitle = jobToDelete.title;
      setJobToDelete(null);
      const refreshed = await refreshJobs();
      setNotification({
        type: refreshed ? "success" : "error",
        message: refreshed
          ? `${deletedTitle} was deleted successfully.`
          : `${deletedTitle} was deleted, but the job list could not be refreshed. Retry the listing load.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to delete the job.";
      setDeleteError(message);
      setNotification({
        type: "error",
        message,
      });
    } finally {
      setIsDeletingJob(false);
    }
  };

  const updateApplicationStatus = async (
    applicationId: number,
    status: ApplicationStatus,
  ) => {
    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status === status) return;

    setUpdatingApplicationId(applicationId);
    setNotification(null);
    try {
      const result = await withApplicationAccessToken(
        accessToken,
        refreshAccessToken,
        (token) =>
          updateApplicationStatusRequest(applicationId, status, token),
      );
      setApplications((current) =>
        current.map((item) =>
          item.id === applicationId ? result.application : item,
        ),
      );
      addActivity(`${application.candidateName}'s application was set to ${status.replace(/_/g, " ")}`);
      setNotification({
        type: "success",
        message: result.statusEmail
          ? `Application status updated to ${status.replace(/_/g, " ")}. ${result.statusEmail.message}`
          : `Application status remains ${status.replace(/_/g, " ")}; no email was sent.`,
      });
    } catch (error) {
      setNotification({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update the application status.",
      });
    } finally {
      setUpdatingApplicationId(null);
    }
  };

  const downloadResume = async (application: ApplicationResponse) => {
    setNotification(null);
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
    } catch (error) {
      setNotification({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to download this resume.",
      });
    }
  };

  const jobFormTitle = editingJob ? "Edit job listing" : "Add a job listing";

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="min-w-0 lg:ml-72">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div
            role="note"
            className="mb-7 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm leading-6 text-amber-900"
          >
            <Activity size={19} className="mt-0.5 shrink-0 text-amber-700" />
            <p>
              <span className="font-bold">Job management is connected.</span>{" "}
              Listings and applications are stored by the Spring Boot backend.
              User management remains a sample view.
            </p>
          </div>

          <header id="overview" className="mb-8 scroll-mt-24">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-600">
              HireHub administration
            </p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Admin dashboard
                </h1>
                <p className="mt-2 text-slate-500">
                  Manage live job listings and candidate applications.
                </p>
              </div>
              <span className="rounded-full border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800">
                Live jobs and applications · demo users
              </span>
            </div>
          </header>

          {notification && (
            <p
              role={notification.type === "error" ? "alert" : "status"}
              className={`mb-6 rounded-xl px-4 py-3 text-sm ${
                notification.type === "success"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-rose-50 text-rose-800"
              }`}
            >
              {notification.message}
            </p>
          )}

          <section aria-label="Admin statistics" className="mb-8">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Registered users"
                value={users.length}
                detail="Sample user records"
                icon={Users}
                iconClassName="bg-blue-50 text-blue-700"
              />
              <StatCard
                label="Job listings"
                value={jobRecords.length}
                detail="Backend listings"
                icon={BriefcaseBusiness}
                iconClassName="bg-violet-50 text-violet-700"
              />
              <StatCard
                label="Applications"
                value={applications.length}
                detail="Backend applications"
                icon={ClipboardList}
                iconClassName="bg-amber-50 text-amber-700"
              />
              <StatCard
                label="Active listings"
                value={jobRecords.length}
                detail="Listings returned by the API"
                icon={Activity}
                iconClassName="bg-emerald-50 text-emerald-700"
              />
            </div>
          </section>

          <section
            aria-labelledby="recent-activity-heading"
            className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="recent-activity-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Recent activity
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Demo events and changes made during this visit.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                Sample feed
              </span>
            </div>
            <ul className="divide-y divide-slate-100">
              {recentActivity.map((activity) => (
                <li
                  key={activity.id}
                  className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="mt-0.5 rounded-lg bg-blue-50 p-2 text-blue-600">
                    <Activity size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      {activity.message}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {activity.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="jobs"
            aria-labelledby="jobs-heading"
            className="mb-9 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="jobs-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Manage jobs
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add, edit, search, and remove backend job listings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormSubmissionError("");
                  setNotification(null);
                  setIsAddingJob(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={17} />
                Add job
              </button>
            </div>

            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <label className="relative sm:col-span-1">
                <span className="sr-only">Search jobs</span>
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={jobSearch}
                  onChange={(event) => setJobSearch(event.target.value)}
                  placeholder="Search title, company, or skill"
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <JobFilterSelect
                label="Category"
                value={jobCategory}
                options={[
                  { value: "", label: "All categories" },
                  ...categories.map((category) => ({
                    value: category,
                    label: category,
                  })),
                ]}
                onChange={setJobCategory}
              />
              <JobFilterSelect
                label="Employment type"
                value={jobType}
                options={[
                  { value: "", label: "All types" },
                  ...employmentTypes.map((type) => ({
                    value: type,
                    label: type,
                  })),
                ]}
                onChange={setJobType}
              />
            </div>

            {isLoadingJobs ? (
              <p
                role="status"
                className="rounded-xl border border-slate-100 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500"
              >
                Loading job listings…
              </p>
            ) : jobsError ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-8 text-center"
              >
                <p className="text-sm text-rose-800">{jobsError}</p>
                <button
                  type="button"
                  onClick={() => void refreshJobs()}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Retry loading jobs
                </button>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                <BriefcaseBusiness className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 font-semibold text-slate-800">
                  {jobRecords.length === 0 ? "No job listings yet" : "No matching jobs"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {jobRecords.length === 0
                    ? "Add a listing to get started."
                    : "Try another search or clear the job filters."}
                </p>
              </div>
            ) : (
              <div className="-mx-5 overflow-x-auto sm:mx-0">
                <table className="w-full min-w-[980px] border-collapse text-left">
                  <thead>
                    <tr className="border-y border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th scope="col" className="px-5 py-3 sm:px-3">
                        Job listing
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Category
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Location
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Type
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Salary
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredJobs.map((job) => (
                      <tr
                        key={job.id}
                        className="align-top transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 sm:px-3">
                          <p className="text-sm font-semibold text-slate-900">
                            {job.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {job.company}
                          </p>
                          <div className="mt-2 flex max-w-xs flex-wrap gap-1">
                            {job.skills.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {job.category}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {job.location}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {job.type}
                        </td>
                        <td className="px-3 py-4 text-sm font-medium text-slate-700">
                          {job.salary}
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setFormSubmissionError("");
                                setNotification(null);
                                setEditingJob(job);
                              }}
                              aria-label={`Edit ${job.title}`}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setNotification(null);
                                setJobToDelete(job);
                              }}
                              aria-label={`Delete ${job.title}`}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section
            id="applications"
            aria-labelledby="admin-applications-heading"
            className="mb-9 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="admin-applications-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  Application management
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Search candidates and jobs, review resumes, and update statuses.
                </p>
              </div>
            </div>
            <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
              <label className="relative block">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={applicationSearch}
                  onChange={(event) => setApplicationSearch(event.target.value)}
                  placeholder="Search candidate or job"
                  aria-label="Search applications by candidate or job"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <select
                value={applicationStatusFilter}
                onChange={(event) => {
                  const value = event.target.value;
                  setApplicationStatusFilter(
                    isApplicationStatus(value) ? value : "",
                  );
                }}
                aria-label="Filter applications by status"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">All statuses</option>
                {applicationStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            {isLoadingApplications ? (
              <p role="status" className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-10 text-sm text-slate-500">
                <LoaderCircle size={17} className="animate-spin" />
                Loading applications…
              </p>
            ) : applicationsError ? (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-center">
                <p className="text-sm text-rose-800">{applicationsError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoadingApplications(true);
                    setApplicationsError("");
                    setApplicationAttempt((current) => current + 1);
                  }}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
                >
                  <RefreshCw size={15} />
                  Retry
                </button>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                <ClipboardList className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 font-semibold text-slate-800">
                  {applications.length === 0
                    ? "No applications yet"
                    : "No matching applications"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Applications submitted by candidates will appear here.
                </p>
              </div>
            ) : (
            <div className="-mx-5 overflow-x-auto sm:mx-0">
              <table className="w-full min-w-[1020px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th scope="col" className="px-5 py-3 sm:px-3">
                      Candidate
                    </th>
                    <th scope="col" className="px-3 py-3">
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
                      Resume
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((application) => {
                    return (
                      <tr
                        key={application.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 text-sm font-semibold text-slate-800 sm:px-3">
                          <div>{application.candidateName}</div>
                          <a
                            href={`mailto:${application.candidateEmail}`}
                            className="mt-1 block text-xs font-normal text-blue-700 hover:text-blue-900"
                          >
                            {application.candidateEmail}
                          </a>
                          {(application.candidatePhone ||
                            application.candidateLocation) && (
                            <p className="mt-1 text-xs font-normal text-slate-500">
                              {[application.candidatePhone, application.candidateLocation]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-700">
                          {application.jobTitle}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {application.company}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {new Date(application.appliedAt).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-2">
                            <ApplicationStatusBadge
                              status={application.status}
                            />
                            <select
                              aria-label={`Update status for ${application.candidateName}`}
                              value={application.status}
                              disabled={updatingApplicationId === application.id}
                              onChange={(event) => {
                                const { value } = event.target;
                                if (isApplicationStatus(value)) {
                                  void updateApplicationStatus(application.id, value);
                                }
                              }}
                              className="rounded border border-slate-200 bg-white px-1.5 py-1 text-xs text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                              {applicationStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {status.replace(/_/g, " ")}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="px-3 py-4">
                          <button
                            type="button"
                            onClick={() => void downloadResume(application)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
                          >
                            <Download size={15} />
                            Download
                          </button>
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
            id="users"
            aria-labelledby="users-heading"
            className="mb-9 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="users-heading"
                  className="text-xl font-bold text-slate-900"
                >
                  User management
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Sample account records; no real user accounts are connected.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                Demo data
              </span>
            </div>
            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              <label className="relative">
                <span className="sr-only">Search users</span>
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(event) => setUserSearch(event.target.value)}
                  placeholder="Search by name or email"
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <JobFilterSelect
                label="Account status"
                value={userStatus}
                options={[
                  { value: "", label: "All statuses" },
                  { value: "Active", label: "Active" },
                  { value: "Suspended", label: "Suspended" },
                ]}
                onChange={(value) => {
                  if (value === "Active" || value === "Suspended" || value === "") {
                    setUserStatus(value);
                  }
                }}
              />
            </div>
            {filteredUsers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                <Users className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 font-semibold text-slate-800">
                  No matching users
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try a different name, email, or account status.
                </p>
              </div>
            ) : (
              <div className="-mx-5 overflow-x-auto sm:mx-0">
                <table className="w-full min-w-[700px] border-collapse text-left">
                  <thead>
                    <tr className="border-y border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th scope="col" className="px-5 py-3 sm:px-3">
                        User
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Email
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Registered
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Account status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 text-sm font-semibold text-slate-800 sm:px-3">
                          {user.name}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {user.email}
                        </td>
                        <td className="px-3 py-4 text-sm text-slate-600">
                          {user.registeredDate}
                        </td>
                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClassNames[user.status]}`}
                          >
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section
            id="settings"
            aria-labelledby="admin-settings-heading"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="admin-settings-heading"
              className="text-lg font-bold text-slate-900"
            >
              Settings
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Admin settings and access controls require a secure backend and
              are not available in this demo interface.
            </p>
          </section>
        </div>
      </main>

      {(isAddingJob || editingJob) && (
        <AdminDialog
          title={jobFormTitle}
          onClose={() => {
            if (isSavingJob) return;
            setFormSubmissionError("");
            setIsAddingJob(false);
            setEditingJob(null);
          }}
        >
          <AdminJobForm
            key={editingJob?.id ?? "new-job"}
            job={editingJob ?? undefined}
            onSubmit={editingJob ? updateJob : addJob}
            isSubmitting={isSavingJob}
            submissionError={formSubmissionError}
            onCancel={() => {
              if (isSavingJob) return;
              setFormSubmissionError("");
              setIsAddingJob(false);
              setEditingJob(null);
            }}
          />
        </AdminDialog>
      )}

      {jobToDelete && (
        <ConfirmDeleteDialog
          title={`Delete ${jobToDelete.title}?`}
          description="This permanently removes the listing from the backend. The action cannot be undone."
          onCancel={() => {
            if (!isDeletingJob) {
              setDeleteError("");
              setJobToDelete(null);
            }
          }}
          onConfirm={deleteJob}
          isLoading={isDeletingJob}
          error={deleteError}
        />
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
