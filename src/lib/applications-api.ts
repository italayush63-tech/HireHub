import { getApiBaseUrl } from "@/lib/api-base-url";
import type {
  ApplicationResponse,
  ApplicationStatusUpdateResponse,
  ApplicationSubmissionResponse,
  ApplicationStatus,
} from "@/types/application";
import type { EmailDeliveryResponse } from "@/types/auth";

export class ApplicationApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApplicationApiError";
    this.status = status;
  }
}

async function requestResponse(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (
    init.body &&
    !(typeof FormData !== "undefined" && init.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Authorization", `Bearer ${accessToken}`);

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const responseText = await response.text();
    let message: string | undefined;
    if (responseText) {
      try {
        const parsed: unknown = JSON.parse(responseText);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "message" in parsed &&
          typeof parsed.message === "string"
        ) {
          message = parsed.message.trim();
        }
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
      }
    }

    throw new ApplicationApiError(
      message ||
        `The application request failed with status ${response.status}.`,
      response.status,
    );
  }

  return response;
}

async function requestJson<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await requestResponse(path, accessToken, init);
  return response.json();
}

function assertApplicationId(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The application ID must be a positive integer.");
  }
}

function assertJobId(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("The job ID must be a positive integer.");
  }
}

export function applyForJob(
  jobId: number,
  resume: File,
  coverLetter: string,
  accessToken: string,
): Promise<ApplicationSubmissionResponse> {
  assertJobId(jobId);
  const formData = new FormData();
  formData.append("resume", resume);
  formData.append("coverLetter", coverLetter);
  return requestJson<ApplicationSubmissionResponse>(
    `/applications/${jobId}`,
    accessToken,
    {
      method: "POST",
      body: formData,
    },
  );
}

export function getMyApplications(
  accessToken: string,
): Promise<ApplicationResponse[]> {
  return requestJson<ApplicationResponse[]>("/applications/my", accessToken);
}

export function getApplication(
  applicationId: number,
  accessToken: string,
): Promise<ApplicationResponse> {
  assertApplicationId(applicationId);
  return requestJson<ApplicationResponse>(
    `/applications/${applicationId}`,
    accessToken,
  );
}

export function getAdminApplications(
  accessToken: string,
): Promise<ApplicationResponse[]> {
  return requestJson<ApplicationResponse[]>(
    "/admin/applications",
    accessToken,
  );
}

export function updateApplicationStatus(
  applicationId: number,
  status: ApplicationStatus,
  accessToken: string,
): Promise<ApplicationStatusUpdateResponse> {
  assertApplicationId(applicationId);
  return requestJson<ApplicationStatusUpdateResponse>(
    `/admin/applications/${applicationId}/status`,
    accessToken,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

export function getEmailDeliveryStatus(
  notificationId: number,
  accessToken: string,
): Promise<EmailDeliveryResponse> {
  assertApplicationId(notificationId);
  return requestJson<EmailDeliveryResponse>(
    `/email-notifications/${notificationId}`,
    accessToken,
  );
}

export async function withdrawApplication(
  applicationId: number,
  accessToken: string,
): Promise<void> {
  assertApplicationId(applicationId);
  await requestResponse(`/applications/${applicationId}`, accessToken, {
    method: "DELETE",
  });
}

export async function downloadApplicationResume(
  applicationId: number,
  accessToken: string,
): Promise<Blob> {
  assertApplicationId(applicationId);
  const response = await requestResponse(
    `/applications/${applicationId}/resume`,
    accessToken,
  );
  return response.blob();
}

export async function withApplicationAccessToken<Result>(
  accessToken: string | null,
  refreshAccessToken: () => Promise<string>,
  request: (token: string) => Promise<Result>,
): Promise<Result> {
  let token = accessToken ?? (await refreshAccessToken());
  try {
    return await request(token);
  } catch (error) {
    if (!(error instanceof ApplicationApiError) || error.status !== 401) {
      throw error;
    }
    token = await refreshAccessToken();
    return request(token);
  }
}
