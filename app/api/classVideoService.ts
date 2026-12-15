const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
export type ClassInput = {title:string; description:string; category:string; difficulty:string; thumbnail:string; grade:string; subject:string};
type ClassData = {_id:string; modules:{_id:string; title:string; lessons:{publicId?:string}[]}[]};
type Signature = {timestamp:number; signature:string; publicId:string; apiKey:string; uploadUrl:string; overwrite:boolean};
async function request<T>(path:string, method='GET', body?:unknown):Promise<T> {
  const response = await fetch(`${API}${path}`, {method, credentials:'include', cache:'no-store', headers:{'Content-Type':'application/json'}, ...(body === undefined ? {} : {body:JSON.stringify(body)})});
  const result = await response.json();
  if (!response.ok || result.success === false) throw new Error(result.message || result.error || `Request failed (${response.status})`);
  return result.data as T;
}
export const createClass = (input:ClassInput) => request<ClassData>('/classes','POST',input);
export const getClass = (id:string) => request<ClassData>(`/classes/${id}`);
export const addModule = (id:string) => request<ClassData>(`/classes/${id}/modules`,'POST',{title:'Introduction'});
export const getSignature = (id:string) => request<Signature>(`/classes/${id}/videos/signature`,'POST');
export const saveVideo = (id:string,moduleId:string,input:{title:string;description:string;publicId:string}) => request<unknown>(`/classes/${id}/modules/${moduleId}/videos`,'POST',input);
export function uploadVideo(file:File,s:Signature,onProgress:(n:number)=>void):Promise<string> {
  return new Promise((resolve,reject)=>{
    const data = new FormData();
    data.append('file',file);
    data.append('api_key',s.apiKey);
    data.append('timestamp',String(s.timestamp));
    data.append('signature',s.signature);
    data.append('public_id',s.publicId);
    data.append('overwrite',String(s.overwrite));
    const xhr = new XMLHttpRequest();
    xhr.open('POST',s.uploadUrl);
    xhr.upload.onprogress = e => {if(e.lengthComputable) onProgress(Math.round(e.loaded/e.total*100));};
    xhr.onload = () => {try {const r=JSON.parse(xhr.responseText); if(xhr.status>=200 && xhr.status<300 && r.public_id) resolve(r.public_id); else reject(new Error(r.error?.message || 'Cloudinary upload failed.'));} catch {reject(new Error('Invalid Cloudinary response.'));}};
    xhr.onerror = () => reject(new Error('Video upload network error.'));
    xhr.onabort = () => reject(new Error('Video upload cancelled.'));
    xhr.send(data);
  });
}

export type Lesson = {
  _id: string;
  title: string;
  description?: string;
  videoUrl: string;
  publicId?: string;
  thumbnail?: string;
  duration?: number;
  videoType?: 'cloudinary' | 'youtube';
};

export type ClassModule = {
  _id: string;
  title: string;
  lessons: Lesson[];
};

export type TeacherClass = {
  _id: string;
  title: string;
  description: string;
  category: string;
  grade?: string;
  subject?: string;
  difficulty: string;
  thumbnail?: string;
  status: 'draft' | 'published';
  modules: ClassModule[];
  lessonCount?: number;
  totalDuration?: number;
  createdAt?: string;
  updatedAt?: string;
};

// Fetch all classes belonging to the logged-in teacher
export const getTeacherClasses = () =>
  request<TeacherClass[]>('/teacher/classes');

// Publish class
export const publishClass = (id: string) =>
  request<TeacherClass>(
    `/classes/${id}/publish`,
    'PATCH'
  );

// Delete class
export const deleteClass = (id: string) =>
  request<unknown>(
    `/classes/${id}`,
    'DELETE'
  );
