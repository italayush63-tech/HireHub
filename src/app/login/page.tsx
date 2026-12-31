import type { Metadata } from "next";
import { Suspense } from "react";
import AuthPageLayout from "@/components/auth/auth-page-layout";
import LoginForm from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in | HireHub",
  description: "Log in to your HireHub account.",
};

export default function LoginPage() {
  return (
    <AuthPageLayout
      title="Welcome back"
      description="Log in to continue exploring opportunities on HireHub."
    >
      <Suspense
        fallback={
          <div
            role="status"
            className="py-4 text-center text-sm text-slate-500"
          >
            Loading sign-in…
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthPageLayout>
  );
}
