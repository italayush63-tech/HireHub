import type { ReactNode } from "react";
import SiteHeader from "@/components/site-header";

type AuthPageLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export default function AuthPageLayout({
  title,
  description,
  children,
}: AuthPageLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
        <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-blue-100/40 sm:p-8">
          <div className="mb-7 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          </div>
          {children}
        </section>
        <p className="mx-auto mt-5 max-w-md text-center text-xs leading-5 text-slate-500">
          Your account is protected with secure, server-managed authentication.
        </p>
      </main>
    </div>
  );
}
