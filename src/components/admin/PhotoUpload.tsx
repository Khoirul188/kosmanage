"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { addPhoto, type PhotoTarget } from "@/lib/admin/property-actions";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 5 * 1024 * 1024; // 5 MB

// Mengunggah langsung dari browser ke Supabase Storage (hanya admin, dijaga policy)
export default function PhotoUpload({ target, label = "Unggah foto", withLabel = false }: {
  target: PhotoTarget; label?: string; withLabel?: boolean;
}) {
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const ext = TYPES[file.type];
    if (!ext || file.size > MAX) {
      input.value = "";
      return setMessage({ ok: false, text: "Gunakan JPG, PNG, atau WebP maksimal 5 MB." });
    }

    setBusy(true);
    setMessage(undefined);
    try {
      const folder = target.kind === "room" ? "rooms" : target.kind;
      const path = `${folder}/${crypto.randomUUID()}.${ext}`;
      const bucket = createClient().storage.from("public-property-images");
      const upload = await bucket.upload(path, file, { contentType: file.type });
      if (upload.error) throw upload.error;

      const result = await addPhoto(target.kind === "gallery" ? { ...target, label: caption } : target, path);
      if (!result.ok) await bucket.remove([path]);
      else setCaption("");
      setMessage({ ok: !!result.ok, text: result.message ?? "" });
    } catch {
      setMessage({ ok: false, text: "Unggah gagal. Periksa koneksi lalu coba lagi." });
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  return (
    <div className="space-y-2 text-left">
      {withLabel && (
        <input className="input" placeholder="Label foto (isi sebelum memilih file)" aria-label="Label foto"
          maxLength={60} value={caption} onChange={(e) => setCaption(e.target.value)} />
      )}
      <label className="block space-y-1 text-sm font-medium text-slate-700">
        <span>{label}</span>
        <input type="file" accept={Object.keys(TYPES).join(",")} onChange={pick} disabled={busy} className="input" />
      </label>
      {busy && <p className="text-xs text-slate-500">Mengunggah...</p>}
      {message && <p role="status" className={`text-xs whitespace-normal ${message.ok ? "text-brand-700" : "text-red-700"}`}>{message.text}</p>}
    </div>
  );
}
