"use client";

import { useCallback, createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type TopicStatus =
  | "Completed"
  | "In Progress"
  | "Pending"
  | "Not Started";

export interface DashboardTopic {
  id?: string;
  _id?: string;
  title: string;
  subject: string;
  progress: number;
  status: TopicStatus;
}

export interface DashboardStats {
  totalTopics: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  averageProgress: number;
}

export interface DashboardResponse {
  success: boolean;
  data?: {
    stats?: DashboardStats;
    todayTopics?: DashboardTopic[];
    recentTopics?: DashboardTopic[];
  };
  message?: string;
}

async function getDashboardData() {
  const response = await fetch(
    `${API_URL}/dashboard/overview`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const data: DashboardResponse = await response
    .json()
    .catch(() => ({}));

  if (response.status === 401) throw new Error("Unauthorized");
  if (!response.ok) {
    throw new Error(
      data.message || "Unable to load dashboard."
    );
  }

  return data;
}

type OverviewRequest = Promise<DashboardResponse>;
const OverviewContext = createContext<(() => OverviewRequest) | null>(null);

export function OverviewProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const active = pathname === "/dashboard" && (isLoading || user?.role === "student");
  const request = useRef<OverviewRequest | null>(null);
  const load = useCallback(() => {
    request.current ??= getDashboardData();
    return request.current;
  }, []);

  useEffect(() => {
    if (!active) {
      request.current = null;
      return;
    }
    void load().catch(() => {
      // The guarded page handles errors once the session is verified.
    });
  }, [active, load]);

  return <OverviewContext.Provider value={load}>{children}</OverviewContext.Provider>;
}

export function useOverviewLoader() {
  const load = useContext(OverviewContext);
  if (!load) throw new Error("Missing dashboard overview provider.");
  return load;
}
