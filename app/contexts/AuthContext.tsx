
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

export type UserRole = "student" | "teacher" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  bio?: string;
  profileImage?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  updateProfileImage: (url: string) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api"
).replace(/\/$/, "");

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

export const dashboardByRole: Record<UserRole, string> = {
  student: "/dashboard",
  teacher: "/dashboard/teacher",
  admin: "/dashboard/admin",
};

function isValidRole(role: unknown): role is UserRole {
  return (
    role === "student" ||
    role === "teacher" ||
    role === "admin"
  );
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pending = useRef<Promise<void> | null>(null);
  const loadUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `${API_URL}/auth/me`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        setUser(null);
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load user information.");
      }

      const data = await response.json();

      if (
        !data.success ||
        !data.user ||
        !isValidRole(data.user.role)
      ) {
        throw new Error("Invalid user information.");
      }

      setUser(data.user);

    } catch (error) {
      console.error("Authentication error:", error);

      setUser(null);
      setError("Unable to verify your session.");

    } finally {
      setIsLoading(false);
    }
  }, []);

  // Share concurrent checks within this provider only. Later refreshes always revalidate.
  const refreshUser = useCallback(() => {
    pending.current ??= loadUser().finally(() => {
      pending.current = null;
    });
    return pending.current;
  }, [loadUser]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    const response = await fetch(
      `${API_URL}/auth/logout`,
      {
        method: "POST",
        credentials: "include",
      }
    );

    if (!response.ok && response.status !== 401) {
      throw new Error("Unable to logout.");
    }

    setUser(null);
    setError(null);

    router.replace("/login");
    router.refresh();
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        isAuthenticated: Boolean(user),
        updateProfileImage: profileImage => setUser(current => current && { ...current, profileImage }),
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Reusable authentication hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider."
    );
  }

  return context;
}
