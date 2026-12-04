"use client";

import { useState } from "react";
import Link from "next/link";
import Field from "@/components/ui/Field";

// Tahap 1: validasi sederhana di browser. Validasi server (Zod) menyusul.
export default function ApplicationForm() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone")).replace(/[\s-]/g, "");
    if (!name) return setError("Nama lengkap wajib diisi.");
    if (!/^(\+62|62|0)8\d{7,12}$/.test(phone)) return setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    setError("");
    setSent(true);
  }

  if (sent)
    return (
      <div className="card space-y-3 p-6" role="status">
        <p className="text-lg font-bold text-brand-700">Simulasi pengajuan berhasil</p>
        <p className="text-sm text-slate-600">Data belum disimpan karena database belum dihubungkan.</p>
        <Link href="/kamar" className="btn-outline">Kembali ke daftar kamar</Link>
      </div>
    );

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <Field label="Nama lengkap *"><input name="name" required className="input" /></Field>
      <Field label="Nomor WhatsApp *"><input name="phone" type="tel" required className="input" placeholder="081234567890" /></Field>
      <Field label="Email (opsional)"><input name="email" type="email" className="input" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tanggal mulai *"><input name="start" type="date" required className="input" /></Field>
        <Field label="Durasi (bulan) *"><input name="months" type="number" min={1} defaultValue={1} required className="input" /></Field>
      </div>
      <Field label="Catatan (opsional)"><textarea name="note" rows={3} className="input" /></Field>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary w-full">Kirim Pengajuan</button>
    </form>
  );
}
