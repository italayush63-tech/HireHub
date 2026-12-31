"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { AuthTextField, PasswordField } from "@/components/auth/auth-fields";
import { useAuth } from "@/components/auth/auth-provider";
import { isValidEmail } from "@/lib/auth-validation";

type LoginValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type LoginErrors = Partial<Record<keyof LoginValues, string>>;

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [values, setValues] = useState<LoginValues>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = <Field extends keyof LoginValues>(
    field: Field,
    value: LoginValues[Field],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage("");
    setIsError(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    setIsSubmitting(true);

    const nextErrors: LoginErrors = {};
    if (!isValidEmail(values.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!values.password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setIsSubmitting(false);
      return;
    }

    try {
      const user = await login({
        email: values.email.trim(),
        password: values.password,
        rememberMe: values.rememberMe,
      });
      const returnTo = searchParams.get("returnTo");
      const returnToUrl = returnTo?.startsWith("/")
        ? new URL(returnTo, window.location.origin)
        : null;
      const safeReturnTo =
        returnToUrl?.origin === window.location.origin
          ? `${returnToUrl.pathname}${returnToUrl.search}${returnToUrl.hash}`
          : null;
      router.replace(
        safeReturnTo ?? (user.role === "ADMIN" ? "/admin" : "/dashboard"),
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again.",
      );
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const registrationSucceeded = searchParams.get("registered") === "true";
  const welcomeEmailStatus = searchParams.get("welcome");
  const welcomeEmailMessage =
    welcomeEmailStatus === "sent"
      ? " Your welcome email was sent."
      : welcomeEmailStatus === "failed"
        ? " Account creation succeeded, but the welcome email could not be delivered."
        : " Your welcome email is being sent.";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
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

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="password" className="text-sm font-semibold text-slate-700">
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordField
          id="password"
          label=""
          autoComplete="current-password"
          value={values.password}
          onChange={(value) => updateValue("password", value)}
          error={errors.password}
        />
      </div>

      <label className="flex items-center gap-3 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={values.rememberMe}
          onChange={(event) => updateValue("rememberMe", event.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        Remember me
      </label>

      {message && (
        <p
          role={isError ? "alert" : "status"}
          className={`rounded-lg px-4 py-3 text-sm leading-5 ${
            isError
              ? "bg-rose-50 text-rose-800"
              : "bg-blue-50 text-blue-800"
          }`}
        >
          {message}
        </p>
      )}
      {registrationSucceeded && !message && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800"
        >
          Account created successfully. You can now log in.{welcomeEmailMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting && <LoaderCircle size={18} className="animate-spin" />}
        {isSubmitting ? "Signing in..." : "Log in"}
      </button>

      <p className="pt-1 text-center text-sm text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-blue-600 hover:text-blue-800"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
