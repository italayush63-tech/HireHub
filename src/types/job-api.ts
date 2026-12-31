export type ApiEmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "INTERNSHIP"
  | "REMOTE";

export type JobSortOrder =
  | "newest"
  | "salary-asc"
  | "salary-desc"
  | "title-asc"
  | "title-desc";

export type JobSalaryCurrency = "USD" | "INR" | "EUR" | "GBP";
export type JobSalaryPeriod = "HOUR" | "MONTH" | "YEAR" | "UNSPECIFIED";

export type JobSearchParameters = {
  page?: number;
  size?: number;
  search?: string;
  location?: string;
  employmentType?: ApiEmploymentType;
  category?: string;
  salaryCurrency?: JobSalaryCurrency;
  salaryPeriod?: JobSalaryPeriod;
  minimumSalary?: number;
  maximumSalary?: number;
  sort?: JobSortOrder;
};

export type JobRequest = {
  title: string;
  company: string;
  location: string;
  employmentType: ApiEmploymentType;
  salary: string;
  category: string;
  description: string;
  skills: string[];
};

export type JobResponse = JobRequest & {
  id: number;
  createdAt: string;
  updatedAt: string;
};

export type SavedJobResponse = {
  id: number;
  jobId: number;
  title: string;
  company: string;
  location: string;
  employmentType: ApiEmploymentType;
  salary: string;
  savedAt: string;
};

export type SavedJobCheckResponse = {
  jobId: number;
  saved: boolean;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};

export type ApiErrorResponse = {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  validationErrors?: Record<string, string>;
};
