import type { Metadata } from "next";
import AuthPageLayout from "@/components/auth/auth-page-layout";
import ForgotPasswordForm from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Password recovery | HireHub",
  description: "Enter the email address associated with your HireHub account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthPageLayout
      title="Reset your password"
      description="Enter your email address to continue with password recovery."
    >
      <ForgotPasswordForm />
    </AuthPageLayout>
  );
}
