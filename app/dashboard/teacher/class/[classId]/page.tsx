
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  BookOpen,
  Clock,
  Layers,
  ChevronDown,
  ChevronRight,
  PlayCircle,
  Pencil,
  Trash2,
  Eye,
  Globe,
  X,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";

type Lesson = {
  _id: string;
  title: string;
  description: string;
  duration: number;
};

type ClassModule = {
  _id: string;
  title: string;
  lessons: Lesson[];
};

const STATIC_CLASS = {
  title: "React & Redux Masterclass",
  description:
    "Learn React, Redux Toolkit and modern state management with practical examples.",
  category: "Web Development",
  difficulty: "Intermediate",
  instructor: "Ayyappa Naik",
};

const STATIC_MODULES: ClassModule[] = [
  {
    _id: "module-1",
    title: "Introduction to React",
    lessons: [
      {
        _id: "lesson-1",
        title: "Introduction to React",
        description: "Understanding React fundamentals",
        duration: 600,
      },
      {
        _id: "lesson-2",
        title: "Components and Props",
        description: "Building reusable components",
        duration: 900,
      },
    ],
  },
  {
    _id: "module-2",
    title: "Redux Toolkit",
    lessons: [
      {
        _id: "lesson-3",
        title: "Understanding Redux",
        description: "Introduction to state management",
        duration: 1200,
      },
      {
        _id: "lesson-4",
        title: "Creating Redux Slices",
        description: "Managing application state",
        duration: 1500,
      },
    ],
  },
];

function formatDuration(seconds: number) {
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;

  return `${secs}s`;
}

