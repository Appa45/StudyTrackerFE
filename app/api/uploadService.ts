import axios from 'axios';

type ResourceType = 'image' | 'video';

interface UploadResponse {
  secure_url: string;
  public_id: string;
  resource_type: string;
  duration?: number;
  bytes: number;
  format: string;
}

export async function uploadMedia(
  file: File,
  resourceType: ResourceType,
  onProgress?: (progress: number) => void
): Promise<UploadResponse> {

  // Get signed credentials from backend

  const { data } = await axios.get(
    `${process.env.NEXT_PUBLIC_API_URL}/api/uploads/signature`,
    {
      params: { resourceType },
      withCredentials: true,
    }
  );

  const {
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder,
  } = data.data;

  // Prepare upload data

  const formData = new FormData();

  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);

  // Upload directly to Cloudinary

  const response = await axios.post<UploadResponse>(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    formData,
    {
      onUploadProgress: (event) => {
        if (event.total) {
          const progress = Math.round(
            (event.loaded * 100) / event.total
          );

          onProgress?.(progress);
        }
      },
    }
  );

  return response.data;
}