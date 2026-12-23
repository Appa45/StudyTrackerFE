"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api"
).replace(/\/$/, "");

export interface User {
  notifications?: { emailUpdates?: boolean; studyReminders?: boolean; weeklySummary?: boolean };
  _id: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  profileImage?: string;
  avatar?: string;
  role?: string;
  preferredDifficulty?: "Beginner" | "Intermediate" | "Advanced";
  dailyStudyGoal?: number;
  preferredStudyTime?: string;
  preferences?: {
    dailyGoal?: number;
    preferredDifficulty?: "Beginner" | "Intermediate" | "Advanced";
  };
  createdAt?: string;
}

interface ProfileResponse {
  success: boolean;
  data?: User;
  user?: User;
  message?: string;
  error?: string;
}

// The session cookie belongs to the API origin, not necessarily the Next.js host.
async function loadProfile(signal: AbortSignal): Promise<User> {
  const response = await fetch(API_URL + "/users/profile", {
    credentials: "include",
    cache: "no-store",
    signal,
  });
  if (response.status === 401) throw new Error("Your session has expired. Please sign in again.");
  const result: ProfileResponse = await response.json();
  const user = result.data ?? result.user;
  if (!response.ok || result.success === false || !user?.name || !user.email) {
    throw new Error(result.message || result.error || "Unable to load your account details.");
  }
  return user;
}

export default function ProfileLoader({ children }: { children: (user: User) => ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    // Skip an effect that was immediately unmounted or replayed in development.
    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      loadProfile(controller.signal).then(
        profile => {
          if (!controller.signal.aborted) setUser(profile);
        },
        reason => {
          if (!controller.signal.aborted) {
            setError(reason instanceof Error && !(reason instanceof TypeError || reason instanceof SyntaxError)
              ? reason.message : "Unable to reach the profile service. Please try again.");
          }
        }
      );
    });
    return () => controller.abort();
  }, [attempt]);

  if (error) {
    return (
      <div role="alert" className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-800">
        <p>{error}</p>
        <div className="flex flex-wrap items-center gap-4 font-semibold text-indigo-700">
          <button type="button" onClick={() => { setError(""); setAttempt(n => n + 1); }}>Try again</button>
          <Link href="/dashboard">Back to Dashboard</Link>
          <Link href="/login">Sign in again</Link>
        </div>
      </div>
    );
  }
  if (!user) return <p role="status" className="p-6 text-center text-sm text-slate-600">Loading account details…</p>;
  return children(user);
}
