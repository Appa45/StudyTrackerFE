const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export type Course = { _id: string; title: string; description: string; category: string; difficulty: string; thumbnail?: string; status: 'draft' | 'published'; lessonCount?: number };
export type CourseInput = Pick<Course, 'title'|'description'|'category'|'difficulty'|'thumbnail'>;
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API.replace(/\/$/, '')}${path}`, { ...options, credentials: 'include', cache: 'no-store', headers: { 'Content-Type': 'application/json', ...options.headers } });
  const body = await res.json();
  if (!res.ok || body.success === false) throw new Error(body.message || body.error || 'Request failed');
  return body.data as T;
}
export const getTeacherCourses = () => request<Course[]>('/teacher/courses');
export const createCourse = (input: CourseInput) => request<Course>('/courses', { method: 'POST', body: JSON.stringify(input) });
