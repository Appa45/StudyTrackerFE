
"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Play,
  Pause,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ListVideo,
  GraduationCap,
  FileText,
} from "lucide-react";

type Lesson = {
  id: number;
  title: string;
  duration: string;
  videoUrl: string;
};

type Module = {
  id: number;
  title: string;
  lessons: Lesson[];
};

const courseModules: Module[] = [
  {
    id: 1,
    title: "Module 1: React Fundamentals",
    lessons: [
      {
        id: 1,
        title: "Introduction to React",
        duration: "08:25",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
      {
        id: 2,
        title: "Setting up React Environment",
        duration: "12:40",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
      {
        id: 3,
        title: "Understanding JSX",
        duration: "10:15",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
      {
        id: 4,
        title: "Components and Props",
        duration: "15:30",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
    ],
  },
  {
    id: 2,
    title: "Module 2: React Hooks",
    lessons: [
      {
        id: 5,
        title: "Introduction to React Hooks",
        duration: "09:20",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
      {
        id: 6,
        title: "Understanding useState",
        duration: "14:10",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
      {
        id: 7,
        title: "Understanding useEffect",
        duration: "18:45",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
    ],
  },
  {
    id: 3,
    title: "Module 3: Advanced React",
    lessons: [
      {
        id: 8,
        title: "Context API",
        duration: "16:20",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
      {
        id: 9,
        title: "Performance Optimization",
        duration: "20:15",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
      },
    ],
  },
];

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const courseId = params.courseId;

  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [activeLessonId, setActiveLessonId] = useState(1);
  const [expandedModules, setExpandedModules] = useState<number[]>([1, 2, 3]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");

  const allLessons = useMemo(
    () => courseModules.flatMap((module) => module.lessons),
    []
  );

  const activeLesson = allLessons.find(
    (lesson) => lesson.id === activeLessonId
  );

  const currentIndex = allLessons.findIndex(
    (lesson) => lesson.id === activeLessonId
  );

  const progress = Math.round(
    (completedLessons.length / allLessons.length) * 100
  );

  const toggleComplete = (lessonId: number) => {
    setCompletedLessons((previous) =>
      previous.includes(lessonId)
        ? previous.filter((id) => id !== lessonId)
        : [...previous, lessonId]
    );
  };

  const toggleModule = (moduleId: number) => {
    setExpandedModules((previous) =>
      previous.includes(moduleId)
        ? previous.filter((id) => id !== moduleId)
        : [...previous, moduleId]
    );
  };

  const goToLesson = (direction: "next" | "previous") => {
    const nextIndex =
      direction === "next" ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex >= 0 && nextIndex < allLessons.length) {
      setActiveLessonId(allLessons[nextIndex].id);
    }
  };

  if (!activeLesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Loading course...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/courses")}
              className="rounded-lg p-2 transition hover:bg-slate-100"
              aria-label="Back to courses"
            >
              <ChevronLeft size={21} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="text-indigo-600" size={21} />
                <span className="font-bold">Study Tracker</span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                Your learning space
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
            aria-label="Toggle course playlist"
          >
            {showSidebar ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] p-4 sm:p-6">

        {/* Breadcrumb */}
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <button
            onClick={() => router.push("/courses")}
            className="hover:text-indigo-600"
          >
            Courses
          </button>
          <ChevronRight size={15} />
          <span>React Development</span>
          <ChevronRight size={15} />
          <span className="font-medium text-slate-800">
            Lesson {currentIndex + 1}
          </span>
        </div>

        <div
          className={`grid items-start gap-6 ${
            showSidebar
              ? "lg:grid-cols-[minmax(0,1fr)_380px]"
              : "grid-cols-1"
          }`}
        >

          {/* Main Learning Area */}
          <section className="min-w-0">

            {/* Video Player */}
            <div className="overflow-hidden rounded-2xl bg-black shadow-lg">
              <div className="aspect-video w-full">
                <iframe
                  key={activeLesson.id}
                  src={activeLesson.videoUrl}
                  title={activeLesson.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Lesson Information */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  React Development
                </span>

                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Clock size={16} />
                  {activeLesson.duration}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                {activeLesson.title}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Complete React.js Masterclass
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => goToLesson("previous")}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <button
                  onClick={() => goToLesson("next")}
                  disabled={currentIndex === allLessons.length - 1}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next Lesson
                  <ChevronRight size={17} />
                </button>

                <button
                  onClick={() => toggleComplete(activeLesson.id)}
                  className={`ml-auto flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    completedLessons.includes(activeLesson.id)
                      ? "bg-emerald-50 text-emerald-700"
                      : "border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  <CheckCircle2 size={17} />
                  {completedLessons.includes(activeLesson.id)
                    ? "Completed"
                    : "Mark as Complete"}
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-8 border-b border-slate-200">
              <div className="flex gap-7">
                {["Overview", "Resources"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`border-b-2 pb-3 text-sm font-semibold transition ${
                      activeTab === tab
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="py-6">
              {activeTab === "Overview" ? (
                <div>
                  <h2 className="text-lg font-bold">About this course</h2>

                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                    Learn React.js from the fundamentals to advanced
                    concepts. This course covers components, JSX, props,
                    state management, React hooks, Context API, and
                    performance optimization through practical examples.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <BookOpen className="mb-2 text-indigo-600" size={21} />
                      <p className="text-xl font-bold">{allLessons.length}</p>
                      <p className="text-xs text-slate-500">Total lessons</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <CheckCircle2
                        className="mb-2 text-emerald-600"
                        size={21}
                      />
                      <p className="text-xl font-bold">
                        {completedLessons.length}
                      </p>
                      <p className="text-xs text-slate-500">
                        Lessons completed
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <GraduationCap
                        className="mb-2 text-indigo-600"
                        size={21}
                      />
                      <p className="text-xl font-bold">{progress}%</p>
                      <p className="text-xs text-slate-500">Your progress</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-lg font-bold">Course Resources</h2>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="text-indigo-600" size={22} />
                      <div>
                        <p className="text-sm font-semibold">
                          React Course Notes
                        </p>
                        <p className="text-xs text-slate-500">
                          PDF learning material
                        </p>
                      </div>
                    </div>

                    <span className="text-xs text-slate-400">
                      Add resource URL
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Course Playlist Sidebar */}
          {showSidebar && (
            <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold">Course Content</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {courseModules.length} modules · {allLessons.length} lessons
                    </p>
                  </div>

                  <ListVideo className="text-indigo-600" size={23} />
                </div>

                {/* Progress */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      Your progress
                    </span>
                    <span className="font-bold text-indigo-600">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {completedLessons.length} of {allLessons.length} lessons completed
                  </p>
                </div>
              </div>

              {/* Modules and Lessons */}
              <div className="max-h-[700px] overflow-y-auto">
                {courseModules.map((module) => {
                  const moduleCompleted = module.lessons.filter((lesson) =>
                    completedLessons.includes(lesson.id)
                  ).length;

                  const isExpanded = expandedModules.includes(module.id);

                  return (
                    <div
                      key={module.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <button
                        onClick={() => toggleModule(module.id)}
                        className="flex w-full items-center justify-between gap-3 bg-slate-50 px-5 py-4 text-left transition hover:bg-slate-100"
                      >
                        <div>
                          <h3 className="text-sm font-bold">
                            {module.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {moduleCompleted}/{module.lessons.length} lessons completed
                          </p>
                        </div>

                        <ChevronDown
                          size={18}
                          className={`shrink-0 text-slate-500 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div>
                          {module.lessons.map((lesson) => {
                            const isActive =
                              activeLessonId === lesson.id;

                            const isCompleted =
                              completedLessons.includes(lesson.id);

                            return (
                              <button
                                key={lesson.id}
                                onClick={() => setActiveLessonId(lesson.id)}
                                className={`flex w-full items-start gap-3 px-5 py-4 text-left transition ${
                                  isActive
                                    ? "bg-indigo-50"
                                    : "hover:bg-slate-50"
                                }`}
                              >
                                <div className="mt-0.5">
                                  {isCompleted ? (
                                    <CheckCircle2
                                      size={18}
                                      className="text-emerald-600"
                                    />
                                  ) : isActive ? (
                                    <Play
                                      size={18}
                                      className="fill-indigo-600 text-indigo-600"
                                    />
                                  ) : (
                                    <Circle
                                      size={18}
                                      className="text-slate-300"
                                    />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-sm font-medium ${
                                      isActive
                                        ? "text-indigo-700"
                                        : "text-slate-700"
                                    }`}
                                  >
                                    {lesson.title}
                                  </p>

                                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                    <Clock size={12} />
                                    {lesson.duration}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}
