
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  Video,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  AlertCircle,
  RefreshCw,
  CloudUpload,
} from "lucide-react";

import LessonForm, {
  type LessonFormData,
} from "@/components/teacher/LessonForm";

import {
  getClass,
  getSignature,
  uploadVideo,
  saveVideo,
} from "@/app/api/classVideoService";

type AddLessonClass = Awaited<ReturnType<typeof getClass>> & {
  title: string;
};

export default function AddLessonPage() {
  const params = useParams<{
    classId: string;
    moduleId: string;
  }>();

  const router = useRouter();

  const { classId, moduleId } = params;

  const basePath =
    `/dashboard/teacher/class/${encodeURIComponent(classId)}`;

  const [classData, setClassData] =
    useState<AddLessonClass | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("");

  const [savedLesson, setSavedLesson] =
    useState<LessonFormData | null>(null);

  const submittingRef = useRef(false);

  // Retain the uploaded public ID if saving fails.
  // This avoids uploading the same video again.
  const pendingUpload = useRef<{
    classId?: string;
    moduleId?: string;
    file?: File;
    publicId?: string;
  }>({});

  // Fetch actual class and module details
  useEffect(() => {
    let active = true;

    async function loadClass() {
      setLoading(true);
      setError("");
      setClassData(null);

      try {
        const result = await getClass(classId);

        if (!result || !Array.isArray(result.modules)) {
          throw new Error("Invalid class response.");
        }

        const selectedModule = result.modules.find(
          (module) => module._id === moduleId
        );

        if (!selectedModule) {
          throw new Error(
            "The selected module does not exist."
          );
        }

        if (!("title" in result) || typeof result.title !== "string") {
          throw new Error("Class response is missing its title.");
        }

        if (active) {
          setClassData({ ...result, title: result.title });
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load class details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadClass();

    return () => {
      active = false;
    };
  }, [classId, moduleId, retry]);

  const selectedModule = classData?.modules.find(
    (module) => module._id === moduleId
  );

  // Upload video and save lesson
  async function handleSave(
    data: LessonFormData,
    file: File | null
  ) {
    if (submittingRef.current) {
      throw new Error("An upload is already in progress.");
    }

    if (!file) {
      throw new Error("Please select a video file.");
    }

    if (!selectedModule) {
      throw new Error("Selected module was not found.");
    }

    submittingRef.current = true;

    setUploading(true);
    setProgress(0);
    setSavedLesson(null);

    try {
      // Reset pending upload when the file or route changes.
      if (
        pendingUpload.current.file !== file ||
        pendingUpload.current.classId !== classId ||
        pendingUpload.current.moduleId !== moduleId
      ) {
        pendingUpload.current = {
          classId,
          moduleId,
          file,
        };
      }

      // STEP 1: Generate signature and upload video
      if (!pendingUpload.current.publicId) {
        setUploadStatus(
          "Generating secure upload signature..."
        );

        setProgress(5);

        const signature = await getSignature(classId);

        // STEP 2: Upload directly to Cloudinary
        setUploadStatus("Uploading video to Cloudinary...");
        setProgress(10);

        const publicId = await uploadVideo(
          file,
          signature,
          (value) => {
            setProgress(
              10 + Math.round(value * 0.75)
            );
          }
        );

        pendingUpload.current.publicId = publicId;
      }

      const publicId = pendingUpload.current.publicId;

      if (!publicId) {
        throw new Error("Missing uploaded video ID.");
      }

      // STEP 3: Verify whether the lesson was already saved.
      setProgress(90);
      setUploadStatus("Checking uploaded lesson...");

      const currentClass = await getClass(classId);

      const existingModule = currentClass.modules.find(
        (module) => module._id === moduleId
      );

      if (!existingModule) {
        throw new Error("Selected module no longer exists.");
      }

      const alreadySaved = existingModule.lessons.some(
        (lesson) => lesson.publicId === publicId
      );

      // STEP 4: Save verified video information in MongoDB
      if (!alreadySaved) {
        setUploadStatus("Saving lesson information...");
        setProgress(95);

        await saveVideo(classId, moduleId, {
          title: data.title.trim(),
          description: data.description.trim(),
          publicId,
        });
      }

      // STEP 5: Complete upload
      setProgress(100);
      setUploadStatus("Lesson saved successfully.");

      setSavedLesson(data);

      pendingUpload.current = {};

    } catch (err) {
      setUploadStatus("Unable to complete lesson upload.");

      // LessonForm will display this error.
      throw new Error(
        err instanceof Error
          ? err.message
          : "Unable to save lesson."
      );
    } finally {
      setUploading(false);
      submittingRef.current = false;
    }
  }

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-[60vh] flex-col
        items-center justify-center gap-3">

        <Loader2
          size={36}
          className="animate-spin text-indigo-600"
        />

        <p className="text-sm text-slate-500">
          Loading class details...
        </p>
      </main>
    );
  }

  // Error screen
  if (error || !classData || !selectedModule) {
    return (
      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-xl rounded-2xl
          border border-red-200 bg-white p-8 text-center">

          <AlertCircle
            size={40}
            className="mx-auto mb-4 text-red-500"
          />

          <h2 className="text-xl font-bold text-slate-900">
            Unable to load class
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            {error || "Class or module not found."}
          </p>

          <div className="mt-6 flex flex-wrap
            justify-center gap-3">

            <button
              onClick={() => setRetry((value) => value + 1)}
              className="flex items-center gap-2 rounded-lg
              bg-indigo-600 px-4 py-2.5 text-sm text-white"
            >
              <RefreshCw size={16} />
              Retry
            </button>

            <Link
              href={basePath}
              className="rounded-lg border border-slate-200
              px-4 py-2.5 text-sm text-slate-600"
            >
              Back to Class
            </Link>
          </div>
        </div>
      </main>
    );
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
            {classData.title}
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

          {/* Actual module details */}
          <div className="mt-5 flex items-center gap-3
            rounded-xl border border-indigo-100
            bg-indigo-50 p-4">

            <BookOpen
              size={21}
              className="shrink-0 text-indigo-600"
            />

            <div>
              <p className="text-xs text-indigo-500">
                Selected Module
              </p>

              <p className="mt-1 text-sm font-semibold
                text-indigo-900">
                {selectedModule.title}
              </p>

              <p className="mt-1 text-xs text-indigo-600">
                {selectedModule.lessons.length} existing lessons
              </p>
            </div>
          </div>
        </section>

        {/* Upload progress */}
        {uploading && (
          <section
            role="status"
            className="rounded-2xl border border-indigo-200
            bg-white p-5"
          >
            <div className="mb-4 flex items-center gap-3">

              <div className="rounded-xl bg-indigo-50
                p-3 text-indigo-600">

                <CloudUpload size={24} />
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">
                  Uploading Lesson
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {uploadStatus}
                </p>
              </div>

              <span className="font-bold text-indigo-600">
                {progress}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Lesson upload progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 overflow-hidden rounded-full
              bg-slate-100"
            >
              <div
                style={{ width: `${progress}%` }}
                className="h-full rounded-full bg-indigo-600
                transition-all duration-300"
              />
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Please keep this page open until the upload
              is completed.
            </p>
          </section>
        )}

        {/* Reusable lesson form */}
        {!savedLesson && (
          <LessonForm
            mode="add"
            onSubmit={handleSave}
            onCancel={() => router.push(basePath)}
          />
        )}

        {/* Successful submission */}
        {savedLesson && (
          <section className="rounded-2xl border
            border-green-200 bg-green-50 p-6">

            <div className="flex items-start gap-3">

              <CheckCircle2
                size={28}
                className="shrink-0 text-green-600"
              />

              <div className="flex-1">
                <h3 className="text-lg font-semibold
                  text-green-800">
                  Lesson Added Successfully
                </h3>

                <p className="mt-2 text-sm text-green-700">
                  {savedLesson.title}
                </p>

                <p className="mt-1 text-xs text-green-700">
                  Video duration detected locally:{" "}
                  {savedLesson.duration.toFixed(2)} seconds
                </p>

                <p className="mt-3 text-sm text-green-700">
                  Your video has been uploaded and the
                  lesson has been saved.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">

                  <button
                    onClick={() => {
                      router.push(basePath);
                      router.refresh();
                    }}
                    className="rounded-lg bg-green-600
                    px-4 py-2.5 text-sm font-medium
                    text-white hover:bg-green-700"
                  >
                    Back to Manage Class
                  </button>

                  <button
                    onClick={() => {
                      setSavedLesson(null);
                      setProgress(0);
                      setUploadStatus("");
                      setRetry((value) => value + 1);
                    }}
                    className="rounded-lg border
                    border-green-300 px-4 py-2.5
                    text-sm font-medium text-green-700"
                  >
                    Add Another Lesson
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        <p className="text-center text-xs text-slate-400">
          StudyTracker Teacher Portal
        </p>
      </div>
    </main>
  );
}
