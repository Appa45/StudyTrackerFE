"use client";

import ProfileImageUpload from "@/components/profile/ProfileImageUpload";

import WorkspaceBanner from "@/components/dashboard/WorkspaceBanner";


import Link from "next/link";

import SettingsSection from "../../../components/settings/SettingsSection";
import { ArrowLeft, Bell, CircleUserRound, Info, SlidersHorizontal, Trash2 } from "lucide-react";

import ProfileLoader, { type User } from "../../../components/profile/ProfileLoader";

export default function SettingsPage() {
  return <ProfileLoader>{SettingsContent}</ProfileLoader>;
}

function SettingsContent(profile: User) {
  const notifications = profile?.notifications;
  const rows = notifications ? [
    { label: "Study reminders", value: notifications.studyReminders },
    { label: "Email updates", value: notifications.emailUpdates },
    { label: "Weekly summary", value: notifications.weeklySummary },
  ].filter(row => typeof row.value === "boolean") : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5 text-[#0d123d]">
      <WorkspaceBanner title="Settings" description="Review your profile, study preferences and account details.">
        <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-semibold text-[#241dce] hover:bg-indigo-50">
          <ArrowLeft size={16} aria-hidden /> Back to Dashboard
        </Link>
      </WorkspaceBanner>

      <div className="space-y-3">
        <SettingsSection title="Profile" icon={CircleUserRound} color="bg-blue-50 text-blue-700" description="Name, email and contact details">
          <ProfileImageUpload profile={profile} />
          <Details rows={[
            ["Name", profile.name],
            ["Email", profile.email],
            ["Phone", profile.phone || "Not provided"],
            ["Bio", profile.bio || "No bio added yet."],
          ]} />
        </SettingsSection>
        <SettingsSection title="Study Preferences" icon={SlidersHorizontal} color="bg-emerald-50 text-emerald-700" description="Daily goal, difficulty and study time">
          <Details rows={[
            ["Daily study goal", (profile.preferences?.dailyGoal ?? 60) + " minutes"],
            ["Preferred difficulty", profile.preferences?.preferredDifficulty || "Beginner"],
            ["Preferred study time", profile.preferredStudyTime || "Morning"],
          ]} />
        </SettingsSection>
        {rows.length > 0 && (
          <SettingsSection title="Notifications" icon={Bell} color="bg-amber-50 text-amber-700" description="Your current reminders and updates">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between gap-3 py-2 text-sm font-medium">
                {label}
                <span className={value ? "rounded-full bg-indigo-50 px-3 py-1 text-indigo-700" : "rounded-full bg-slate-100 px-3 py-1 text-slate-600"}>
                  {value ? "On" : "Off"}
                </span>
              </div>
            ))}
          </SettingsSection>
        )}
        <SettingsSection title="Account Information" icon={Info} color="bg-violet-50 text-violet-700" description="Account role and membership date">
          <Details rows={[
            ["Email address", profile.email || "Not provided"],
            ["Account role", profile.role || "Student"],
            ["Member since", profile.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric",
            }) : "Not available"],
          ]} />
        </SettingsSection>
        <section className="flex flex-wrap items-center gap-3 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm sm:gap-4 sm:p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-rose-50 text-rose-700"><Trash2 size={21} aria-hidden /></span>
          <div className="min-w-40 flex-1">
            <h2 className="font-bold">Delete Account</h2>
            <p className="text-sm text-slate-600">Account deletion is permanent. Contact support before proceeding.</p>
          </div>
          <button type="button" disabled title="Account deletion is not connected yet" className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500">
            Delete Account
          </button>
        </section>
      </div>
    </div>
  );
}

function Details({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0 text-sm">
          <dt className="text-slate-600">{label}</dt>
          <dd className="mt-1 font-semibold [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
