'use client';

import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
} from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  ArrowLeft,
  BookOpen,
  Plus,
  ImagePlus,
  Video,
  UploadCloud,
  X,
  Loader2,
  GraduationCap,
  AlertCircle,
  FolderOpen,
  CheckCircle2,
} from 'lucide-react';

import { createClass, getClass, addModule, getSignature, uploadVideo, saveVideo } from '../../../api/classVideoService';
import { uploadMedia } from '../../../api/uploadService';

const base = '/dashboard/teacher';

const field = `
  w-full rounded-xl border border-slate-300
  bg-white px-4 py-3 text-sm text-slate-900
  placeholder:text-slate-400 outline-none
  focus:border-indigo-500
  focus:ring-2 focus:ring-indigo-100
  [color-scheme:light]
`;

const labelStyle =
  'block text-sm font-semibold text-slate-700';

const categories = [
  'School Education',
  'Intermediate Education',
  'Degree Education',
  'Technical Courses',
  'Competitive Exams',
  'Other',
];

const schoolClasses = [
  '1st Class',
  '2nd Class',
  '3rd Class',
  '4th Class',
  '5th Class',
  '6th Class',
  '7th Class',
  '8th Class',
  '9th Class',
  '10th Class',
];

const schoolSubjects = [
  'Mathematics',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Telugu',
  'Hindi',
  'Social Studies',
  'Computer Science',
  'Other',
];

const technicalSubjects = [
  'Frontend Development',
  'Backend Development',
  'Full Stack Development',
  'Programming',
  'Database',
  'Artificial Intelligence',
  'Other',
];

