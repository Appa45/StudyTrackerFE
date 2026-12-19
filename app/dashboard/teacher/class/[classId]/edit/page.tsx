
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  ImagePlus,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

type ClassForm = {
  title: string;
  description: string;
  category: string;
  subject: string;
  grade: string;
  difficulty: string;
  thumbnail: string;
};

const STATIC_CLASS: ClassForm = {
  title: "React & Redux Masterclass",
  description:
    "Learn React, Redux Toolkit and modern state management with practical examples.",
  category: "Web Development",
  subject: "React.js",
  grade: "Professional",
  difficulty: "Intermediate",
  thumbnail: "",
};

const CATEGORIES = [
  "Web Development",
  "Mobile Development",
  "Programming",
  "Data Science",
  "Artificial Intelligence",
  "Mathematics",
  "Science",
  "Other",
];

const GRADES = [
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "Undergraduate",
  "Professional",
];

const DIFFICULTIES = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 " +
  "bg-white px-4 py-3 text-sm text-slate-800 " +
  "outline-none transition focus:border-indigo-500 " +
  "focus:ring-2 focus:ring-indigo-100";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

export default function EditClassPage() {
  const params = useParams<{ classId: string }>();
  const router = useRouter();

  const classId = params.classId;

  const basePath =
    `/dashboard/teacher/class/${classId}`;

  const [form, setForm] =
    useState<ClassForm>(STATIC_CLASS);

  const [thumbnailFile, setThumbnailFile] =
    useState<File | null>(null);

  const [thumbnailPreview, setThumbnailPreview] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Create and clean up thumbnail preview
  useEffect(() => {
    if (!thumbnailFile) {
      setThumbnailPreview("");
      return;
    }

    const url = URL.createObjectURL(thumbnailFile);

    setThumbnailPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [thumbnailFile]);

  function updateField(
    field: keyof ClassForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSuccess(false);
    setError("");
  }

  function handleThumbnail(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Thumbnail must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setThumbnailFile(file);
    setError("");
    setSuccess(false);

    event.target.value = "";
  }

  function removeThumbnail() {
    setThumbnailFile(null);
    updateField("thumbnail", "");
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (form.title.trim().length < 3) {
      setError("Class title must contain at least 3 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    if (form.subject.trim().length < 2) {
      setError("Please enter a valid subject.");
      return;
    }

    if (!form.grade || !form.difficulty) {
      setError("Please select grade and difficulty.");
      return;
    }

    // Static demo only — replace with API later
    console.log("Updated class:", {
      classId,
      ...form,
      thumbnailFile: thumbnailFile?.name,
    });

    setSuccess(true);
  }

  const preview =
    thumbnailPreview || form.thumbnail;

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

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

        {/* Page header */}
        <section className="rounded-2xl border
          border-slate-200 bg-white p-6">

          <div className="flex items-center gap-4">

            <div className="flex h-14 w-14 shrink-0
              items-center justify-center rounded-xl
              bg-indigo-100 text-indigo-600">
              <GraduationCap size={30} />
            </div>

            <div>
              <h1 className="text-2xl font-bold
                text-slate-900">
                Edit Class
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Update your class information and thumbnail.
              </p>
            </div>

          </div>
        </section>

        {/* Error message */}
        {error && (
          <div role="alert"
            className="flex items-center gap-3 rounded-xl
            border border-red-200 bg-red-50 p-4
            text-sm text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div role="status"
            className="flex flex-wrap items-center
            justify-between gap-3 rounded-xl border
            border-green-200 bg-green-50 p-4">

            <div className="flex items-center gap-2
              text-sm text-green-700">
              <CheckCircle2 size={20} />
              Form validated successfully (demo).
            </div>

            <Link
              href={basePath}
              className="text-sm font-medium text-green-700
              underline"
            >
              Back to Class
            </Link>

          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-start
          gap-6 lg:grid-cols-3"
        >

          {/* Main form */}
          <section className="space-y-6 rounded-2xl
            border border-slate-200 bg-white
            p-5 md:p-6 lg:col-span-2">

            <div className="flex items-center gap-2
              border-b border-slate-100 pb-4">
              <BookOpen
                size={20}
                className="text-indigo-600"
              />
              <h2 className="text-lg font-semibold
                text-slate-900">
                Basic Information
              </h2>
            </div>

            {/* Class title */}
            <div>
              <label htmlFor="title" className={labelClass}>
                Class Title *
              </label>

              <input
                id="title"
                required
                maxLength={120}
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="Enter class title"
                className={inputClass}
              />

              <p className="mt-1 text-right text-xs
                text-slate-400">
                {form.title.length}/120
              </p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description"
                className={labelClass}>
                Description *
              </label>

              <textarea
                id="description"
                required
                rows={5}
                maxLength={2000}
                value={form.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                placeholder="Describe what students will learn"
                className={`${inputClass} resize-y`}
              />

              <p className="mt-1 text-right text-xs
                text-slate-400">
                {form.description.length}/2000
              </p>
            </div>

            <div className="grid grid-cols-1
              gap-5 sm:grid-cols-2">

              {/* Category */}
              <div>
                <label htmlFor="category"
                  className={labelClass}>
                  Category *
                </label>

                <select
                  id="category"
                  required
                  value={form.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="">Select category</option>

                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="subject"
                  className={labelClass}>
                  Subject *
                </label>

                <input
                  id="subject"
                  required
                  value={form.subject}
                  onChange={(event) =>
                    updateField(
                      "subject",
                      event.target.value
                    )
                  }
                  placeholder="e.g. JavaScript"
                  className={inputClass}
                />
              </div>

              {/* Grade */}
              <div>
                <label htmlFor="grade"
                  className={labelClass}>
                  Grade / Level *
                </label>

                <select
                  id="grade"
                  required
                  value={form.grade}
                  onChange={(event) =>
                    updateField(
                      "grade",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="">Select grade</option>

                  {GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty */}
              <div>
                <label htmlFor="difficulty"
                  className={labelClass}>
                  Difficulty *
                </label>

                <select
                  id="difficulty"
                  required
                  value={form.difficulty}
                  onChange={(event) =>
                    updateField(
                      "difficulty",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  {DIFFICULTIES.map((difficulty) => (
                    <option
                      key={difficulty}
                      value={difficulty}
                    >
                      {difficulty}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Form actions */}
            <div className="flex flex-wrap justify-end
              gap-3 border-t border-slate-100 pt-5">

              <button
                type="button"
                onClick={() => router.push(basePath)}
                className="rounded-xl border
                border-slate-200 px-5 py-3 text-sm
                font-medium text-slate-600
                hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="inline-flex items-center
                justify-center gap-2 rounded-xl
                bg-indigo-600 px-5 py-3 text-sm
                font-medium text-white
                hover:bg-indigo-700"
              >
                <Save size={17} />
                Save Changes
              </button>

            </div>
          </section>

          {/* Right sidebar */}
          <aside className="space-y-5">

            {/* Thumbnail section */}
            <section className="rounded-2xl border
              border-slate-200 bg-white p-5">

              <h2 className="mb-4 font-semibold
                text-slate-900">
                Class Thumbnail
              </h2>

              {preview ? (
                <div className="relative overflow-hidden
                  rounded-xl border border-slate-200">

                  <img
                    src={preview}
                    alt="Class thumbnail preview"
                    className="aspect-video w-full object-cover"
                  />

                  <button
                    type="button"
                    aria-label="Remove thumbnail"
                    onClick={removeThumbnail}
                    className="absolute right-2 top-2
                    rounded-full bg-black/60 p-2
                    text-white"
                  >
                    <X size={16} />
                  </button>

                </div>
              ) : (
                <div className="flex aspect-video
                  flex-col items-center justify-center
                  rounded-xl border-2 border-dashed
                  border-slate-200 bg-slate-50">

                  <ImagePlus
                    size={36}
                    className="mb-2 text-slate-400"
                  />

                  <p className="text-sm text-slate-500">
                    No thumbnail selected
                  </p>

                </div>
              )}

              <label className="mt-4 flex cursor-pointer
                items-center justify-center gap-2
                rounded-xl border border-indigo-200
                bg-indigo-50 px-4 py-3 text-sm
                font-medium text-indigo-600
                hover:bg-indigo-100">

                <ImagePlus size={18} />

                {preview
                  ? "Change Thumbnail"
                  : "Upload Thumbnail"}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleThumbnail}
                  className="hidden"
                />

              </label>

              <p className="mt-3 text-xs leading-relaxed
                text-slate-400">
                Recommended: 1280 × 720 pixels.
                JPG, PNG or WEBP. Maximum 5 MB.
              </p>

            </section>

            {/* Live class preview */}
            <section className="rounded-2xl border
              border-slate-200 bg-white p-5">

              <h2 className="mb-4 font-semibold
                text-slate-900">
                Live Preview
              </h2>

              <div className="overflow-hidden rounded-xl
                border border-slate-200">

                {preview ? (
                  <img
                    src={preview}
                    alt="Course preview"
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video
                    items-center justify-center
                    bg-gradient-to-br from-indigo-100
                    to-blue-50">

                    <GraduationCap
                      size={48}
                      className="text-indigo-400"
                    />

                  </div>
                )}

                <div className="space-y-3 p-4">

                  <span className="inline-block rounded-full
                    bg-indigo-50 px-2.5 py-1 text-xs
                    font-medium text-indigo-600">
                    {form.category || "Category"}
                  </span>

                  <h3 className="break-words font-bold
                    text-slate-900">
                    {form.title || "Class title"}
                  </h3>

                  <p className="line-clamp-3 text-xs
                    leading-relaxed text-slate-500">
                    {form.description || "Class description"}
                  </p>

                  <div className="flex items-center
                    justify-between border-t
                    border-slate-100 pt-3">

                    <span className="text-xs text-slate-500">
                      {form.difficulty}
                    </span>

                    <span className="text-xs text-slate-500">
                      {form.grade}
                    </span>

                  </div>
                </div>
              </div>
            </section>

          </aside>
        </form>

        <p className="text-center text-xs text-slate-400">
          StudyTracker Teacher Portal · Static Demo
        </p>

      </div>
    </main>
  );
}
