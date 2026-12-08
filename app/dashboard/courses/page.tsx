
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Play,
  Clock,
  BookOpen,
  Star,
  ChevronRight,
  Filter,
  GraduationCap,
} from "lucide-react";

type Course = {
  id: number;
  title: string;
  description: string;
  instructor: string;
  category: string;
  duration: string;
  lessons: number;
  rating: number;
  students: string;
  progress: number;
  thumbnail: string;
  level: string;
};

const courses: Course[] = [
  {
    id: 1,
    title: "Complete React.js Masterclass",
    description: "Learn React from fundamentals to advanced concepts.",
    instructor: "John Smith",
    category: "React",
    duration: "12h 30m",
    lessons: 42,
    rating: 4.8,
    students: "12.5k",
    progress: 65,
    thumbnail:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=900",
    level: "Beginner",
  },
  {
    id: 2,
    title: "JavaScript for Modern Developers",
    description: "Master JavaScript, ES6+, async programming and more.",
    instructor: "Sarah Johnson",
    category: "JavaScript",
    duration: "10h 15m",
    lessons: 36,
    rating: 4.9,
    students: "18.2k",
    progress: 30,
    thumbnail:
      "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=900",
    level: "Intermediate",
  },
  {
    id: 3,
    title: "HTML & CSS Complete Guide",
    description: "Build responsive and beautiful websites from scratch.",
    instructor: "David Wilson",
    category: "HTML & CSS",
    duration: "8h 45m",
    lessons: 28,
    rating: 4.7,
    students: "9.8k",
    progress: 0,
    thumbnail:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=900",
    level: "Beginner",
  },
  {
    id: 4,
    title: "Node.js Backend Development",
    description: "Build REST APIs using Node.js, Express and MongoDB.",
    instructor: "Michael Brown",
    category: "Node.js",
    duration: "14h 20m",
    lessons: 48,
    rating: 4.8,
    students: "15.1k",
    progress: 0,
    thumbnail:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900",
    level: "Intermediate",
  },
  {
    id: 5,
    title: "Next.js Full Stack Development",
    description: "Create production-ready applications with Next.js.",
    instructor: "Emily Davis",
    category: "Next.js",
    duration: "16h 10m",
    lessons: 52,
    rating: 4.9,
    students: "11.4k",
    progress: 0,
    thumbnail:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900",
    level: "Advanced",
  },
  {
    id: 6,
    title: "TypeScript from Zero to Hero",
    description: "Write safer and scalable applications with TypeScript.",
    instructor: "Alex Morgan",
    category: "TypeScript",
    duration: "9h 40m",
    lessons: 32,
    rating: 4.8,
    students: "7.6k",
    progress: 0,
    thumbnail:
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=900",
    level: "Intermediate",
  },
];

const categories = [
  "All Courses",
  "React",
  "JavaScript",
  "HTML & CSS",
  "Node.js",
  "Next.js",
  "TypeScript",
];

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Courses");

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All Courses" ||
        course.category === activeCategory;

      const matchesSearch =
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.category.toLowerCase().includes(search.toLowerCase()) ||
        course.instructor.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const continueLearning = courses.filter(
    (course) => course.progress > 0
  );

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-10">

        {/* Header */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <GraduationCap size={18} />
              <span>Study Tracker / Courses</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Explore Courses
            </h1>

            <p className="mt-2 text-slate-500">
              Learn new skills, explore topics, and grow at your own pace.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <BookOpen className="text-indigo-600" size={22} />
            <div>
              <p className="text-xs text-slate-500">Available courses</p>
              <p className="font-bold">{courses.length} Courses</p>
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
            placeholder="Search courses, topics, or instructors..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
        </section>

        {/* Continue Learning */}
        {continueLearning.length > 0 && (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Continue Learning</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Pick up where you left off.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {continueLearning.map((course) => (
                <div
                  key={course.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-48 w-full object-cover sm:h-auto sm:w-2/5"
                    />

                    <div className="flex flex-1 flex-col justify-center p-5">
                      <span className="text-xs font-semibold text-indigo-600">
                        {course.category}
                      </span>

                      <h3 className="mt-2 font-bold">{course.title}</h3>

                      <p className="mt-1 text-sm text-slate-500">
                        By {course.instructor}
                      </p>

                      <div className="mt-4">
                        <div className="mb-2 flex justify-between text-xs">
                          <span className="text-slate-500">
                            Course progress
                          </span>
                          <span className="font-semibold text-indigo-600">
                            {course.progress}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          window.location.href = `/courses/${course.id}`
                        }
                        className="mt-5 flex w-fit items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        <Play size={15} fill="currentColor" />
                        Continue Course
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Course Categories */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">Browse Categories</h2>
              <p className="mt-1 text-sm text-slate-500">
                Find courses based on your interests.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Filter size={16} />
              Filter courses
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

        {/* All Courses */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">All Courses</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredCourses.length} courses found
              </p>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Search className="mx-auto mb-3 text-slate-400" size={30} />
              <h3 className="font-semibold">No courses found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term or category.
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
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {course.category}
                    </span>

                    <span className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-1 text-xs font-medium text-white">
                      {course.duration}
                    </span>

                    <button
                      onClick={() =>
                        window.location.href = `/courses/${course.id}`
                      }
                      aria-label={`Open ${course.title}`}
                      className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-indigo-600 shadow-lg">
                        <Play size={24} fill="currentColor" />
                      </span>
                    </button>
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {course.level}
                      </span>

                      <div className="flex items-center gap-1 text-sm font-semibold">
                        <Star
                          size={15}
                          className="fill-amber-400 text-amber-400"
                        />
                        {course.rating}
                      </div>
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
                        {course.duration}
                      </span>

                      <span>{course.students} students</span>
                    </div>

                    <button
                      onClick={() =>
                        window.location.href = `/courses/${course.id}`
                      }
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                    >
                      View Course
                      <ChevronRight size={17} />
                    </button>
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
