"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import { savePhoto, validatePhoto } from "@/lib/profileImage";

export function Avatar({ src, initials }: { src?: string; initials: string }) {
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) return <>{initials}</>;
  // Signed delivery URLs and local preview blobs are already sized by the container.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className="size-full rounded-full object-cover" onError={() => setFailed(src)} />;
}

export default function ProfileImageUpload({ profile }: {
  profile: { name: string; profileImage?: string; avatar?: string };
}) {
  const { updateProfileImage } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(profile.profileImage ?? profile.avatar);
  const [selection, setSelection] = useState<{ file: File; url: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => () => {
    if (selection) URL.revokeObjectURL(selection.url);
  }, [selection]);

  function select(file: File) {
    setError("");
    setMessage("");
    try {
      validatePhoto(file);
      setSelection({ file, url: URL.createObjectURL(file) });
    } catch (err) {
      setSelection(undefined);
      setError(err instanceof Error ? err.message : "Invalid image.");
    }
  }

  async function apply(file: File | null) {
    if (busy || (!file && !window.confirm("Remove your profile photo?"))) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const url = await savePhoto(file);
      setSaved(url);
      updateProfileImage(url);
      setSelection(undefined);
      setMessage(file ? "Photo updated." : "Photo removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update photo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset disabled={busy} className="my-3 flex flex-wrap items-center gap-4 rounded-2xl border border-indigo-100 bg-white p-4">
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
        <Avatar src={selection?.url ?? saved} initials={profile.name.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join("").toUpperCase()} />
      </div>
      <div>
        <h3 className="text-sm font-semibold">Profile photo</h3>
        <p className="text-xs text-slate-500">JPG, PNG or WebP up to 5 MB</p>
        <input hidden ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) select(file);
        }} />
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
          <button type="button" className="rounded-lg bg-indigo-600 px-3 py-2 text-white disabled:opacity-60"
            onClick={() => selection ? apply(selection.file) : input.current?.click()}>
            {busy ? "Updating…" : selection ? "Save photo" : saved ? "Change photo" : "Choose photo"}
          </button>
          {selection ? (
            <button type="button" onClick={() => { setSelection(undefined); setError(""); }}>Cancel</button>
          ) : saved ? (
            <button type="button" className="text-red-600" onClick={() => apply(null)}>Remove photo</button>
          ) : null}
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
        <p role="status" className="text-sm text-emerald-700">{message}</p>
      </div>
    </fieldset>
  );
}
