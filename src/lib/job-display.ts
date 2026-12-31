import type { Job, JobFields } from "@/data/jobs";
import type { ApiEmploymentType, JobRequest, JobResponse } from "@/types/job-api";

const labelByEmploymentType: Record<ApiEmploymentType, Job["type"]> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  INTERNSHIP: "Internship",
  REMOTE: "Remote",
};

const employmentTypeByLabel: Record<Job["type"], ApiEmploymentType> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Internship: "INTERNSHIP",
  Remote: "REMOTE",
};

export function toDisplayEmploymentType(
  employmentType: ApiEmploymentType,
): Job["type"] {
  return labelByEmploymentType[employmentType];
}

export function toDisplayJob(job: JobResponse): Job {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    type: toDisplayEmploymentType(job.employmentType),
    salary: job.salary,
    logo: job.company.trim().charAt(0).toUpperCase() || "J",
    color: "bg-blue-100 text-blue-600",
    category: job.category,
    description: job.description,
    skills: job.skills,
  };
}

export function toJobRequest(fields: JobFields): JobRequest {
  return {
    title: fields.title,
    company: fields.company,
    location: fields.location,
    employmentType: employmentTypeByLabel[fields.type],
    salary: fields.salary,
    category: fields.category,
    description: fields.description,
    skills: fields.skills,
  };
}
