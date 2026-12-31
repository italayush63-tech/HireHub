import { getApiBaseUrl } from "@/lib/api-base-url";
import type {
  AuthResponse,
  AuthUser,
  LoginCredentials,
  RegistrationData,
  RegistrationResponse,
} from "@/types/auth";

type AuthErrorResponse = {
  message?: string;
  validationErrors?: Record<string, string>;
};

export class AuthApiError extends Error {
  status: number;
  validationErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    validationErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "AuthApiError";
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
    credentials: "include",
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const responseText = await response.text();
    let payload: AuthErrorResponse | undefined;
    if (responseText) {
      try {
        const parsed: unknown = JSON.parse(responseText);
        if (typeof parsed === "object" && parsed !== null) {
          payload = parsed as AuthErrorResponse;
        }
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
      }
    }

    const details = Object.values(payload?.validationErrors ?? {}).join(" ");
    const message = [
      payload?.message?.trim(),
      details,
    ].filter(Boolean).join(" ") ||
      `The authentication request failed with status ${response.status}.`;

    throw new AuthApiError(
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

export async function register(
  data: RegistrationData,
): Promise<RegistrationResponse> {
  return requestJson<RegistrationResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function login(
  credentials: LoginCredentials,
): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function refreshSession(): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/auth/refresh", { method: "POST" });
}

export async function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return requestJson<AuthUser>("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function logout(): Promise<void> {
  await requestResponse("/auth/logout", { method: "POST" });
}
