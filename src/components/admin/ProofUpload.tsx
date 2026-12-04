"use client";

import { useEffect, useState } from "react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX = 5 * 1024 * 1024; // 5 MB

// Pilih gambar, validasi, lalu preview (PRD 13.3). Validasi server menyusul.
export default function ProofUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setError("");
    setFile(null);
    setUrl("");
    if (!f) return;
    if (!TYPES.includes(f.type) || f.size > MAX) {
      e.target.value = "";
      return setError("File harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.");
    }
    setFile(f);
    setUrl(URL.createObjectURL(f));
  }

  return (
    <div className="space-y-2 text-sm">
      <label className="block font-medium">Gambar bukti transaksi *
        <input type="file" accept={TYPES.join(",")} required onChange={pick} className="input mt-1" />
      </label>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {file && (
        <>
          <p className="break-all text-slate-500">{file.name} · {(file.size / 1024).toFixed(0)} KB</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Preview bukti transaksi" className="max-h-48 rounded-lg border" />
        </>
      )}
    </div>
  );
}
