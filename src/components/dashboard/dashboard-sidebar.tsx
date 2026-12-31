"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import {
  BriefcaseBusiness,
  FileText,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";

const navigationItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "#applications", label: "My Applications", icon: FileText },
  { href: "#saved-jobs", label: "Saved Jobs", icon: BriefcaseBusiness },
  { href: "#profile", label: "My Profile", icon: UserRound },
  { href: "#settings", label: "Settings", icon: Settings },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      onNavigate?.();
      router.replace("/");
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to log out.",
      );
    }
  };

  return (
    <div className="flex h-full flex-col">
      <Link
        href="/"
        onClick={onNavigate}
        className="mb-9 text-2xl font-extrabold tracking-tight"
      >
        Hire<span className="text-blue-600">Hub</span>
      </Link>

      <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
        Dashboard
      </p>
      {user && (
        <p className="mb-3 truncate px-3 text-xs text-slate-500">
          Signed in as {user.fullName}
        </p>
      )}
      <nav aria-label="Dashboard navigation" className="space-y-1">
        {navigationItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              aria-current={index === 0 ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                index === 0
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-slate-100 pt-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <House size={18} />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <LogOut size={18} />
          Logout
        </button>
        {logoutError && (
          <p role="alert" className="px-3 text-xs text-rose-700">
            {logoutError}
          </p>
        )}
      </div>
    </div>
  );
}

export default function DashboardSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Hire<span className="text-blue-600">Hub</span>
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-dashboard-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            Menu
          </button>
        </div>
        {mobileOpen && (
          <div
            id="mobile-dashboard-navigation"
            className="mt-4 max-h-[75vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
          >
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        )}
      </div>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-white px-5 py-7 lg:flex">
        <SidebarContent />
      </aside>
    </>
  );
}
