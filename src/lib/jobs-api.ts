import type {
  ApiErrorResponse,
  JobSearchParameters,
  JobRequest,
  JobResponse,
  PageResponse,
  SavedJobCheckResponse,
  SavedJobResponse,
} from "@/types/job-api";
import { getApiBaseUrl } from "@/lib/api-base-url";

export class JobApiError extends Error {
  status: number;
  validationErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    validationErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "JobApiError";
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

async function requestResponse(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const responseText = await response.text();
    let payload: ApiErrorResponse | undefined;

    if (responseText) {
      try {
        const parsed: unknown = JSON.parse(responseText);
        if (typeof parsed === "object" && parsed !== null) {
          payload = parsed as ApiErrorResponse;
        }
      } catch (error) {
        if (!(error instanceof SyntaxError)) {
          throw error;
        }
      }
    }

    const validationMessages = Object.values(payload?.validationErrors ?? {});
    const validationDetails = validationMessages.join(" ");
    const apiMessage = payload?.message?.trim();
    const message = apiMessage
      ? [apiMessage, validationDetails].filter(Boolean).join(" ")
      : validationDetails ||
        `The API request failed with status ${response.status}.`;

    throw new JobApiError(
      message,
      response.status,
      payload?.validationErrors ?? {},
    );
  }

  return response;
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await requestResponse(path, init);
  return response.json();
}

type JobPage = PageResponse<JobResponse>;

export async function searchJobs(
  parameters: JobSearchParameters = {},
): Promise<PageResponse<JobResponse>> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(parameters)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }
  return requestJson<JobPage>(`/jobs?${query.toString()}`);
}

export async function getAllJobs(): Promise<JobResponse[]> {
  const pageSize = 100;
  const firstPage = await requestJson<JobPage>(
    `/jobs?page=0&size=${pageSize}`,
  );
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.totalPages - 1) },
      (_, index) =>
        requestJson<JobPage>(`/jobs?page=${index + 1}&size=${pageSize}`),
    ),
  );

  return [firstPage, ...remainingPages].flatMap((page) => page.content);
}

export async function getJobById(id: number): Promise<JobResponse> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }

  return requestJson<JobResponse>(`/jobs/${id}`);
}

export async function createJob(
  jobData: JobRequest,
  accessToken: string,
): Promise<JobResponse> {
  return requestJson<JobResponse>("/jobs", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(jobData),
  });
}

export async function updateJob(
  id: number,
  jobData: JobRequest,
  accessToken: string,
): Promise<JobResponse> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }

  return requestJson<JobResponse>(`/jobs/${id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(jobData),
  });
}

export async function deleteJob(id: number, accessToken: string): Promise<void> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }

  await requestResponse(`/jobs/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function getSavedJobs(
  accessToken: string,
): Promise<SavedJobResponse[]> {
  return requestJson<SavedJobResponse[]>("/saved-jobs", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function getSavedJobStatus(
  id: number,
  accessToken: string,
): Promise<SavedJobCheckResponse> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }

  return requestJson<SavedJobCheckResponse>(`/saved-jobs/check/${id}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function saveJob(
  id: number,
  accessToken: string,
): Promise<SavedJobResponse> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }

  return requestJson<SavedJobResponse>(`/saved-jobs/${id}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function removeSavedJob(
  id: number,
  accessToken: string,
): Promise<void> {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }

  await requestResponse(`/saved-jobs/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
