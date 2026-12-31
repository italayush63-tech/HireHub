"use client";

import JobFilterSelect from "@/components/job-filter-select";
import SaveJobButton from "@/components/save-job-button";
import { useSavedJobs } from "@/components/saved-jobs-provider";
import SiteHeader from "@/components/site-header";
import Link from "next/link";
import { useEffect, useState } from "react";
import { searchJobs } from "@/lib/jobs-api";
import { toDisplayJob } from "@/lib/job-display";
import type { Job } from "@/data/jobs";
import type {
  ApiEmploymentType,
  JobSalaryCurrency,
  JobSalaryPeriod,
  JobSortOrder,
} from "@/types/job-api";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Building2,
  Code2,
  Palette,
  BarChart3,
  Megaphone,
  Users,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

const categories = [
  { name: "Technology", icon: Code2 },
  { name: "Design", icon: Palette },
  { name: "Marketing", icon: Megaphone },
  { name: "Data & Analytics", icon: BarChart3 },
  { name: "Management", icon: Users },
  { name: "Business", icon: BriefcaseBusiness },
];

const employmentTypes: { label: string; value: ApiEmploymentType }[] = [
  { label: "Full-time", value: "FULL_TIME" },
  { label: "Part-time", value: "PART_TIME" },
  { label: "Internship", value: "INTERNSHIP" },
  { label: "Remote", value: "REMOTE" },
];

