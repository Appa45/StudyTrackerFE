"use client";

import { useState } from "react";
import { uploadVideo } from "@/app/api/videoService";

export default function UploadVideoPage() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a video");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setProgress(0);

      const response = await uploadVideo(
        file,
        setProgress
      );

      setVideoUrl(response.secure_url);

      console.log("Cloudinary response:", response);

    } catch (error) {
      console.error(error);
      setError("Video upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">
        Upload Course Video
      </h1>

      <div className="border-2 border-dashed rounded-xl p-8">
        <input
          type="file"
          accept="video/mp4,video/webm"
          onChange={(e) =>
            setFile(e.target.files?.[0] || null)
          }
        />
      </div>

      {file && (
        <p>Selected file: {file.name}</p>
      )}

      {loading && (
        <div>
          <div className="bg-gray-200 rounded-full">
            <div
              className="bg-blue-600 h-3 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p>{progress}% transferred</p>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={loading || !file}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Video"}
      </button>

      {error && (
        <p className="text-red-500">{error}</p>
      )}

      {videoUrl && (
        <div className="space-y-4">
          <p className="text-green-600">
            Video uploaded successfully!
          </p>

          <video
            src={videoUrl}
            controls
            className="w-full rounded-xl"
          />

          <input
            readOnly
            value={videoUrl}
            className="w-full border p-3 rounded"
          />
        </div>
      )}
    </div>
  );
}