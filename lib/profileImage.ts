const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api")
  .replace(/\/$/, "") + "/users/profile/image";

export function validatePhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size || file.size > 5 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG or WebP image up to 5 MB.");
  }
}

async function request(path: string, options: RequestInit) {
  const response = await fetch(base + path, { ...options, credentials: "include" });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success || !result.data) {
    throw new Error(result?.error || result?.message || "Could not update your photo. Please try again.");
  }
  return result.data;
}

export async function savePhoto(file: File | null): Promise<string> {
  if (!file) {
    await request("", { method: "DELETE" });
    return "";
  }

  validatePhoto(file);
  const { uploadUrl, fields } = await request("/signature", { method: "POST" });
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, String(value));
  body.append("file", file);
  const upload = await fetch(uploadUrl, { method: "POST", body, credentials: "omit" });
  const asset = await upload.json().catch(() => null);
  if (!upload.ok || !asset?.public_id) throw new Error("Photo upload failed. Please try again.");

  const data = await request("", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicId: asset.public_id }),
  });
  if (!data.profileImage) throw new Error("Unable to confirm the saved photo.");
  return data.profileImage;
}
