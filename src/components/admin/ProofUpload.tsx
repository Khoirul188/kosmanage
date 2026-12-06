"use client";

import { useEffect, useState } from "react";

export const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 5 * 1024 * 1024; // 5 MB

// Pilih gambar, periksa, lalu preview. Diunggah saat formulir disimpan.
export default function ProofUpload({ label }: { label: string }) {
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError("");
    setUrl("");
    setInfo("");
    if (!file) return;
    if (!IMAGE_TYPES[file.type] || file.size > MAX) {
      e.target.value = "";
      return setError("File harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.");
    }
    setUrl(URL.createObjectURL(file));
    setInfo(`${file.name} · ${(file.size / 1024).toFixed(0)} KB`);
  }

  return (
    <div className="space-y-2 text-sm">
      <label className="block font-medium text-slate-700">{label}
        <input name="file" type="file" accept={Object.keys(IMAGE_TYPES).join(",")} onChange={pick}
          // Isian dikosongkan (reset) harus ikut menghapus preview
          ref={(input) => {
            const form = input?.form;
            const clear = () => { setUrl(""); setError(""); setInfo(""); };
            form?.addEventListener("reset", clear);
            return () => form?.removeEventListener("reset", clear);
          }}
          className="input mt-1" />
      </label>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {url && (
        <>
          <p className="break-all text-slate-500">{info}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Preview bukti" className="max-h-48 rounded-lg border" />
          {/* Membatalkan pilihan file sebelum disimpan */}
          <button type="button" className="btn-outline" onClick={(e) => {
            const input = e.currentTarget.closest("div")?.querySelector<HTMLInputElement>("input[type=file]");
            if (input) input.value = "";
            setUrl("");
            setInfo("");
          }}>Batalkan file</button>
        </>
      )}
    </div>
  );
}
