"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { AuthTextField } from "@/components/auth/auth-fields";
import { isValidEmail, yieldToBrowser } from "@/lib/auth-validation";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);
    await yieldToBrowser();

    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      setIsSubmitting(false);
      return;
    }

    setError("");
    setMessage(
      "Password recovery is not connected yet. No reset email was sent.",
    );
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <AuthTextField
        id="email"
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(value) => {
          setEmail(value);
          setError("");
          setMessage("");
        }}
        error={error}
        placeholder="you@example.com"
      />

      {message && (
        <p
          role="status"
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm leading-5 text-blue-800"
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting && <LoaderCircle size={18} className="animate-spin" />}
        {isSubmitting ? "Checking..." : "Continue"}
      </button>

      <p className="pt-1 text-center text-sm text-slate-600">
        Remembered your password?{" "}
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
