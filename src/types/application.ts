import type { EmailDeliveryResponse } from "@/types/auth";

export type ApplicationStatus =
  | "APPLIED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "REJECTED"
  | "HIRED";

export const applicationStatuses: ApplicationStatus[] = [
  "APPLIED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "REJECTED",
  "HIRED",
];

export type ApplicationResponse = {
  id: number;
  jobId: number;
  jobTitle: string;
  company: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string | null;
  candidateLocation: string | null;
  resumeFileName: string;
  resumeContentType: string;
  resumeSizeBytes: number;
  coverLetter: string | null;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
};

export type ApplicationSubmissionResponse = {
  application: ApplicationResponse;
  confirmationEmail: EmailDeliveryResponse;
};

export type ApplicationStatusUpdateResponse = {
  application: ApplicationResponse;
  statusEmail: EmailDeliveryResponse | null;
};

