
"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  useAuth,
  dashboardByRole,
  type UserRole,
} from "../../app/contexts/AuthContext";

function matchesRoute(pathname: string, route: string) {
  return (
    pathname === route ||
    pathname.startsWith(`${route}/`)
  );
}

function getAllowedRoles(pathname: string): UserRole[] {
  // Teacher-only routes
  if (matchesRoute(pathname, "/dashboard/teacher")) {
    return ["teacher"];
  }

  // Admin-only routes
  if (matchesRoute(pathname, "/dashboard/admin")) {
    return ["admin"];
  }

  // Shared pages
  if (
    matchesRoute(pathname, "/dashboard/profile") ||
    matchesRoute(pathname, "/dashboard/settings")
  ) {
    return ["student", "teacher", "admin"];
  }

  // Remaining dashboard pages belong to students
  return ["student"];
}

export default function RoleGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    isLoading,
    error,
    refreshUser,
  } = useAuth();

  const allowedRoles = getAllowedRoles(pathname);

  const hasPermission =
    user !== null &&
    allowedRoles.includes(user.role);

  useEffect(() => {
    if (isLoading || error) return;

    // User is not authenticated
    if (!user) {
      router.replace("/login");
      return;
    }

    // User does not have permission
    if (!hasPermission) {
      router.replace(dashboardByRole[user.role]);
    }
  }, [
    user,
    isLoading,
    error,
    hasPermission,
    router,
  ]);

  // Authentication error
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-slate-800">
            Unable to verify your session
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => refreshUser()}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // Prevent protected content from flashing
  if (isLoading || !user || !hasPermission) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50"
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

        <p className="text-sm font-medium text-slate-500">
          {isLoading
            ? "Verifying your session..."
            : "Redirecting..."}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
