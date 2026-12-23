"use client";

import WorkspaceBanner from "@/components/dashboard/WorkspaceBanner";

import { ChartNoAxesColumnIncreasing, Clock3, Pencil, Target } from "lucide-react";

import Link from "next/link";
import ProfileLoader, { type User } from "../../../components/profile/ProfileLoader";

export default function ProfilePage() {
  return <ProfileLoader>{ProfileContent}</ProfileLoader>;
}

function ProfileContent(user: User) {
  const initials =
    user.name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  const joinedDate = user.createdAt
    ? (() => {
        const date = new Date(user.createdAt);

        return Number.isNaN(date.getTime())
          ? "Not available"
          : new Intl.DateTimeFormat("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(date);
      })()
    : "Not available";

  const preferredDifficulty =
    user.preferences?.preferredDifficulty ??
    user.preferredDifficulty ??
    "Not specified";

  const dailyStudyGoal =
    user.preferences?.dailyGoal ?? user.dailyStudyGoal;

  const preferredStudyTime =
    user.preferredStudyTime || "Not specified";

  return (
    <div className="mx-auto max-w-5xl space-y-6 text-[#0d123d]">
      <WorkspaceBanner title="My Profile" description="View your personal information and learning preferences.">
        <Link href="/dashboard/profile/edit" className="inline-flex items-center gap-2 rounded-xl bg-[#241dce] px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800">
          <Pencil size={16} aria-hidden /> Edit Profile
        </Link>
      </WorkspaceBanner>

      <div className="grid items-start gap-5 xl:grid-cols-[1.2fr_1fr]">
        <section className="min-w-0 rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">Personal Information</h2>
          <div className="flex items-center gap-4 py-6">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="size-16 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-800">{initials}</span>
            )}
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <p className="text-lg font-bold">{user.name}</p>
              <p className="text-sm text-slate-600">{user.email}</p>
            </div>
          </div>
          <dl className="divide-y divide-slate-100 border-t border-slate-100">
            {[
              ["Full name", user.name],
              ["Email", user.email],
              ["Phone", user.phone || "Not provided"],
              ["Member since", joinedDate],
              ["Bio", user.bio || "No bio added yet."],
            ].map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 text-sm last:pb-0 sm:grid-cols-[7rem_1fr]">
                <dt className="text-slate-600">{label}</dt>
                <dd className="font-medium [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="min-w-0 rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">Learning Preferences</h2>
          <dl className="mt-3 divide-y divide-slate-100">
            {[
              { label: "Difficulty", value: preferredDifficulty, Icon: ChartNoAxesColumnIncreasing, color: "bg-emerald-50 text-emerald-800" },
              { label: "Daily goal", value: dailyStudyGoal != null ? dailyStudyGoal + " minutes" : "Not specified", Icon: Target, color: "bg-amber-50 text-amber-800" },
              { label: "Study time", value: preferredStudyTime, Icon: Clock3, color: "bg-indigo-50 text-indigo-800" },
            ].map(({ label, value, Icon, color }) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-2 py-4">
                <dt className="flex items-center gap-2 text-sm font-medium"><Icon size={18} aria-hidden />{label}</dt>
                <dd className={"rounded-full px-3 py-1 text-sm font-semibold " + color}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
