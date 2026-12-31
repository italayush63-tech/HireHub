import type { Metadata } from "next";
import AuthPageLayout from "@/components/auth/auth-page-layout";
import RegisterForm from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create an account | HireHub",
  description: "Create your HireHub account to explore career opportunities.",
};

export default function RegisterPage() {
  return (
    <AuthPageLayout
      title="Create your account"
      description="Join HireHub and get ready for your next opportunity."
    >
      <RegisterForm />
    </AuthPageLayout>
  );
}
