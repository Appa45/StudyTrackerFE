
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  Video,
  ChevronRight,
  BookOpen,
  CheckCircle2,
} from "lucide-react";

import LessonForm, {
  type LessonFormData,
} from "@/components/teacher/LessonForm";

const STATIC_CLASS = {
  title: "React & Redux Masterclass",
};

const STATIC_MODULES: Record<string, string> = {
  "module-1": "Introduction to React",
  "module-2": "Redux Toolkit",
};

export default function AddLessonPage() {
  const params = useParams<{
    classId: string;
    moduleId: string;
  }>();

  const router = useRouter();

  const { classId, moduleId } = params;

  const basePath =
    `/dashboard/teacher/class/${classId}`;

  const moduleTitle =
    STATIC_MODULES[moduleId] || "Selected Module";

  const [savedLesson, setSavedLesson] =
    useState<LessonFormData | null>(null);

  function handleSave(
    data: LessonFormData,
    file: File | null
  ) {
    // Static demo only.
    // Cloudinary and backend APIs will be integrated later.

    const lesson = {
      _id: crypto.randomUUID(),
      classId,
      moduleId,
      ...data,
      fileName: file?.name,
      fileSize: file?.size,
    };

    console.log("New lesson:", lesson);

    setSavedLesson(data);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">

      <div className="mx-auto max-w-6xl space-y-6">

        {/* Back navigation */}
        <Link
          href={basePath}
          className="inline-flex items-center gap-2
          text-sm font-medium text-slate-500
          hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Manage Class
        </Link>

        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center
          gap-2 text-xs text-slate-500">

          <Link href="/dashboard/teacher/class">
            My Classes
          </Link>

          <ChevronRight size={14} />

          <Link href={basePath}>
            {STATIC_CLASS.title}
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-indigo-600">
            Add Lesson
          </span>
        </div>

        {/* Header */}
        <section className="rounded-2xl border
          border-slate-200 bg-white p-5 md:p-7">

          <div className="flex items-start gap-4">

            <div className="flex h-14 w-14 shrink-0
              items-center justify-center rounded-xl
              bg-indigo-100 text-indigo-600">

              <Video size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold
                text-slate-900 md:text-3xl">
                Add New Lesson
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Upload a video and create a new lesson
                for your students.
              </p>
            </div>
          </div>

          {/* Selected module */}
          <div className="mt-5 flex items-center gap-3
            rounded-xl border border-indigo-100
            bg-indigo-50 p-4">

            <BookOpen
              size={21}
              className="text-indigo-600"
            />

            <div>
              <p className="text-xs text-indigo-500">
                Selected Module
              </p>

              <p className="mt-1 text-sm font-semibold
                text-indigo-900">
                {moduleTitle}
              </p>
            </div>
          </div>
        </section>

        {/* Reusable lesson form */}
        <LessonForm
          mode="add"
          onSubmit={handleSave}
          onCancel={() => router.push(basePath)}
        />

        {/* Demo submission result */}
        {savedLesson && (
          <section className="rounded-2xl border
            border-green-200 bg-green-50 p-5">

            <div className="flex items-start gap-3">

              <CheckCircle2
                size={24}
                className="shrink-0 text-green-600"
              />

              <div className="flex-1">
                <h3 className="font-semibold text-green-800">
                  Lesson Ready
                </h3>

                <p className="mt-2 text-sm text-green-700">
                  {savedLesson.title}
                </p>

                <p className="mt-1 text-xs text-green-700">
                  Duration:{" "}
                  {savedLesson.duration.toFixed(2)} seconds
                </p>

                <p className="mt-2 text-xs text-green-700">
                  Demo only. No video or lesson has been
                  saved to the backend.
                </p>

                <Link
                  href={basePath}
                  className="mt-4 inline-flex items-center
                  gap-2 rounded-lg bg-green-600 px-4 py-2.5
                  text-sm font-medium text-white"
                >
                  Back to Manage Class
                </Link>
              </div>
            </div>
          </section>
        )}

        <p className="text-center text-xs text-slate-400">
          StudyTracker Teacher Portal · Static Demo
        </p>
      </div>
    </main>
  );
}