const isSortOption = (value: string): value is JobSortOrder =>
  ["newest", "salary-desc", "salary-asc", "title-asc", "title-desc"].includes(
    value,
  );

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<JobSortOrder>("newest");
  const [salaryCurrency, setSalaryCurrency] = useState<JobSalaryCurrency | "">("");
  const [salaryPeriod, setSalaryPeriod] = useState<JobSalaryPeriod | "">("");
  const [minimumSalary, setMinimumSalary] = useState("");
  const [maximumSalary, setMaximumSalary] = useState("");
  const {
    error: savedJobsError,
    retry: retrySavedJobs,
  } = useSavedJobs();

  useEffect(() => {
    let isCurrent = true;
    const salaryBasisSelected = Boolean(salaryCurrency && salaryPeriod);
    const effectiveSort =
      sortBy.startsWith("salary-") && !salaryBasisSelected
        ? "newest"
        : sortBy;
    const apiEmploymentType = employmentTypes.find(
      (type) => type.value === employmentType,
    )?.value;
    const timer = window.setTimeout(() => {
      setIsLoadingJobs(true);
      setJobsError("");
      searchJobs({
        page,
        size: 12,
        search,
        location,
        employmentType: apiEmploymentType,
        category,
        salaryCurrency: salaryBasisSelected ? salaryCurrency || undefined : undefined,
        salaryPeriod: salaryBasisSelected ? salaryPeriod || undefined : undefined,
        minimumSalary:
          salaryBasisSelected && minimumSalary
            ? Number(minimumSalary)
            : undefined,
        maximumSalary:
          salaryBasisSelected && maximumSalary
            ? Number(maximumSalary)
            : undefined,
        sort: effectiveSort,
      })
        .then((result) => {
          if (!isCurrent) return;
          setJobs(result.content.map(toDisplayJob));
          setTotalJobs(result.totalElements);
          setTotalPages(result.totalPages);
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
    }, 250);

    return () => {
      isCurrent = false;
      window.clearTimeout(timer);
    };
  }, [
    category,
    employmentType,
    loadAttempt,
    location,
    maximumSalary,
    minimumSalary,
    page,
    salaryCurrency,
    salaryPeriod,
    search,
    sortBy,
  ]);

  const retryLoadingJobs = () => {
    setLoadAttempt((current) => current + 1);
  };

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "salary-desc", label: "Highest salary" },
    { value: "salary-asc", label: "Lowest salary" },
    { value: "title-asc", label: "Job title (A–Z)" },
    { value: "title-desc", label: "Job title (Z–A)" },
  ];
  const filteredJobs = jobs;
  const salaryBasisSelected = Boolean(salaryCurrency && salaryPeriod);
  const salarySortNeedsBasis = sortBy.startsWith("salary-") && !salaryBasisSelected;

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setEmploymentType("");
    setCategory("");
    setSortBy("newest");
    setSalaryCurrency("");
    setSalaryPeriod("");
    setMinimumSalary("");
    setMaximumSalary("");
    setPage(0);
  };

  const hasActiveFilters =
    search !== "" ||
    location !== "" ||
    employmentType !== "" ||
    category !== "" ||
    sortBy !== "newest" ||
    salaryCurrency !== "" ||
    salaryPeriod !== "" ||
    minimumSalary !== "" ||
    maximumSalary !== "";

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <SiteHeader />

      {/* HERO */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="mx-auto max-w-7xl px-6 py-24 text-center">
          <span className="inline-block rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700">
            Your career journey starts here
          </span>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Find the job that
            <span className="text-blue-600"> moves you forward.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-500">
            Discover opportunities from leading companies and take the next
            step towards a career you&apos;ll love.
          </p>

          {/* SEARCH */}
          <div className="mx-auto mt-10 flex max-w-4xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-xl shadow-blue-100/50 md:flex-row">
            <div className="flex flex-1 items-center gap-3 px-4">
              <Search className="h-5 w-5 text-blue-600" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                aria-label="Search job title, company, or skill"
                placeholder="Job title, company, or skill"
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <div className="hidden h-10 w-px self-center bg-slate-200 md:block" />

            <div className="flex flex-1 items-center gap-3 px-4">
              <MapPin className="h-5 w-5 text-blue-600" />
              <input
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(0);
                }}
                aria-label="Search by location"
                placeholder="City or location"
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <a
              href="#jobs"
              className="rounded-xl bg-blue-600 px-8 py-4 text-sm font-bold text-white hover:bg-blue-700"
            >
              Search Jobs
            </a>
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Popular: <span className="font-medium text-slate-700">React Developer</span>,
            <span className="font-medium text-slate-700"> Data Analyst</span>,
            <span className="font-medium text-slate-700"> UI Designer</span>
          </p>
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="font-semibold text-blue-600">EXPLORE OPPORTUNITIES</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Browse by category
            </h2>
          </div>
          <a href="#jobs" className="hidden items-center gap-2 text-sm font-semibold text-blue-600 sm:flex">
            Explore all <ArrowRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <div
                key={category.name}
                className="rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Icon size={24} />
                </div>
                <h3 className="text-sm font-bold">{category.name}</h3>
                <p className="mt-2 text-xs text-slate-500">Explore roles</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* JOB LISTINGS */}
      <section id="jobs" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10">
            <p className="font-semibold text-blue-600">LATEST OPPORTUNITIES</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Find your next role
            </h2>
            <p className="mt-3 text-slate-500">
              Explore opportunities from companies hiring right now.
            </p>
          </div>

          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold">Filter and sort jobs</h3>
              </div>
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={15} />
                Clear all filters
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-sm font-medium text-slate-700">
                Location
                <input
                  value={location}
                  onChange={(event) => {
                    setLocation(event.target.value);
                    setPage(0);
                  }}
                  placeholder="Any location"
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <JobFilterSelect
                label="Employment type"
                value={employmentType}
                options={[
                  { value: "", label: "All types" },
                  ...employmentTypes.map((type) => ({
                    value: type.value,
                    label: type.label,
                  })),
                ]}
                onChange={(value) => {
                  setEmploymentType(value);
                  setPage(0);
                }}
              />
              <JobFilterSelect
                label="Category"
                value={category}
                options={[
                  { value: "", label: "All categories" },
                  ...categories.map(({ name }) => ({
                    value: name,
                    label: name,
                  })),
                ]}
                onChange={(value) => {
                  setCategory(value);
                  setPage(0);
                }}
              />
              <JobFilterSelect
                label="Sort by"
                value={sortBy}
                options={sortOptions}
                onChange={(value) => {
                  if (isSortOption(value)) {
                    setSortBy(value);
                    setPage(0);
                  }
                }}
              />
              <JobFilterSelect
                label="Salary currency"
                value={salaryCurrency}
                options={[
                  { value: "", label: "Any currency" },
                  { value: "USD", label: "USD" },
                  { value: "INR", label: "INR" },
                  { value: "EUR", label: "EUR" },
                  { value: "GBP", label: "GBP" },
                ]}
                onChange={(value) => {
                  if (
                    value === "" ||
                    value === "USD" ||
                    value === "INR" ||
                    value === "EUR" ||
                    value === "GBP"
                  ) {
                    setSalaryCurrency(value);
                    setPage(0);
                  }
                }}
              />
              <JobFilterSelect
                label="Salary period"
                value={salaryPeriod}
                options={[
                  { value: "", label: "Any pay period" },
                  { value: "HOUR", label: "Per hour" },
                  { value: "MONTH", label: "Per month" },
                  { value: "YEAR", label: "Per year" },
                  { value: "UNSPECIFIED", label: "Unspecified" },
                ]}
                onChange={(value) => {
                  if (
                    value === "" ||
                    value === "HOUR" ||
                    value === "MONTH" ||
                    value === "YEAR" ||
                    value === "UNSPECIFIED"
                  ) {
                    setSalaryPeriod(value);
                    setPage(0);
                  }
                }}
              />
              <label className="text-sm font-medium text-slate-700">
                Minimum salary
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={minimumSalary}
                  disabled={!salaryBasisSelected}
                  onChange={(event) => {
                    setMinimumSalary(event.target.value);
                    setPage(0);
                  }}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Maximum salary
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={maximumSalary}
                  disabled={!salaryBasisSelected}
                  onChange={(event) => {
                    setMaximumSalary(event.target.value);
                    setPage(0);
                  }}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </label>
            </div>
            {salarySortNeedsBasis && (
              <p className="mt-4 text-sm text-amber-700" role="status">
                Choose a salary currency and pay period to apply salary sorting.
              </p>
            )}
          </div>

          <p className="mb-4 text-sm text-slate-500" aria-live="polite">
            Showing <span className="font-semibold text-slate-700">{filteredJobs.length}</span>{" "}
            of {totalJobs} matching jobs
          </p>

          {savedJobsError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white px-4 py-3"
            >
              <p className="text-sm text-rose-700">
                Could not load your saved jobs: {savedJobsError}
              </p>
              <button
                type="button"
                onClick={retrySavedJobs}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          )}

          {isLoadingJobs ? (
            <div
              role="status"
              className="rounded-xl bg-white p-10 text-center text-slate-500"
            >
              Loading job listings…
            </div>
          ) : jobsError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-white p-8 text-center"
            >
              <p className="font-semibold text-rose-700">
                Could not load jobs from the backend.
              </p>
              <p className="mt-2 text-sm text-slate-600">{jobsError}</p>
              <button
                type="button"
                onClick={retryLoadingJobs}
                className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center text-slate-500">
              {hasActiveFilters
                ? "No jobs match the selected filters."
                : "No job listings are available yet."}
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-xl text-2xl font-bold ${job.color}`}
                        >
                          {job.logo}
                        </div>

                        <div>
                          <h3 className="text-lg font-bold">{job.title}</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {job.company}
                          </p>
                        </div>
                      </div>

                      <SaveJobButton jobId={job.id} jobTitle={job.title} />
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <BriefcaseBusiness size={14} /> {job.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building2 size={14} /> {job.salary}
                      </span>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                      <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        {job.category}
                      </span>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        View Details <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Job result pages"
                  className="mt-8 flex items-center justify-center gap-4"
                >
                  <button
                    type="button"
                    disabled={page === 0 || isLoadingJobs}
                    onClick={() => setPage((current) => Math.max(0, current - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-slate-600">
                    Page {page + 1} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page + 1 >= totalPages || isLoadingJobs}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages - 1, current + 1))
                    }
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 sm:flex-row">
          <p className="text-2xl font-extrabold">
            Hire<span className="text-blue-400">Hub</span>
          </p>
          <p className="text-sm text-slate-400">
            Connecting talent with opportunity.
          </p>
          <p className="text-xs text-slate-500">
            © 2026 HireHub. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}