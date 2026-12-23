
"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDuration, hasDuration, totalSeconds } from "@/lib/duration";
import Link from "next/link";
import {
  Search,
  Play,
  Clock,
  BookOpen,
  ChevronRight,
  Filter,
  GraduationCap,
} from "lucide-react";

type ClassData = {
  _id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  thumbnail?: string;
  teacher?: { _id: string; name: string } | string | null;
  status: "draft" | "published";
  totalDuration?: number;
  lessonCount?: number;
  modules?: { lessons?: { duration?: number; videoUrl?: string; videoType?: string }[] }[];
};

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const ALL = "All Classes";

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch(`${API}/classes`, {
          credentials: "include", cache: "no-store", signal: controller.signal,
        });
        const body = await res.json();
        if (!res.ok || !body.success || !Array.isArray(body.data)) {
          throw new Error(body.message || body.error || "Unable to load classes.");
        }
        if (!controller.signal.aborted) setClasses(body.data.filter((item: ClassData) => item.status === "published"));
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load classes.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [retry]);

  const [measured, setMeasured] = useState<Record<string, number>>({});
  useEffect(() => {
    // Limit concurrent metadata requests for older uploads with missing durations.
    const urls = new Set<string>();
    for (const item of classes) {
      if (hasDuration(item.totalDuration)) continue;
      for (const lesson of (item.modules ?? []).flatMap(m => m.lessons ?? [])) {
        if (!hasDuration(lesson.duration) && lesson.videoType !== "youtube" && lesson.videoUrl) {
          urls.add(lesson.videoUrl);
        }
      }
    }
    const queue = urls.values();
    const workers = Array.from({ length: Math.min(2, urls.size) }, () => {
      let cancel = () => {};
      function next() {
        const url = queue.next().value;
        if (!url) return;
        const video = document.createElement("video");
        video.preload = "metadata";
        const finish = () => {
          const seconds = video.duration;
          cancel();
          if (hasDuration(seconds)) setMeasured(prev => ({ ...prev, [url]: seconds }));
          next();
        };
        const timeout = window.setTimeout(finish, 10000);
        cancel = () => {
          window.clearTimeout(timeout);
          video.onloadedmetadata = video.onerror = null;
          video.removeAttribute("src");
          video.load();
        };
        video.onloadedmetadata = video.onerror = finish;
        video.src = url;
      }
      next();
      return () => cancel();
    });
    return () => workers.forEach(stop => stop());
  }, [classes]);

  const courses = useMemo(() => classes.map(item => {
    const lessons = (item.modules ?? []).flatMap(module => module.lessons ?? []);
    const resolved = lessons.map(lesson => ({
      duration: hasDuration(lesson.duration) ? lesson.duration : measured[lesson.videoUrl ?? ""],
    }));
    return {
      ...item, id: item._id, level: item.difficulty,
      instructor: typeof item.teacher === "object" && item.teacher ? item.teacher.name : "Teacher",
      lessons: item.lessonCount ?? lessons.length,
      duration: formatDuration(totalSeconds(resolved, item.totalDuration, item.lessonCount)),
    };
  }), [classes, measured]);
  const categories = useMemo(() => [ALL, ...Array.from(new Set(courses.map(c => c.category))).filter(c => c !== ALL).sort()], [courses]);
  const filteredCourses = useMemo(() => courses.filter(course =>
    (activeCategory === ALL || course.category === activeCategory) &&
    [course.title, course.category, course.instructor, course.description].some(value => value.toLowerCase().includes(search.trim().toLowerCase()))
  ), [courses, activeCategory, search]);

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-10">

        {/* Header */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <GraduationCap size={18} />
              <span>Study Tracker / Classes</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Explore Classes
            </h1>

            <p className="mt-2 text-slate-500">
              Learn new skills, explore topics, and grow at your own pace.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <BookOpen className="text-indigo-600" size={22} />
            <div>
              <p className="text-xs text-slate-500">Available classes</p>
              <p className="font-bold">{courses.length} Classes</p>
            </div>
          </div>
        </section>

        {/* Search */}
        <section className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search classes, topics, or teachers..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </section>

        {/* Course Categories */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">Browse Categories</h2>
              <p className="mt-1 text-sm text-slate-500">
                Find classes based on your interests.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Filter size={16} />
              Filter classes
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  activeCategory === category
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* All Classes */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">All Classes</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredCourses.length} classes found
              </p>
            </div>
          </div>

          {loading ? (
            <div role="status" className="rounded-2xl bg-white p-12 text-center text-slate-500">Loading classes...</div>
          ) : error ? (
            <div role="alert" className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <p className="text-red-700">{error}</p>
              <button onClick={() => { setLoading(true); setError(""); setRetry(n => n + 1); }} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white">Retry</button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Search className="mx-auto mb-3 text-slate-400" size={30} />
              <h3 className="font-semibold">No classes found</h3>
              <p className="mt-1 text-sm text-slate-500">
                {courses.length === 0 ? "Published classes will appear here when teachers publish them." : "Try another search term or category."}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <article
                  key={course.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 overflow-hidden">
                    {course.thumbnail ? (
                      <img src={course.thumbnail} alt={course.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-indigo-50 text-indigo-400"><BookOpen size={48} /></div>
                    )}

                    <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {course.category}
                    </span>

                    <span className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-1 text-xs font-medium text-white">
                      {course.duration}
                    </span>

                    <Link href={`/dashboard/courses/${course.id}`}
                      aria-label={`Open ${course.title}`}
                      className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-indigo-600 shadow-lg">
                        <Play size={24} fill="currentColor" />
                      </span>
                    </Link>
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {course.level}
                      </span>


                    </div>

                    <h3 className="line-clamp-2 min-h-12 text-lg font-bold transition group-hover:text-indigo-600">
                      {course.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {course.description}
                    </p>

                    <p className="mt-4 text-sm font-medium text-slate-700">
                      {course.instructor}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <BookOpen size={15} />
                        {course.lessons} Lessons
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Clock size={15} />
                        {course.duration === "—" ? "Duration unavailable" : course.duration + " total"}
                      </span>


                    </div>

                    <Link href={`/dashboard/courses/${course.id}`}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                    >
                      View Class
                      <ChevronRight size={17} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
