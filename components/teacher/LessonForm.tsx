
"use client";

import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  Video,
  Clock,
  FileVideo,
  X,
  Save,
  AlertCircle,
  CheckCircle2,
  HardDrive,
} from "lucide-react";

export type LessonFormData = {
  title: string;
  description: string;
  duration: number;
  videoUrl?: string;
};

type LessonFormProps = {
  mode?: "add" | "edit";
  initialData?: LessonFormData;
  onSubmit: (
    data: LessonFormData,
    file: File | null
  ) => void | Promise<void>;
  onCancel: () => void;
};

const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const ALLOWED_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

const EMPTY_FORM: LessonFormData = {
  title: "",
  description: "",
  duration: 0,
  videoUrl: "",
};

function formatDuration(seconds: number) {
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }

  return `${minutes}m ${secs}s`;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 " +
  "bg-white px-4 py-3 text-sm text-slate-800 " +
  "outline-none focus:border-indigo-500 " +
  "focus:ring-2 focus:ring-indigo-100";

export default function LessonForm({
  mode = "add",
  initialData = EMPTY_FORM,
  onSubmit,
  onCancel,
}: LessonFormProps) {
  const [form, setForm] =
    useState<LessonFormData>(initialData);

  const [videoFile, setVideoFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const [metadataLoading, setMetadataLoading] =
    useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Create local video preview
  useEffect(() => {
    if (!videoFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(videoFile);

    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  function updateField(
    field: "title" | "description",
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess(false);
  }

  function selectVideo(file: File) {
    setError("");
    setSuccess(false);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please select an MP4, MOV or WEBM video.");
      return;
    }

    if (file.size > MAX_VIDEO_SIZE) {
      setError("Video size must not exceed 100 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected video is empty.");
      return;
    }

    setMetadataLoading(true);
    setVideoFile(file);

    setForm((previous) => ({
      ...previous,
      duration: 0,
    }));
  }

  function removeVideo() {
    setVideoFile(null);
    setMetadataLoading(false);

    setForm((previous) => ({
      ...previous,
      videoUrl: "",
      duration: 0,
    }));

    setError("");
    setSuccess(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleVideoMetadata(
    event: React.SyntheticEvent<HTMLVideoElement>
  ) {
    const duration = event.currentTarget.duration;

    if (!Number.isFinite(duration) || duration <= 0) {
      setError("Unable to detect video duration.");
      setMetadataLoading(false);
      return;
    }

    setForm((previous) => ({
      ...previous,
      duration,
    }));

    setMetadataLoading(false);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess(false);

    if (form.title.trim().length < 3) {
      setError("Lesson title must contain at least 3 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    if (!videoFile && !form.videoUrl) {
      setError("Please select a lesson video.");
      return;
    }

    if (
      metadataLoading ||
      !Number.isFinite(form.duration) ||
      form.duration <= 0
    ) {
      setError("Please wait until video duration is detected.");
      return;
    }

    try {
      setSaving(true);

      await onSubmit(
        {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
        },
        videoFile
      );

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save lesson."
      );
    } finally {
      setSaving(false);
    }
  }

  const videoSource = videoFile
    ? previewUrl
    : form.videoUrl;

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 items-start
      gap-6 lg:grid-cols-3"
    >
      {/* Main lesson form */}
      <section className="space-y-6 rounded-2xl
        border border-slate-200 bg-white
        p-5 md:p-6 lg:col-span-2">

        <div className="flex items-center gap-2
          border-b border-slate-100 pb-4">

          <Video size={21} className="text-indigo-600" />

          <h2 className="text-lg font-semibold text-slate-900">
            Lesson Information
          </h2>
        </div>

        {/* Error */}
        {error && (
          <div role="alert"
            className="flex items-center gap-2
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-700">

            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div role="status"
            className="flex items-center gap-2
            rounded-xl border border-green-200
            bg-green-50 p-4 text-sm text-green-700">

            <CheckCircle2 size={19} />
            Lesson validated successfully in demo mode.
          </div>
        )}

        {/* Lesson title */}
        <div>
          <label htmlFor="lessonTitle"
            className="mb-2 block text-sm
            font-medium text-slate-700">
            Lesson Title *
          </label>

          <input
            id="lessonTitle"
            required
            maxLength={120}
            value={form.title}
            onChange={(event) =>
              updateField("title", event.target.value)
            }
            placeholder="e.g. Introduction to Redux Toolkit"
            className={inputClass}
          />

          <p className="mt-1 text-right text-xs
            text-slate-400">
            {form.title.length}/120
          </p>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="lessonDescription"
            className="mb-2 block text-sm
            font-medium text-slate-700">
            Lesson Description *
          </label>

          <textarea
            id="lessonDescription"
            required
            rows={5}
            maxLength={2000}
            value={form.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            placeholder="Describe what students will learn..."
            className={`${inputClass} resize-y`}
          />

          <p className="mt-1 text-right text-xs
            text-slate-400">
            {form.description.length}/2000
          </p>
        </div>

        {/* Video upload */}
        <div>
          <label className="mb-3 block text-sm
            font-medium text-slate-700">
            Lesson Video *
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) selectVideo(file);

              event.target.value = "";
            }}
          />

          {!videoSource ? (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);

                const file = event.dataTransfer.files?.[0];

                if (file) selectVideo(file);
              }}
              className={`rounded-2xl border-2
                border-dashed p-8 text-center transition ${
                  dragging
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 bg-slate-50"
                }`}
            >
              <div className="mx-auto mb-4 flex h-16 w-16
                items-center justify-center rounded-2xl
                bg-indigo-100 text-indigo-600">

                <UploadCloud size={32} />
              </div>

              <h3 className="font-semibold text-slate-800">
                Upload Lesson Video
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Drag and drop your video here
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 rounded-lg bg-indigo-600
                px-5 py-2.5 text-sm font-medium
                text-white hover:bg-indigo-700"
              >
                Browse Files
              </button>

              <p className="mt-4 text-xs text-slate-400">
                MP4, MOV, WEBM · Maximum 100 MB
              </p>
            </div>
          ) : (
            <div className="space-y-4">

              {/* Video preview */}
              <div className="relative overflow-hidden
                rounded-xl bg-black">

                <video
                  key={videoSource}
                  src={videoSource}
                  controls
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={handleVideoMetadata}
                  onError={() => {
                    setMetadataLoading(false);
                    setError(
                      "Unable to preview this video. Select another file."
                    );

                    setForm((previous) => ({
                      ...previous,
                      duration: 0,
                    }));
                  }}
                  className="aspect-video w-full object-contain"
                />

                <button
                  type="button"
                  aria-label="Remove video"
                  onClick={removeVideo}
                  className="absolute right-3 top-3
                  rounded-full bg-black/60 p-2 text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* File details */}
              <div className="flex items-center gap-3
                rounded-xl border border-slate-200 p-4">

                <div className="rounded-lg bg-indigo-50
                  p-3 text-indigo-600">

                  <FileVideo size={24} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm
                    font-semibold text-slate-800">
                    {videoFile?.name || "Existing lesson video"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {videoFile
                      ? `${(
                          videoFile.size /
                          (1024 * 1024)
                        ).toFixed(2)} MB`
                      : "Existing video"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  className="text-sm font-medium
                  text-indigo-600 hover:text-indigo-700"
                >
                  Replace
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3
          border-t border-slate-100 pt-5">

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-xl border border-slate-200
            px-5 py-3 text-sm font-medium
            text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || metadataLoading}
            className="inline-flex items-center gap-2
            rounded-xl bg-indigo-600 px-5 py-3
            text-sm font-medium text-white
            hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save size={17} />

            {saving
              ? "Saving..."
              : mode === "edit"
                ? "Save Changes"
                : "Save Lesson"}
          </button>
        </div>
      </section>

      {/* Right sidebar */}
      <aside className="space-y-5">

        <section className="rounded-2xl border
          border-slate-200 bg-white p-5">

          <h2 className="mb-4 font-semibold text-slate-900">
            Video Information
          </h2>

          <div className="space-y-4">

            <div className="flex items-center gap-3
              rounded-xl bg-indigo-50 p-4">

              <Clock size={23} className="text-indigo-600" />

              <div>
                <p className="text-xs text-slate-500">
                  Video Duration
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {metadataLoading
                    ? "Detecting..."
                    : form.duration > 0
                      ? formatDuration(form.duration)
                      : "Not available"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3
              rounded-xl bg-slate-50 p-4">

              <HardDrive
                size={23}
                className="text-slate-500"
              />

              <div>
                <p className="text-xs text-slate-500">
                  File Size
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {videoFile
                    ? `${(
                        videoFile.size /
                        (1024 * 1024)
                      ).toFixed(2)} MB`
                    : "—"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Upload instructions */}
        <section className="rounded-2xl border
          border-indigo-100 bg-indigo-50 p-5">

          <h3 className="mb-3 font-semibold text-indigo-900">
            Video Guidelines
          </h3>

          <div className="space-y-3 text-sm text-indigo-800">

            {[
              "Use MP4, MOV or WEBM format.",
              "Maximum file size is 100 MB.",
              "Recommended resolution is 1080p.",
              "Keep audio clear and understandable.",
              "Duration is detected automatically.",
            ].map((tip) => (
              <div key={tip} className="flex items-start gap-2">

                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0"
                />

                <span>{tip}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Lesson preview */}
        <section className="rounded-2xl border
          border-slate-200 bg-white p-5">

          <h3 className="mb-4 font-semibold text-slate-900">
            Lesson Preview
          </h3>

          <div className="flex items-start gap-3">

            <div className="rounded-lg bg-indigo-50
              p-3 text-indigo-600">

              <Video size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="break-words text-sm
                font-semibold text-slate-800">
                {form.title || "Lesson title"}
              </h4>

              <p className="mt-2 line-clamp-3 text-xs
                leading-relaxed text-slate-500">
                {form.description || "Lesson description"}
              </p>

              <p className="mt-3 text-xs text-slate-400">
                {formatDuration(form.duration)}
              </p>
            </div>
          </div>
        </section>
      </aside>
    </form>
  );
}
