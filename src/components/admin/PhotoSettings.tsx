"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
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
  const [gallery, setGallery] = useState(() => photos.gallery.map((g, id) => ({ ...g, id })));
  const nextId = useRef(photos.gallery.length);

  const add = () => setGallery([...gallery, { id: nextId.current++, label: "", src: "" }]);
  const rename = (id: number, label: string) => setGallery(gallery.map((g) => (g.id === id ? { ...g, label } : g)));
  const remove = (id: number) => {
    if (window.confirm("Hapus foto galeri ini?")) setGallery(gallery.filter((g) => g.id !== id));
  };

  return (
    <section className="card max-w-4xl space-y-5 p-5">
      <h2 className="text-lg font-bold">Foto Landing Page</h2>
      <p className="rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800">
        Saat ini hanya preview. Perubahan tersimpan dan tampil di website setelah Supabase terhubung.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <PhotoSlot label="Foto utama (hero)" current={photos.hero} />
        <PhotoSlot label="Foto bagian Tentang" current={photos.about} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t pt-4">
        <h3 className="font-bold">Galeri ({gallery.length} foto)</h3>
        <button type="button" onClick={add} className="btn-outline"><Plus className="h-4 w-4" /> Tambah Foto</button>
      </div>
      {gallery.length === 0 && <p className="text-sm text-slate-500">Galeri kosong.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gallery.map((g, i) => (
          <div key={g.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
            <PhotoSlot label={`Galeri ${i + 1}`} current={g.src} />
            <input className="input" placeholder="Label foto" aria-label={`Label galeri ${i + 1}`}
              value={g.label} onChange={(e) => rename(g.id, e.target.value)} />
            <button type="button" onClick={() => remove(g.id)} className="btn-outline w-full text-red-600">
              <Trash2 className="h-4 w-4" /> Hapus
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
