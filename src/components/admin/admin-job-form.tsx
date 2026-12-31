"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { EmploymentType, Job, JobFields } from "@/data/jobs";

type AdminJobFormProps = {
  job?: Job;
  onSubmit: (fields: JobFields) => void | Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  submissionError?: string;
};

type JobFormErrors = Partial<Record<keyof JobFields, string>>;

const employmentTypes: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Internship",
  "Remote",
];

const emptyFields: JobFields = {
  title: "",
  company: "",
  location: "",
  type: "Full-time",
  salary: "",
  category: "",
  description: "",
  skills: [],
};

function isEmploymentType(value: string): value is EmploymentType {
  return employmentTypes.some((type) => type === value);
}

function getFields(job?: Job): JobFields {
  if (!job) return emptyFields;

  return {
    title: job.title,
    company: job.company,
    location: job.location,
    type: job.type,
    salary: job.salary,
    category: job.category,
    description: job.description,
    skills: [...job.skills],
  };
}

export default function AdminJobForm({
  job,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submissionError = "",
}: AdminJobFormProps) {
  const [fields, setFields] = useState<JobFields>(() => getFields(job));
  const [skillsText, setSkillsText] = useState(
    () => getFields(job).skills.join(", "),
  );
  const [errors, setErrors] = useState<JobFormErrors>({});

  const updateField = <Field extends keyof JobFields>(
    field: Field,
    value: JobFields[Field],
  ) => {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const skills = skillsText
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    const nextFields = {
      ...fields,
      title: fields.title.trim(),
      company: fields.company.trim(),
      location: fields.location.trim(),
      salary: fields.salary.trim(),
      category: fields.category.trim(),
      description: fields.description.trim(),
      skills,
    };
    const nextErrors: JobFormErrors = {};

    if (!nextFields.title) nextErrors.title = "Enter a job title.";
    if (!nextFields.company) nextErrors.company = "Enter a company name.";
    if (!nextFields.location) nextErrors.location = "Enter a job location.";
    if (!nextFields.salary) nextErrors.salary = "Enter a salary range.";
    if (!nextFields.category) nextErrors.category = "Enter a job category.";
    if (!nextFields.description) {
      nextErrors.description = "Enter a job description.";
    }
    if (skills.length === 0) {
      nextErrors.skills = "Add at least one required skill.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      onSubmit(nextFields);
    }
  };

  const inputClassName =
    "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submissionError && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {submissionError}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">
          Job title
          <input
            value={fields.title}
            onChange={(event) => updateField("title", event.target.value)}
            aria-invalid={Boolean(errors.title)}
            className={inputClassName}
          />
          {errors.title && <FieldError message={errors.title} />}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Company
          <input
            value={fields.company}
            onChange={(event) => updateField("company", event.target.value)}
            aria-invalid={Boolean(errors.company)}
            className={inputClassName}
          />
          {errors.company && <FieldError message={errors.company} />}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Location
          <input
            value={fields.location}
            onChange={(event) => updateField("location", event.target.value)}
            aria-invalid={Boolean(errors.location)}
            className={inputClassName}
          />
          {errors.location && <FieldError message={errors.location} />}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Employment type
          <select
            value={fields.type}
            onChange={(event) => {
              if (isEmploymentType(event.target.value)) {
                updateField("type", event.target.value);
              }
            }}
            className={inputClassName}
          >
            {employmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Salary
          <input
            value={fields.salary}
            onChange={(event) => updateField("salary", event.target.value)}
            placeholder="e.g. ₹8–12 LPA"
            aria-invalid={Boolean(errors.salary)}
            className={inputClassName}
          />
          {errors.salary && <FieldError message={errors.salary} />}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Category
          <input
            value={fields.category}
            onChange={(event) => updateField("category", event.target.value)}
            aria-invalid={Boolean(errors.category)}
            className={inputClassName}
          />
          {errors.category && <FieldError message={errors.category} />}
        </label>
      </div>

      <label className="block text-sm font-semibold text-slate-700">
        Description
        <textarea
          rows={4}
          value={fields.description}
          onChange={(event) => updateField("description", event.target.value)}
          aria-invalid={Boolean(errors.description)}
          className={inputClassName}
        />
        {errors.description && <FieldError message={errors.description} />}
      </label>

      <label className="block text-sm font-semibold text-slate-700">
        Required skills (comma-separated)
        <input
          value={skillsText}
          onChange={(event) => {
            setSkillsText(event.target.value);
            updateField(
              "skills",
              event.target.value
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean),
            );
          }}
          placeholder="React, TypeScript, CSS"
          aria-invalid={Boolean(errors.skills)}
          className={inputClassName}
        />
        {errors.skills && <FieldError message={errors.skills} />}
      </label>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? job
              ? "Saving changes…"
              : "Adding job…"
            : job
              ? "Save changes"
              : "Add job"}
        </button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <span role="alert" className="mt-1 block text-xs font-normal text-red-600">
      {message}
    </span>
  );
}
