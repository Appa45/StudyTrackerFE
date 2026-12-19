
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import {
  BookOpen,
  Plus,
  Search,
  Video,
  RefreshCw,
  GraduationCap,
  Clock,
  Layers,
  PlayCircle,
  AlertCircle,
  Loader2,
  Globe,
  CheckCircle2,
  Pencil,
} from 'lucide-react';

import {
  getTeacherClasses,
  publishClass,
  type TeacherClass,
} from '../../../api/classVideoService';

const base = '/dashboard/teacher';

function getLessonCount(item: TeacherClass) {
  return item.lessonCount ??
    (item.modules ?? []).reduce(
      (total, module) =>
        total + (module.lessons?.length ?? 0),
      0
    );
}

function getDuration(item: TeacherClass) {
  return item.totalDuration ??
    (item.modules ?? []).reduce(
      (total, module) =>
        total +
        (module.lessons ?? []).reduce(
          (sum, lesson) => sum + (lesson.duration ?? 0),
          0
        ),
      0
    );
}

function formatDuration(seconds: number) {
  if (!seconds) return '0 min';

  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }

  if (minutes === 0) {
    return `${Math.floor(seconds)} sec`;
  }

  return `${minutes} min`;
}

export default function MyClasses() {
  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [retry, setRetry] = useState(0);

  const [publishingId, setPublishingId] =
    useState<string | null>(null);

  // Fetch teacher classes
  useEffect(() => {
    let active = true;

    async function fetchClasses() {
      setLoading(true);
      setError('');

      try {
        const data = await getTeacherClasses();

        if (!Array.isArray(data)) {
          throw new Error('Unexpected class response.');
        }

        if (active) {
          setClasses(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch classes.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchClasses();

    return () => {
      active = false;
    };
  }, [retry]);

  // Publish selected class
  async function handlePublish(id: string) {
    if (publishingId) return;

    setPublishingId(id);
    setActionError('');

    try {
      const updated = await publishClass(id);

      setClasses(previous =>
        previous.map(item =>
          item._id === id ? updated : item
        )
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to publish class.'
      );
    } finally {
      setPublishingId(null);
    }
  }

  // Search and filter classes
  const visible = classes.filter(item => {
    const searchText = `
      ${item.title}
      ${item.category}
      ${item.subject ?? ''}
      ${item.grade ?? ''}
    `.toLowerCase();

    const matchesSearch = searchText.includes(
      query.trim().toLowerCase()
    );

    const matchesStatus =
      filter === 'all' || item.status === filter;

    return matchesSearch && matchesStatus;
  });

  // Dashboard statistics
  const stats = [
    {
      label: 'Total Classes',
      value: classes.length,
      icon: BookOpen,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Published',
      value: classes.filter(
        item => item.status === 'published'
      ).length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Drafts',
      value: classes.filter(
        item => item.status === 'draft'
      ).length,
      icon: Layers,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Video Lessons',
      value: classes.reduce(
        (total, item) => total + getLessonCount(item),
        0
      ),
      icon: Video,
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <main className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            My Classes
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your uploaded classes and video lessons.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            disabled={loading || !!publishingId}
            onClick={() => setRetry(value => value + 1)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <Link
            href={`${base}/createClass`}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Class
          </Link>

        </div>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={22} />
              </div>

              <p className="text-sm text-slate-500">
                {stat.label}
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loading || error ? '—' : stat.value}
              </p>
            </div>
          );
        })}

      </section>

      {/* Search and filters */}
      <section className="flex flex-wrap gap-3">

        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">

          <Search
            size={18}
            className="shrink-0 text-slate-400"
          />

          <input
            aria-label="Search classes"
            className="w-full bg-transparent py-3 text-sm text-slate-900 outline-none"
            placeholder="Search classes, subjects or grades..."
            value={query}
            onChange={event => setQuery(event.target.value)}
          />

        </label>

        <select
          aria-label="Filter class status"
          value={filter}
          onChange={event => setFilter(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

      </section>

      {/* Action error */}
      {actionError && (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertCircle size={20} />
          <p>{actionError}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div
          role="status"
          className="flex flex-col items-center justify-center rounded-2xl border bg-white p-16"
        >
          <Loader2
            size={32}
            className="mb-4 animate-spin text-indigo-600"
          />

          <p className="text-sm text-slate-500">
            Loading your classes...
          </p>
        </div>

      ) : error ? (

        /* API error */
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"
        >
          <AlertCircle size={26} />

          <h2 className="mt-3 font-semibold">
            Unable to load classes
          </h2>

          <p className="mt-2 text-sm">{error}</p>

          <button
            onClick={() => setRetry(value => value + 1)}
            className="mt-4 flex items-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-sm"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>

      ) : visible.length === 0 ? (

        /* Empty state */
        <div className="rounded-2xl border bg-white p-12 text-center">

          <BookOpen
            size={48}
            className="mx-auto mb-4 text-indigo-500"
          />

          <h2 className="text-lg font-bold text-slate-900">
            {classes.length
              ? 'No matching classes'
              : 'No classes yet'}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {classes.length
              ? 'Try changing your search or filter.'
              : 'Upload your first class and start teaching.'}
          </p>

          {!classes.length && (
            <Link
              href={`${base}/createClass`}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm text-white"
            >
              <Plus size={18} />
              Create your first class
            </Link>
          )}

        </div>

      ) : (

        /* Class cards */
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

          {visible.map(item => {

            const lessons = (item.modules ?? []).flatMap(
              module => module.lessons ?? []
            );

            const firstVideo = lessons.find(
              lesson =>
                lesson.videoUrl &&
                lesson.videoType !== 'youtube'
            );

            const thumbnail =
              item.thumbnail ||
              firstVideo?.thumbnail;

            const lessonCount = getLessonCount(item);
            const classPath = `${base}/class/${encodeURIComponent(item._id)}`;
            const firstModule = item.modules?.[0];

            return (
              <article
                key={item._id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >

                {/* Uploaded video preview */}
                <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-indigo-50">

                  {firstVideo?.videoUrl ? (
                    <video
                      src={firstVideo.videoUrl}
                      poster={thumbnail || undefined}
                      controls
                      playsInline
                      preload="none"
                      className="h-full w-full bg-black object-contain"
                    />
                  ) : thumbnail ? (
                    <img
                      src={thumbnail}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <GraduationCap
                      size={60}
                      className="text-indigo-300"
                    />
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === 'published'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {item.status === 'published'
                      ? 'Published'
                      : 'Draft'}
                  </span>

                </div>

                {/* Class information */}
                <div className="flex flex-1 flex-col space-y-4 p-5">

                  <div className="flex flex-wrap gap-2">

                    <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600">
                      {item.category}
                    </span>

                    {item.grade && (
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                        {item.grade}
                      </span>
                    )}

                  </div>

                  <div>
                    <h2 className="line-clamp-2 text-lg font-bold text-slate-900">
                      {item.title}
                    </h2>

                    {item.subject && (
                      <p className="mt-1 text-xs font-medium text-indigo-600">
                        {item.subject}
                      </p>
                    )}

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  {/* Class statistics */}
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Video size={16} />
                      {lessonCount} lessons
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Clock size={16} />
                      {formatDuration(getDuration(item))}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Layers size={16} />
                      {item.modules?.length ?? 0} modules
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <BookOpen size={16} />
                      {item.difficulty}
                    </div>

                  </div>

                  {/* Uploaded lesson */}
                  {firstVideo && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">

                      <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                        <PlayCircle size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {firstVideo.title}
                        </p>

                        <p className="text-xs text-emerald-600">
                          Video available
                        </p>
                      </div>

                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-emerald-500"
                      />

                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-auto space-y-3 border-t border-slate-100 pt-4">

                    <div className="flex gap-2">

                      <Link
                        href={classPath}
                        className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Manage
                      </Link>

                      <Link
                        href={firstModule ? `${classPath}/modules/${encodeURIComponent(firstModule._id)}/lessons/add` : classPath}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                      >
                        <Video size={16} />
                        {firstModule ? "Add lesson" : "Add module"}
                      </Link>

                    </div>

                    <Link
                      href={`${classPath}/edit`}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={16} />
                      Edit Class
                    </Link>

                    {item.status === 'draft' && (
                      <button
                        type="button"
                        disabled={
                          !!publishingId ||
                          lessonCount === 0
                        }
                        onClick={() => handlePublish(item._id)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >

                        {publishingId === item._id ? (
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <Globe size={16} />
                        )}

                        {publishingId === item._id
                          ? 'Publishing...'
                          : 'Publish Class'}

                      </button>
                    )}

                  </div>

                </div>
              </article>
            );
          })}

        </section>
      )}

    </main>
  );
}
