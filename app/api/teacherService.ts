
const API =
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000/api';

// ==========================================
// COURSE TYPE
// ==========================================

export type Course = {
  _id: string;

  // Basic information
  title: string;
  description: string;
  category: string;
  difficulty: string;

  // Education information
  grade?: string;
  subject?: string;

  // Thumbnail information
  thumbnail?: string;

  // Video information
  videoUrl?: string;
  videoPublicId?: string;
  duration?: number;

  // Course status
  status: 'draft' | 'published';
  lessonCount?: number;

  // Additional information
  createdAt?: string;
  updatedAt?: string;
};

// ==========================================
// CREATE COURSE INPUT
// ==========================================

export type CourseInput = Pick<
  Course,
  | 'title'
  | 'description'
  | 'category'
  | 'difficulty'
  | 'grade'
  | 'subject'
  | 'thumbnail'
  | 'videoUrl'
  | 'videoPublicId'
  | 'duration'
>;

// ==========================================
// COMMON API REQUEST
// ==========================================

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {

  const res = await fetch(
    `${API.replace(/\/$/, '')}${path}`,
    {
      ...options,

      credentials: 'include',

      cache: 'no-store',

      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }
  );

  const body = await res.json();

  if (!res.ok || body.success === false) {
    throw new Error(
      body.message ||
      body.error ||
      'Request failed'
    );
  }

  return body.data as T;
}

// ==========================================
// GET TEACHER COURSES
// ==========================================

export const getTeacherCourses = () =>
  request<Course[]>('/teacher/courses');

// ==========================================
// CREATE COURSE
// ==========================================

export const createCourse = (
  input: CourseInput
) =>
  request<Course>('/courses', {
    method: 'POST',
    body: JSON.stringify(input),
  });