export default function ManageClassPage() {
  const params = useParams<{ classId: string }>();
  const classId = params.classId;

  const basePath = `/dashboard/teacher/class/${classId}`;

  const [modules, setModules] =
    useState<ClassModule[]>(STATIC_MODULES);

  const [expandedModules, setExpandedModules] =
    useState<string[]>(["module-1", "module-2"]);

  const [status, setStatus] =
    useState<"draft" | "published">("draft");

  const [showModal, setShowModal] = useState(false);
  const [moduleTitle, setModuleTitle] = useState("");
  const [notification, setNotification] = useState("");

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0
  );

  const totalDuration = modules.reduce(
    (total, module) =>
      total +
      module.lessons.reduce(
        (sum, lesson) => sum + lesson.duration,
        0
      ),
    0
  );

  function toggleModule(moduleId: string) {
    setExpandedModules((previous) =>
      previous.includes(moduleId)
        ? previous.filter((id) => id !== moduleId)
        : [...previous, moduleId]
    );
  }

  function addModule() {
    if (!moduleTitle.trim()) return;

    const newModule: ClassModule = {
      _id: crypto.randomUUID(),
      title: moduleTitle.trim(),
      lessons: [],
    };

    setModules((previous) => [...previous, newModule]);

    setExpandedModules((previous) => [
      ...previous,
      newModule._id,
    ]);

    setModuleTitle("");
    setShowModal(false);
    setNotification("Module added successfully.");
  }

  function deleteModule(moduleId: string) {
    if (!window.confirm("Delete this module and its lessons?")) {
      return;
    }

    setModules((previous) =>
      previous.filter((module) => module._id !== moduleId)
    );

    setNotification("Module deleted successfully.");
  }

  function deleteLesson(moduleId: string, lessonId: string) {
    if (!window.confirm("Delete this lesson?")) return;

    setModules((previous) =>
      previous.map((module) =>
        module._id === moduleId
          ? {
              ...module,
              lessons: module.lessons.filter(
                (lesson) => lesson._id !== lessonId
              ),
            }
          : module
      )
    );

    setNotification("Lesson deleted successfully.");
  }

  function publishClass() {
    if (!totalLessons) {
      setNotification(
        "Add at least one lesson before publishing."
      );
      return;
    }

    setStatus("published");
    setNotification("Class published in demo mode.");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Back Navigation */}
        <Link
          href="/dashboard/teacher/class"
          className="inline-flex items-center gap-2 text-sm
          font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to My Classes
        </Link>

        {/* Class Header */}
        <section className="rounded-2xl border border-slate-200
          bg-white p-5 md:p-7">

          <div className="flex flex-col gap-5 lg:flex-row
            lg:items-start lg:justify-between">

            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0
                items-center justify-center rounded-xl
                bg-indigo-100 text-indigo-600">
                <GraduationCap size={30} />
              </div>

              <div>
                <div className="mb-2 flex flex-wrap
                  items-center gap-2">

                  <span className="rounded-full bg-indigo-50
                    px-3 py-1 text-xs font-medium
                    text-indigo-600">
                    {STATIC_CLASS.category}
                  </span>

                  <span className={`rounded-full px-3 py-1
                    text-xs font-medium ${
                      status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                    {status === "published"
                      ? "Published"
                      : "Draft"}
                  </span>
                </div>

                <h1 className="text-2xl font-bold
                  text-slate-900 md:text-3xl">
                  {STATIC_CLASS.title}
                </h1>

                <p className="mt-2 max-w-xl text-sm
                  leading-relaxed text-slate-500">
                  {STATIC_CLASS.description}
                </p>

                <p className="mt-3 text-xs text-slate-500">
                  {STATIC_CLASS.difficulty} ·{" "}
                  {STATIC_CLASS.instructor}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`${basePath}/edit`}
                className="inline-flex items-center gap-2
                rounded-lg border border-slate-200
                px-4 py-2.5 text-sm font-medium
                text-slate-700 hover:bg-slate-50"
              >
                <Pencil size={16} />
                Edit Class
              </Link>

              <button
                onClick={publishClass}
                disabled={status === "published"}
                className="inline-flex items-center gap-2
                rounded-lg bg-indigo-600 px-4 py-2.5
                text-sm font-medium text-white
                hover:bg-indigo-700 disabled:opacity-50"
              >
                <Globe size={16} />
                {status === "published"
                  ? "Published"
                  : "Publish Class"}
              </button>
            </div>
          </div>
        </section>

        {/* Class Statistics */}
        <section className="grid grid-cols-1 gap-3
          sm:grid-cols-3">

          {[
            {
              label: "Total Modules",
              value: modules.length,
              icon: Layers,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Total Lessons",
              value: totalLessons,
              icon: BookOpen,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "Total Duration",
              value: formatDuration(totalDuration),
              icon: Clock,
              color: "bg-green-50 text-green-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-xl
              border border-slate-200 bg-white p-5"
            >
              <div className={`rounded-xl p-3 ${stat.color}`}>
                <stat.icon size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  {stat.label}
                </p>

                <h2 className="mt-1 text-xl font-bold
                  text-slate-900">
                  {stat.value}
                </h2>
              </div>
            </div>
          ))}
        </section>

        {/* Notification */}
        {notification && (
          <div role="status" className="flex items-center
            justify-between rounded-xl border
            border-indigo-200 bg-indigo-50 p-4">

            <div className="flex items-center gap-2
              text-sm text-indigo-700">
              <CheckCircle2 size={18} />
              {notification}
            </div>

            <button
              aria-label="Dismiss notification"
              onClick={() => setNotification("")}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Curriculum */}
        <section className="rounded-2xl border
          border-slate-200 bg-white p-4 md:p-6">

          <div className="mb-6 flex flex-wrap
            items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Class Curriculum
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Organize your modules and video lessons.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 rounded-lg
              bg-indigo-600 px-4 py-2.5 text-sm
              font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={18} />
              Add Module
            </button>
          </div>

          <div className="space-y-4">
            {modules.map((module, index) => {
              const isExpanded = expandedModules.includes(
                module._id
              );

              const moduleDuration = module.lessons.reduce(
                (sum, lesson) => sum + lesson.duration,
                0
              );

              return (
                <div
                  key={module._id}
                  className="overflow-hidden rounded-xl
                  border border-slate-200"
                >
                  {/* Module Header */}
                  <div className="flex items-center
                    justify-between gap-2 bg-slate-50 p-4">

                    <button
                      onClick={() => toggleModule(module._id)}
                      className="flex min-w-0 flex-1
                      items-center gap-3 text-left"
                    >
                      {isExpanded ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}

                      <div className="min-w-0">
                        <h3 className="font-semibold
                          text-slate-800">
                          Module {index + 1}: {module.title}
                        </h3>

                        <p className="mt-1 text-xs
                          text-slate-500">
                          {module.lessons.length} Lessons
                          {" · "}
                          {formatDuration(moduleDuration)}
                        </p>
                      </div>
                    </button>

                    <button
                      aria-label="Delete module"
                      onClick={() => deleteModule(module._id)}
                      className="rounded-lg p-2 text-slate-400
                      hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {/* Lessons */}
                  {isExpanded && (
                    <div className="space-y-2 p-3 md:p-4">

                      {module.lessons.map((lesson, lessonIndex) => (
                        <div
                          key={lesson._id}
                          className="flex flex-wrap items-center
                          gap-3 rounded-lg border
                          border-slate-100 p-3 hover:bg-slate-50"
                        >
                          <div className="flex h-10 w-10
                            shrink-0 items-center justify-center
                            rounded-lg bg-indigo-50
                            text-indigo-600">
                            <PlayCircle size={22} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold
                              text-slate-800">
                              {lessonIndex + 1}. {lesson.title}
                            </p>

                            <p className="mt-1 text-xs
                              text-slate-500">
                              {lesson.description}
                            </p>

                            <div className="mt-2 flex
                              items-center gap-1 text-xs
                              text-slate-400">
                              <Clock size={12} />
                              {formatDuration(lesson.duration)}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">

                            <Link
                              aria-label="Edit lesson"
                              href={`${basePath}/modules/${module._id}/lessons/${lesson._id}/edit`}
                              className="rounded-lg p-2
                              text-slate-500 hover:bg-indigo-50
                              hover:text-indigo-600"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              aria-label="Delete lesson"
                              onClick={() =>
                                deleteLesson(
                                  module._id,
                                  lesson._id
                                )
                              }
                              className="rounded-lg p-2
                              text-slate-500 hover:bg-red-50
                              hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}

                      {!module.lessons.length && (
                        <div className="py-6 text-center
                          text-sm text-slate-400">
                          No lessons added to this module.
                        </div>
                      )}

                      <Link
                        href={`${basePath}/modules/${module._id}/lessons/add`}
                        className="flex items-center justify-center
                        gap-2 rounded-lg border border-dashed
                        border-indigo-200 p-3 text-sm
                        font-medium text-indigo-600
                        hover:bg-indigo-50"
                      >
                        <Plus size={17} />
                        Add Lesson
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}

            {!modules.length && (
              <div className="rounded-xl border border-dashed
                border-slate-300 py-12 text-center">

                <Layers
                  size={36}
                  className="mx-auto mb-3 text-slate-300"
                />

                <h3 className="font-semibold text-slate-700">
                  No modules yet
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Create your first module to get started.
                </p>
              </div>
            )}
          </div>
        </section>

        <p className="text-center text-xs text-slate-400">
          StudyTracker Teacher Portal · Static Demo
        </p>
      </div>

      {/* Add Module Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex
          items-center justify-center bg-black/40 p-4">

          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="module-dialog-title"
            onSubmit={(event) => {
              event.preventDefault();
              addModule();
            }}
            className="w-full max-w-md rounded-2xl
            bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center
              justify-between">

              <h2 id="module-dialog-title"
                className="text-xl font-bold text-slate-900">
                Add New Module
              </h2>

              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={22} />
              </button>
            </div>

            <label htmlFor="moduleTitle"
              className="mb-2 block text-sm
              font-medium text-slate-700">
              Module Title
            </label>

            <input
              id="moduleTitle"
              autoFocus
              required
              value={moduleTitle}
              onChange={(event) =>
                setModuleTitle(event.target.value)
              }
              placeholder="e.g. Introduction to JavaScript"
              className="w-full rounded-lg border
              border-slate-300 px-4 py-3 text-sm
              text-slate-900 outline-none
              focus:border-indigo-500 focus:ring-2
              focus:ring-indigo-100"
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-slate-200
                px-4 py-2.5 text-sm text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!moduleTitle.trim()}
                className="rounded-lg bg-indigo-600
                px-4 py-2.5 text-sm font-medium text-white
                hover:bg-indigo-700 disabled:opacity-50"
              >
                Create Module
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
