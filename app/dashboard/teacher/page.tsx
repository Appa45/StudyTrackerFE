
"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CircleCheck,
  GraduationCap,
  LayoutDashboard,
  Library,
  Plus,
  UploadCloud,
  Users,
  Video,
  Sparkles,
  Clock,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../../../app/contexts/AuthContext";

const stats = [
  {
    title: "Total Courses",
    value: 0,
    description: "Courses created",
    icon: BookOpen,
    color: "text-indigo-600",
    background: "bg-indigo-50",
  },
  {
    title: "Published Courses",
    value: 0,
    description: "Available for students",
    icon: CircleCheck,
    color: "text-emerald-600",
    background: "bg-emerald-50",
  },
  {
    title: "Video Lessons",
    value: 0,
    description: "Uploaded lessons",
    icon: Video,
    color: "text-purple-600",
    background: "bg-purple-50",
  },
  {
    title: "Total Students",
    value: 0,
    description: "Enrolled students",
    icon: Users,
    color: "text-orange-600",
    background: "bg-orange-50",
  },
];

const quickActions = [
  {
    title: "Create Course",
    description: "Build a new learning course",
    icon: Plus,
    href: "/dashboard/teacher/courses/create",
    color: "text-indigo-600",
    background: "bg-indigo-50",
  },
  {
    title: "Upload Video",
    description: "Select a course and add lessons",
    icon: UploadCloud,
    href: "/dashboard/teacher/courses",
    color: "text-purple-600",
    background: "bg-purple-50",
  },
  {
    title: "Manage Courses",
    description: "Edit and organize your courses",
    icon: Library,
    href: "/dashboard/teacher/courses",
    color: "text-emerald-600",
    background: "bg-emerald-50",
  },
];

export default function TeacherDashboard() {
  const { user } = useAuth();

  const teacherName =
    user?.name?.split(" ")[0] || "Teacher";

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <LayoutDashboard size={16} />
            Teaching Workspace
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {teacherName}! 👋
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your courses and help students
            achieve their learning goals.
          </p>
        </div>

        <Link
          href="/dashboard/teacher/courses/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Course
        </Link>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-5 flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.background} ${stat.color}`}
                >
                  <Icon size={23} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-400"
                />
              </div>

              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-7 text-white sm:p-9">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative flex items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
              <Sparkles size={14} />
              Inspire. Teach. Empower.
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Share your knowledge with the world.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-indigo-100">
              Create engaging courses, upload video
              lessons, organize learning modules and
              help students develop new skills.
            </p>

            <Link
              href="/dashboard/teacher/courses/create"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Create a course
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="hidden rounded-3xl bg-white/10 p-8 md:block">
            <GraduationCap
              size={100}
              strokeWidth={1.3}
              className="text-indigo-100"
            />
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Everything you need to manage your teaching.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${action.background} ${action.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <ChevronRight
                    size={19}
                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                  />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Courses and Activity */}
      <section className="grid gap-5 xl:grid-cols-3">

        {/* My Courses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                My Courses
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your recently created courses.
              </p>
            </div>

            <Link
              href="/dashboard/teacher/courses"
              className="flex items-center gap-1 text-sm font-semibold text-indigo-600"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Empty State */}
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
              <BookOpen
                size={30}
                className="text-indigo-500"
              />
            </div>

            <h3 className="font-semibold text-slate-900">
              No courses created yet
            </h3>

            <p className="mt-2 max-w-xs text-sm text-slate-500">
              Start your teaching journey by creating
              your first course.
            </p>

            <Link
              href="/dashboard/teacher/courses/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              Create First Course
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your latest teaching updates.
          </p>

          <div className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <Clock
                size={25}
                className="text-slate-400"
              />
            </div>

            <h3 className="text-sm font-semibold text-slate-700">
              No recent activity
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Your course creations, video uploads
              and student activity will appear here.
            </p>
          </div>
        </div>
      </section>

      {/* Teaching Guide */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Getting Started
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Follow these steps to publish your first course.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-4">
          {[
            {
              title: "Create Course",
              description: "Add title, description and category.",
            },
            {
              title: "Add Modules",
              description: "Organize your course into sections.",
            },
            {
              title: "Upload Lessons",
              description: "Upload videos and learning materials.",
            },
            {
              title: "Publish Course",
              description: "Make your course available to students.",
            },
          ].map((step, index) => (
            <div key={step.title}>
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600">
                {index + 1}
              </div>

              <h3 className="text-sm font-semibold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