const difficulties = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export default function CreateClass() {
  const router = useRouter();
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const pending = useRef<{ classId?: string; moduleId?: string; publicId?: string; file?: File }>({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'School Education',
    grade: '10th Class',
    subject: 'Mathematics',
    difficulty: 'Beginner',
    thumbnail: '',
  });

  const [thumbnailMode, setThumbnailMode] =
    useState<'device' | 'url'>('device');

  const [thumbnailFile, setThumbnailFile] =
    useState<File | null>(null);

  const [videoFile, setVideoFile] =
    useState<File | null>(null);

  const [thumbnailPreview, setThumbnailPreview] =
    useState('');

  const [videoPreview, setVideoPreview] =
    useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');

  const update = (
    key: keyof typeof form,
    value: string
  ) => {
    setForm((old) => ({
      ...old,
      [key]: value,
    }));
  };

  // Update fields when education category changes

  function changeCategory(category: string) {
    setForm((old) => ({
      ...old,
      category,
      grade:
        category === 'School Education'
          ? '10th Class'
          : category === 'Intermediate Education'
          ? '1st Year'
          : category === 'Degree Education'
          ? '1st Year'
          : '',
      subject:
        category === 'School Education'
          ? 'Mathematics'
          : category === 'Technical Courses'
          ? 'Frontend Development'
          : '',
    }));
  }

  // Generate local thumbnail preview

  useEffect(() => {
    if (!thumbnailFile) {
      setThumbnailPreview('');
      return;
    }

    const url = URL.createObjectURL(thumbnailFile);

    setThumbnailPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [thumbnailFile]);

  // Generate local video preview

  useEffect(() => {
    if (!videoFile) {
      setVideoPreview('');
      return;
    }

    const url = URL.createObjectURL(videoFile);

    setVideoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  // Validate thumbnail

  function handleThumbnail(file?: File) {
    if (!file) return;

    setError('');

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Thumbnail must be less than 5 MB.');
      return;
    }

    setThumbnailFile(file);
  }

  // Validate video

  function handleVideo(file?: File) {
    if (!file) return;

    setError('');

    const allowedTypes = [
      'video/mp4',
      'video/quicktime',
      'video/webm',
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select an MP4, MOV or WebM video.');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('Video must be less than 100 MB.');
      return;
    }

    setVideoFile(file);
  }

  // Create class

  async function submit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (saving || submittingRef.current) return;

    setError('');
    setProgress(0);

    if (form.title.trim().length < 3 || form.description.trim().length < 10) {
      setError('Enter a title of at least 3 characters and description of at least 10 characters.');
      return;
    }

    if (form.subject.trim().length < 2) {
      setError('Please enter or select a subject.');
      return;
    }

    if (!videoFile) {
      setError('Please select a class video.');
      return;
    }

    let thumbnailUrl =
      thumbnailMode === 'url'
        ? form.thumbnail.trim()
        : '';

    if (thumbnailUrl) {
      try {
        if (new URL(thumbnailUrl).protocol !== 'https:') {
          throw new Error();
        }
      } catch {
        setError('Enter a valid HTTPS thumbnail URL.');
        return;
      }
    }

    submittingRef.current = true;
    setSaving(true);

    try {
      // Keep the draft ID so a failed upload can be retried.
      if (!pending.current.classId) {
        if (thumbnailMode === 'device' && thumbnailFile) {
          setUploadStatus('Uploading thumbnail...');
          const thumbnail = await uploadMedia(thumbnailFile, 'image',
            value => setProgress(Math.round(value * 0.1)));
          thumbnailUrl = thumbnail.secure_url;
        }
        setUploadStatus('Creating class draft...');
        const created = await createClass({
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          subject: form.subject.trim(),
          thumbnail: thumbnailUrl,
        });
        pending.current.classId = created._id;
      }
      const classId = pending.current.classId;
      if (!classId) throw new Error('Missing class ID.');
      setProgress(15);
      setUploadStatus('Preparing module...');
      let current = await getClass(classId);
      if (!pending.current.moduleId) {
        if (!current.modules.length) current = await addModule(classId);
        pending.current.moduleId = current.modules[0]?._id;
      }
      const moduleId = pending.current.moduleId;
      if (!moduleId) throw new Error('Missing module ID.');
      if (pending.current.file !== videoFile) {
        pending.current.publicId = undefined;
        pending.current.file = videoFile;
      }
      if (!pending.current.publicId) {
        setUploadStatus('Generating secure upload signature...');
        const signature = await getSignature(classId);
        setUploadStatus('Uploading class video...');
        pending.current.publicId = await uploadVideo(videoFile, signature,
          value => setProgress(20 + Math.round(value * 0.7)));
      }
      setProgress(92);
      setUploadStatus('Saving verified video information...');
      const publicId = pending.current.publicId;
      if (!publicId) throw new Error('Missing uploaded video ID.');
      current = await getClass(classId);
      if (!current.modules.some(m => m.lessons.some(l => l.publicId === publicId))) {
        await saveVideo(classId, moduleId, {
          title: form.title.trim(), description: form.description.trim(), publicId,
        });
      }

      pending.current = {};
      setProgress(100);

      router.push(base);
      router.refresh();

    } catch (e) {
      setError((e instanceof Error ? e.message : 'Unable to create class.') + (pending.current.classId ? ' A draft exists. Retry here with the same class details, or manage it from My Classes.' : ''));
    } finally {
      submittingRef.current = false;
      setSaving(false);
      setUploadStatus('');
    }
  }

  const grades =
    form.category === 'School Education'
      ? schoolClasses
      : form.category === 'Intermediate Education'
      ? ['1st Year', '2nd Year']
      : form.category === 'Degree Education'
      ? ['1st Year', '2nd Year', '3rd Year', '4th Year']
      : [];

  const subjects =
    form.category === 'School Education'
      ? schoolSubjects
      : form.category === 'Technical Courses'
      ? technicalSubjects
      : [];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      <div className="mx-auto min-w-0 max-w-5xl space-y-6 p-4 sm:p-6">

        <Link
          href={base}
          className="inline-flex items-center gap-2
          text-sm font-medium text-slate-600
          hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to My Classes
        </Link>

        {/* Header */}

        <header className="flex items-center gap-4 rounded-2xl
        border border-slate-200 bg-white p-6">

          <div className="rounded-2xl bg-indigo-50 p-4
          text-indigo-600">
            <GraduationCap size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Create a New Class
            </h1>

            <p className="mt-1 text-sm text-slate-600">
              Upload educational content for your students.
            </p>
          </div>

        </header>

        <form
          onSubmit={submit}
          className="min-w-0 space-y-6"
        >

          {error && (
            <div
              role="alert"
              className="flex gap-3 rounded-xl border
              border-red-200 bg-red-50 p-4 text-red-700"
            >
              <AlertCircle size={20} />
              <p>{error}</p>
            </div>
          )}

          <fieldset disabled={saving} className="min-w-0 w-full space-y-6">

            {/* Basic Information */}

            <section className="space-y-5 rounded-2xl
            border border-slate-200 bg-white p-6">

              <div className="flex items-center gap-3
              border-b border-slate-100 pb-4">

                <BookOpen className="text-indigo-600" />

                <h2 className="text-lg font-bold text-slate-900">
                  Basic Information
                </h2>

              </div>

              {/* Education Category */}

              <label className="block space-y-2">

                <span className={labelStyle}>
                  Education Category *
                </span>

                <select
                  className={field}
                  value={form.category}
                  onChange={(e) =>
                    changeCategory(e.target.value)
                  }
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

              </label>

              <div className="grid gap-5 sm:grid-cols-2">

                {/* Class / Grade */}

                {grades.length > 0 && (
                  <label className="block space-y-2">

                    <span className={labelStyle}>
                      Class / Grade *
                    </span>

                    <select
                      required
                      className={field}
                      value={form.grade}
                      onChange={(e) =>
                        update('grade', e.target.value)
                      }
                    >
                      {grades.map((grade) => (
                        <option key={grade} value={grade}>
                          {grade}
                        </option>
                      ))}
                    </select>

                  </label>
                )}

                {/* Subject */}

                <label className="block space-y-2">

                  <span className={labelStyle}>
                    Subject *
                  </span>

                  {subjects.length > 0 ? (
                    <select
                      required
                      className={field}
                      value={form.subject}
                      onChange={(e) =>
                        update('subject', e.target.value)
                      }
                    >
                      {subjects.map((subject) => (
                        <option
                          key={subject}
                          value={subject}
                        >
                          {subject}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required
                      className={field}
                      placeholder="Enter subject"
                      value={form.subject}
                      onChange={(e) =>
                        update('subject', e.target.value)
                      }
                    />
                  )}

                </label>

              </div>

              {/* Title */}

              <label className="block space-y-2">

                <span className={labelStyle}>
                  Class Title *
                </span>

                <input
                  required
                  maxLength={120}
                  className={field}
                  placeholder="Introduction to Algebra"
                  value={form.title}
                  onChange={(e) =>
                    update('title', e.target.value)
                  }
                />

              </label>

              {/* Description */}

              <label className="block space-y-2">

                <span className={labelStyle}>
                  Description *
                </span>

                <textarea
                  required
                  rows={5}
                  maxLength={3000}
                  className={field}
                  placeholder="Explain what students will learn..."
                  value={form.description}
                  onChange={(e) =>
                    update('description', e.target.value)
                  }
                />

              </label>

              {/* Difficulty */}

              <label className="block space-y-2">

                <span className={labelStyle}>
                  Difficulty Level
                </span>

                <select
                  className={field}
                  value={form.difficulty}
                  onChange={(e) =>
                    update('difficulty', e.target.value)
                  }
                >
                  {difficulties.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

              </label>

            </section>

            {/* Thumbnail Section */}
            <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <ImagePlus className="shrink-0 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Class Thumbnail</h2>
                <span className="ml-auto text-xs text-slate-500">Optional</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(['device', 'url'] as const).map((mode) => (
                  <button key={mode} type="button" aria-pressed={thumbnailMode === mode} onClick={() => setThumbnailMode(mode)} className={`rounded-xl border px-3 py-3 text-sm font-semibold ${thumbnailMode === mode ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600'}`}>
                    {mode === 'device' ? 'Upload from Device' : 'Use Image URL'}
                  </button>
                ))}
              </div>
              {thumbnailMode === 'device' ? (
                <div className="min-w-0 space-y-4">
                  <input ref={thumbnailInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden style={{ display: 'none' }} onChange={(e) => { handleThumbnail(e.target.files?.[0]); e.target.value = ''; }} />
                  {!thumbnailFile ? (
                    <div className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-indigo-200 bg-slate-50 px-4 py-8 text-center">
                      <div className="rounded-2xl bg-indigo-100 p-4"><ImagePlus size={32} className="text-indigo-600" /></div>
                      <h3 className="font-semibold text-slate-900">Upload Class Thumbnail</h3>
                      <p className="text-sm text-slate-600">JPG, PNG or WebP — Maximum 5 MB</p>
                      <button type="button" onClick={() => thumbnailInputRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"><FolderOpen size={18} /> Browse Images</button>
                      <span className="text-xs text-slate-500">No file selected</span>
                    </div>
                  ) : (
                    <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200">
                      {thumbnailPreview && (<img src={thumbnailPreview} alt="Class thumbnail preview" className="aspect-video w-full max-h-[320px] bg-slate-100 object-contain" />)}
                      <div className="space-y-3 bg-slate-50 p-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <ImagePlus size={22} className="shrink-0 text-indigo-600" />
                          <div className="min-w-0 flex-1">
                            <p title={thumbnailFile.name} className="truncate text-sm font-semibold text-slate-900">{thumbnailFile.name}</p>
                            <p className="text-xs text-slate-600">{(thumbnailFile.size / 1024 / 1024).toFixed(2)} MB · Ready to upload</p>
                          </div>
                          <CheckCircle2 size={20} className="shrink-0 text-green-600" />
                        </div>
                        <div className="flex flex-wrap justify-end gap-2">
                          <button type="button" onClick={() => thumbnailInputRef.current?.click()} className="rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50">Replace Image</button>
                          <button type="button" onClick={() => setThumbnailFile(null)} className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"><X size={16} /> Remove</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <label htmlFor="thumbnail-url" className={labelStyle}>Thumbnail URL</label>
                  <input id="thumbnail-url" type="url" className={field} placeholder="https://example.com/image.jpg" value={form.thumbnail} onChange={(e) => update('thumbnail', e.target.value)} />
                </div>
              )}
            </section>

            {/* Video Upload Section */}
            <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <Video className="shrink-0 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Class Video</h2>
                <span className="ml-auto text-xs font-medium text-red-600">Required</span>
              </div>
              <p className="text-sm text-slate-600">Upload a recorded lesson directly from your device.</p>
              <div className="min-w-0 space-y-4">
                <input ref={videoInputRef} type="file" accept="video/mp4,video/quicktime,video/webm" hidden style={{ display: 'none' }} onChange={(e) => { handleVideo(e.target.files?.[0]); e.target.value = ''; }} />
                {!videoFile ? (
                  <div className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-indigo-200 bg-slate-50 px-4 py-8 text-center">
                    <div className="rounded-2xl bg-indigo-100 p-4"><UploadCloud size={32} className="text-indigo-600" /></div>
                    <h3 className="font-semibold text-slate-900">Upload Class Video</h3>
                    <p className="text-sm text-slate-600">MP4, MOV or WebM — Maximum 100 MB</p>
                    <button type="button" onClick={() => videoInputRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"><FolderOpen size={18} /> Browse Videos</button>
                    <span className="text-xs text-slate-500">No file selected</span>
                  </div>
                ) : (
                  <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200">
                    {videoPreview && (<video key={videoPreview} src={videoPreview} controls playsInline preload="metadata" className="aspect-video w-full max-h-[420px] bg-black object-contain" />)}
                    <div className="space-y-3 bg-slate-50 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <UploadCloud size={22} className="shrink-0 text-indigo-600" />
                        <div className="min-w-0 flex-1">
                          <p title={videoFile.name} className="truncate text-sm font-semibold text-slate-900">{videoFile.name}</p>
                          <p className="text-xs text-slate-600">{(videoFile.size / 1024 / 1024).toFixed(2)} MB · Ready to upload</p>
                        </div>
                        <CheckCircle2 size={20} className="shrink-0 text-green-600" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-2">
                        <button type="button" onClick={() => videoInputRef.current?.click()} className="rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50">Replace Video</button>
                        <button type="button" onClick={() => setVideoFile(null)} className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"><X size={16} /> Remove</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

          </fieldset>

          {/* Upload Progress */}

          {saving && (

            <section className="space-y-3 rounded-2xl
            border border-slate-200 bg-white p-5">

              <div className="flex justify-between
              text-sm font-semibold text-slate-700">

                <span aria-live="polite">
                  {uploadStatus}
                </span>

                <span>{progress}%</span>

              </div>

              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3 overflow-hidden
                rounded-full bg-slate-200"
              >

                <div
                  className="h-full rounded-full bg-indigo-600
                  transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />

              </div>

            </section>

          )}

          {/* Footer */}

          <div className="flex flex-wrap justify-end gap-3
          rounded-2xl border border-slate-200 bg-white p-5">

            <Link
              href={base}
              className="rounded-xl border border-slate-300
              px-5 py-3 text-sm font-semibold text-slate-700"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl
              bg-indigo-600 px-6 py-3 text-sm font-semibold
              text-white hover:bg-indigo-700
              disabled:cursor-not-allowed disabled:opacity-50"
            >

              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}

              {saving ? 'Creating Class...' : 'Create Class'}

            </button>

          </div>

        </form>

      </div>

    </main>
  );
}
