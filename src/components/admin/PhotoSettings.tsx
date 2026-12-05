"use client";

import { useEffect, useState } from "react";
import { photos } from "@/lib/data";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX = 5 * 1024 * 1024; // 5 MB

// Satu slot foto: tampilkan foto sekarang, atau preview file yang baru dipilih
function PhotoSlot({ label, current }: { label: string; current: string }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError("");
    setPreview("");
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX) {
      e.target.value = "";
      return setError("Gunakan JPG, PNG, atau WebP maksimal 5 MB.");
    }
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt={`Preview ${label}`} className="h-36 w-full rounded-lg object-cover" />
      ) : (
        <PhotoPlaceholder label="Belum ada foto" src={current} className="h-36 rounded-lg" />
      )}
      <input type="file" accept={TYPES.join(",")} onChange={pick} aria-label={`Pilih ${label}`} className="input" />
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function PhotoSettings() {
  return (
    <section className="card max-w-4xl space-y-4 p-5">
      <div>
        <h2 className="text-lg font-bold">Foto Landing Page</h2>
        <p className="rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800">
          Saat ini hanya preview. Foto tersimpan dan tampil di website setelah penyimpanan Supabase terhubung.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <PhotoSlot label="Foto utama (hero)" current={photos.hero} />
        <PhotoSlot label="Foto bagian Tentang" current={photos.about} />
        {photos.gallery.map((g) => <PhotoSlot key={g.label} label={`Galeri: ${g.label}`} current={g.src} />)}
      </div>
    </section>
  );
}
