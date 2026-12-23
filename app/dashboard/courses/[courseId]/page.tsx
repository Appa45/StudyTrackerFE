"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatDuration, hasDuration, totalSeconds } from "@/lib/duration";
import { useParams, useRouter } from "next/navigation";
import {
  Play,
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
} from "lucide-react";

type Lesson = {
  _id: string;
  title: string;
  description?: string;
  duration?: number;
  videoUrl: string;
  videoType: "cloudinary" | "youtube";
};
type Module = { _id: string; title: string; lessons: Lesson[] };
type ClassData = {
  _id: string; title: string; description: string; category: string;
  difficulty: string; status: "draft" | "published";
  teacher?: { _id: string; name: string } | string;
  totalDuration?: number;
  modules: Module[];
};
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
function youtubeEmbed(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    let id: string | null = null;
    if (url.hostname === "youtu.be") id = url.pathname.split("/")[1];
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v") : /^\/(embed|shorts)\//.test(url.pathname) ? url.pathname.split("/")[2] : null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch { return null; }
}
export default function CourseDetailsPage() {
  const params = useParams<{ courseId: string }>();
  return <ClassDetails key={params.courseId} courseId={params.courseId} />;
}
function ClassDetails({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [classData, setClassData] = useState<ClassData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [progressError, setProgressError] = useState("");
  const [savingLessons, setSavingLessons] = useState<string[]>([]);
  const pending = useRef(new Set<string>());
  const [activeLessonId, setActiveLessonId] = useState<string>("");
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(""); setProgressError("");
      try {
        const res = await fetch(`${API}/classes/${encodeURIComponent(courseId)}`, {
          credentials: "include", cache: "no-store", signal: controller.signal,
        });
        const body = await res.json();
        if (!res.ok || !body.success || !body.data) throw new Error(body.message || body.error || "Unable to load class.");
        const data: ClassData = body.data;
        if (data.status !== "published") throw new Error("This class is not published.");
        const progressRes = await fetch(`${API}/classes/${encodeURIComponent(courseId)}/progress`, {
          credentials: "include", cache: "no-store", signal: controller.signal,
        });
        const progressBody = await progressRes.json();
        if (!progressRes.ok || !progressBody.success || !Array.isArray(progressBody.data?.completedLessons)) {
          throw new Error(progressBody.message || progressBody.error || "Unable to load saved progress.");
        }
        if (controller.signal.aborted) return;
        const lessons = data.modules.flatMap(m => m.lessons);
        const saved = new Set<string>(progressBody.data.completedLessons);
        setClassData(data);
        setExpandedModules(data.modules.map(m => m._id));
        setActiveLessonId((lessons.find(l => !saved.has(l._id)) || lessons[0])?._id || "");
        setCompletedLessons(lessons.filter(l => saved.has(l._id)).map(l => l._id));
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Unable to load class.");
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, [courseId, retry]);
  const [measured, setMeasured] = useState<Record<string, number>>({});
  const courseModules = useMemo(() => (classData?.modules ?? []).map(module => ({
    ...module,
    lessons: module.lessons.map(lesson => hasDuration(lesson.duration)
      ? lesson
      : { ...lesson, duration: measured[lesson._id] }),
  })), [classData, measured]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");

  const allLessons = useMemo(
    () => courseModules.flatMap((module) => module.lessons),
    [courseModules]
  );

  const activeLesson = allLessons.find(
    (lesson) => lesson._id === activeLessonId
  );

  const currentIndex = allLessons.findIndex(
    (lesson) => lesson._id === activeLessonId
  );

  const isClassCompleted = allLessons.length > 0 && allLessons.every(l => completedLessons.includes(l._id));
  const progress = isClassCompleted ? 100 : Math.min(99, Math.round(
    allLessons.length ? (completedLessons.length / allLessons.length) * 100 : 0
  ));

  const markLessonComplete = async (lessonId: string) => {
    if (completedLessons.includes(lessonId) || pending.current.has(lessonId)) return;
    pending.current.add(lessonId);
    setSavingLessons(prev => [...prev, lessonId]);
    setProgressError("");
    try {
      const response = await fetch(`${API}/classes/${encodeURIComponent(courseId)}/progress/${encodeURIComponent(lessonId)}`, {
        method: "PUT", credentials: "include", cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success || !Array.isArray(result.data?.completedLessons) || !result.data.completedLessons.includes(lessonId)) {
        throw new Error(result.message || result.error || "Unable to save lesson completion.");
      }
      const validIds = new Set(allLessons.map(l => l._id));
      const savedIds: string[] = result.data.completedLessons;
      setCompletedLessons(prev => [...new Set([...prev, ...savedIds])].filter(id => validIds.has(id)));
    } catch (err) {
      setProgressError(err instanceof Error ? err.message : "Unable to save progress. Select the lesson and try again.");
    } finally {
      pending.current.delete(lessonId);
      setSavingLessons(prev => prev.filter(id => id !== lessonId));
    }
  };

  const toggleModule = (moduleId: string) => {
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
      setActiveLessonId(allLessons[nextIndex]._id);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-500">Loading class...</div>;
  if (error || !classData) return <div className="rounded-xl border bg-white p-8 text-center"><p role="alert">{error || "Class not found."}</p><button className="m-3 text-indigo-600" onClick={() => setRetry(n => n + 1)}>Retry</button><button onClick={() => router.push("/dashboard/courses")}>Back to classes</button></div>;
  if (!activeLesson) return <div className="rounded-xl border bg-white p-8"><h1 className="text-xl font-bold">{classData.title}</h1><p className="mt-3 text-slate-500">No lessons available yet.</p><button className="mt-4 text-indigo-600" onClick={() => router.push("/dashboard/courses")}>Back to classes</button></div>;
  // The server total can omit lessons whose metadata was missing at upload.
  const needsMeasurement = classData.modules.some(module =>
    module.lessons.some(lesson => !hasDuration(lesson.duration))
  );
  const duration = totalSeconds(allLessons, needsMeasurement ? undefined : classData.totalDuration);
  const embed = activeLesson.videoType === "youtube" ? youtubeEmbed(activeLesson.videoUrl) : null;
  const teacherName = typeof classData.teacher === "object" ? classData.teacher?.name : undefined;

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">

      {/* Top Navigation */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/dashboard/courses")}
              className="rounded-lg p-2 transition hover:bg-slate-100"
              aria-label="Back to classes"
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
            aria-label="Toggle class playlist"
          >
            {showSidebar ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] p-4 sm:p-6">

        {/* Breadcrumb */}
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <button
            onClick={() => router.push("/dashboard/courses")}
            className="hover:text-indigo-600"
          >
            Classes
          </button>
          <ChevronRight size={15} />
          <span>{classData.category}</span>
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
                {activeLesson.videoType === "youtube" ? (
                  embed ? <iframe key={activeLesson._id} src={embed} title={activeLesson.title} className="h-full w-full" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : <p className="p-6 text-white">Invalid YouTube video URL.</p>
                ) : (
                  <video
                    key={activeLesson._id}
                    src={activeLesson.videoUrl}
                    controls playsInline preload="metadata"
                    className="h-full w-full"
                    onLoadedMetadata={event => {
                      const seconds = event.currentTarget.duration;
                      if (!hasDuration(activeLesson.duration) && hasDuration(seconds)) {
                        setMeasured(previous => ({ ...previous, [activeLesson._id]: seconds }));
                      }
                    }}
                    onEnded={() => void markLessonComplete(activeLesson._id)}
                  />
                )}
              </div>
            </div>

            {/* Lesson Information */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {classData.category}
                </span>

                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Clock size={16} />
                  {formatDuration(activeLesson.duration, true)}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                {activeLesson.title}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                {classData.title}{teacherName ? ` · By ${teacherName}` : ""}
              </p>

              {activeLesson.description && <p className="mt-3 text-sm text-slate-600">{activeLesson.description}</p>}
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
                  onClick={() => void markLessonComplete(activeLesson._id)}
                  disabled={completedLessons.includes(activeLesson._id) || savingLessons.includes(activeLesson._id)}
                  className={`ml-auto flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    completedLessons.includes(activeLesson._id)
                      ? "bg-emerald-50 text-emerald-700"
                      : "border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  <CheckCircle2 size={17} />
                  {completedLessons.includes(activeLesson._id)
                    ? "Completed"
                    : savingLessons.includes(activeLesson._id) ? "Saving..." : "Mark as Complete"}
                </button>
              </div>
            </div>

            {progressError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{progressError} Select the unfinished lesson and tap Mark as Complete to retry.</p>}
            {isClassCompleted && <div role="status" className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700"><CheckCircle2 size={24} /><div><p className="font-bold">Class Completed</p><p className="text-sm">You have completed all lessons in this class.</p></div></div>}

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
                  <h2 className="text-lg font-bold">About this class</h2>

                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                                         {classData.description}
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
                  <h2 className="text-lg font-bold">Class Resources</h2>

                  <p className="mt-4 text-sm text-slate-500">No resources have been provided for this class.</p>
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
                    <h2 className="text-lg font-bold">Class Content</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {courseModules.length} {courseModules.length === 1 ? "module" : "modules"} · {allLessons.length} {allLessons.length === 1 ? "lesson" : "lessons"} · {formatDuration(duration)}
                    </p>
                  </div>

                  <ListVideo className="text-indigo-600" size={23} />
                </div>

                {/* Progress */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      {isClassCompleted ? "Class Completed" : "Your progress"}
                    </span>
                    <span className="font-bold text-indigo-600">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${isClassCompleted ? "bg-emerald-600" : "bg-indigo-600"}`}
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
                    completedLessons.includes(lesson._id)
                  ).length;

                  const isExpanded = expandedModules.includes(module._id);

                  return (
                    <div
                      key={module._id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <button
                        onClick={() => toggleModule(module._id)}
                        className="flex w-full items-center justify-between gap-3 bg-slate-50 px-5 py-4 text-left transition hover:bg-slate-100"
                      >
                        <div>
                          <h3 className="text-sm font-bold">
                            {module.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {moduleCompleted}/{module.lessons.length} lessons completed · {formatDuration(totalSeconds(module.lessons))}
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
                              activeLessonId === lesson._id;

                            const isCompleted =
                              completedLessons.includes(lesson._id);

                            return (
                              <button
                                key={lesson._id}
                                onClick={() => setActiveLessonId(lesson._id)}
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
                                    {formatDuration(lesson.duration, true)}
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
