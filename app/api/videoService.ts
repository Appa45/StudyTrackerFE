import axios from "axios";

export interface CloudinaryVideoResponse {
  secure_url: string;
  public_id: string;
  duration: number;
  format: string;
  bytes: number;
}

export const uploadVideo = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<CloudinaryVideoResponse> => {
  const formData = new FormData();

  formData.append("file", file);

  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
  );

  const cloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  const response = await axios.post(
    `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
    formData,
    {
      onUploadProgress: (event) => {
        if (event.total) {
          onProgress?.(
            Math.round(
              (event.loaded / event.total) * 100
            )
          );
        }
      },
    }
  );

  return response.data;
};