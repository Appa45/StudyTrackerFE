
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookLogo from "../BookLogo";
import { BookOpen, GraduationCap, LayoutDashboard, Menu, Plus, Sparkles, X, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { dashboardByRole, useAuth, type UserRole } from "../../app/contexts/AuthContext";

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

// Student navigation
const studentNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Topics",
    href: "/dashboard/topics",
    icon: BookOpen,
  },
   {
    label: "Courses",
    href: "/dashboard/courses",
    icon: GraduationCap,
  },
  {
    label: "AI Tutor",
    href: "/dashboard/ai-tutor",
    icon: Sparkles,
  },
];

// Teacher navigation
const teacherNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard/teacher",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Class",
    href: "/dashboard/teacher/class",
    icon: BookOpen,
  },
  {
    label: "Create Class",
    href: "/dashboard/teacher/createClass",
    icon: Plus,
  },
];

// Admin navigation
const adminNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
    exact: true,
  },
];

// Navigation configuration by role
const navigationByRole: Record<
  UserRole,
  NavigationItem[]
> = {
  student: studentNavigation,
  teacher: teacherNavigation,
  admin: adminNavigation,
};

// Dashboard URL by role
const roleLabels: Record<UserRole, string> = {
  student: "Student",
  teacher: "Teacher",
  admin: "Administrator",
};

export default function Sidebar() {
  const pathname = usePathname();
  return <SidebarContent key={pathname} pathname={pathname} />;
}

function SidebarContent({ pathname }: { pathname: string }) {
  const { user, isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [mobileOpen]);

  // Get navigation based on authenticated user role
  const navigation = user
    ? navigationByRole[user.role]
    : [];

  const dashboardHref = user
    ? dashboardByRole[user.role]
    : "/login";

  // Find the most specific active navigation item
  const activeHref = navigation
    .filter((item) =>
      item.exact
        ? pathname === item.href
        : pathname === item.href ||
          pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0]
    ?.href;

  // Logout authenticated user
  async function handleLogout() {
    try {
      setIsLoggingOut(true);
      setError("");

      await logout();

    } catch (error) {
      console.error("Logout error:", error);

      setError(
        "Unable to logout. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setMobileOpen(true)}
        aria-label="Open navigation" aria-expanded={mobileOpen} aria-controls="study-sidebar"
        className="fixed left-3 top-3 z-40 rounded-xl border border-slate-200 bg-white p-2.5 text-indigo-700 shadow-md lg:hidden">
        <Menu size={24} />
      </button>
      {mobileOpen && (
        <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-black/40 lg:hidden" />
      )}
      <aside id="study-sidebar" className={`fixed inset-y-0 left-0 z-[60] h-dvh w-64 max-w-[85vw] shrink-0 border-r border-blue-100 bg-white shadow-xl lg:sticky lg:top-0 lg:z-auto lg:block lg:h-dvh lg:max-w-none lg:shadow-none ${mobileOpen ? "block" : "hidden"}`}>
        <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)}
          className="absolute right-2 top-2 rounded-lg bg-white p-1 text-slate-500 lg:hidden">
          <X size={20} />
        </button>

      <div className="flex h-full min-h-0 flex-col">

        {/* Logo */}
        <div className="border-b border-slate-100 px-6 py-5">
          <Link
            href={dashboardHref}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3"
          >
            <BookLogo className="w-11" />

            <div>
              <p className="text-xl font-extrabold tracking-tight text-[#0d123d]">
                StudyTrack
              </p>

              <p className="text-[11px] text-slate-500">
                Learn. Track. Improve.
              </p>
            </div>
          </Link>
        </div>

        {/* User information */}
        {user && (
          <div className="border-b border-slate-100 px-4 py-4">
            <div className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-[#eff5ff] to-[#dfeaff] p-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {user.name}
                </p>

                <p className="truncate text-xs text-slate-400">
                  {user.email}
                </p>

                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    user.role === "teacher"
                      ? "bg-purple-100 text-purple-700"
                      : user.role === "admin"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {roleLabels[user.role]}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {user?.role === "teacher"
              ? "Teaching Workspace"
              : user?.role === "admin"
              ? "Administration"
              : "Workspace"}
          </p>

          {/* Loading state */}
          {isLoading && (
            <div
              className="animate-pulse space-y-3"
              role="status"
              aria-label="Loading navigation"
            >
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-11 rounded-xl bg-slate-100"
                />
              ))}
            </div>
          )}

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-xl bg-red-50 p-3 text-xs text-red-600"
            >
              {error}
            </p>
          )}

          {/* Role-based menu */}
          {!isLoading && (
            <div className="space-y-1">
              {navigation.map((item) => {
                const isActive =
                  activeHref === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={
                      isActive ? "page" : undefined
                    }
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#241dce] text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm ${
                        isActive
                          ? "bg-white/15"
                          : "bg-slate-50"
                      }`}
                    >
                      <item.icon size={18} aria-hidden />
                    </span>

                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-100 p-4">

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut || isLoading}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50">
              ↪
            </span>

            {isLoggingOut
              ? "Logging out..."
              : "Logout"}
          </button>

        </div>

      </div>
    </aside>
    </>
  );
}
