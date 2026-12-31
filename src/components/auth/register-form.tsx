"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { AuthTextField, PasswordField } from "@/components/auth/auth-fields";
import { isValidEmail } from "@/lib/auth-validation";
import { register } from "@/lib/auth-api";

type RegistrationValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptsTerms: boolean;
};

type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

const initialValues: RegistrationValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptsTerms: false,
};

function validate(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = "Enter your full name.";
  }
  if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
  } else if (values.password.length > 72) {
    errors.password = "Use no more than 72 characters.";
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  if (!values.acceptsTerms) {
    errors.acceptsTerms = "You must agree before creating an account.";
  }

  return errors;
}

export default function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = <Field extends keyof RegistrationValues>(
    field: Field,
    value: RegistrationValues[Field],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      router.replace(
        `/login?registered=true&welcome=${response.welcomeEmail.status.toLowerCase()}`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <AuthTextField
        id="fullName"
        label="Full name"
        type="text"
        autoComplete="name"
        value={values.fullName}
        onChange={(value) => updateValue("fullName", value)}
        error={errors.fullName}
        placeholder="Your name"
      />

      <AuthTextField
        id="email"
        label="Email address"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={(value) => updateValue("email", value)}
        error={errors.email}
        placeholder="you@example.com"
      />

      <PasswordField
        id="password"
        label="Password"
        autoComplete="new-password"
        value={values.password}
        onChange={(value) => updateValue("password", value)}
        error={errors.password}
      />
      <p className="-mt-3 text-xs text-slate-500">
        Use at least 8 characters.
      </p>

      <PasswordField
        id="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={(value) => updateValue("confirmPassword", value)}
        error={errors.confirmPassword}
      />

      <div>
        <label className="flex items-start gap-3 text-sm leading-5 text-slate-600">
          <input
            type="checkbox"
            checked={values.acceptsTerms}
            onChange={(event) =>
              updateValue("acceptsTerms", event.target.checked)
            }
            aria-invalid={Boolean(errors.acceptsTerms)}
            aria-describedby={
              errors.acceptsTerms ? "acceptsTerms-error" : undefined
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>
            I agree to the <span className="font-semibold text-slate-800">Terms and Conditions</span>.
          </span>
        </label>
        {errors.acceptsTerms && (
          <p
            id="acceptsTerms-error"
            role="alert"
            className="mt-1.5 text-xs text-red-600"
          >
            {errors.acceptsTerms}
          </p>
        )}
      </div>

      {message && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-800">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting && <LoaderCircle size={18} className="animate-spin" />}
        {isSubmitting ? "Creating account..." : "Create Account"}
      </button>

      <p className="pt-1 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-blue-600 hover:text-blue-800"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
