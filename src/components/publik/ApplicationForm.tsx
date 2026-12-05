"use client";

import Link from "next/link";
import { useActionState } from "react";
import Field from "@/components/ui/Field";
import { sendApplication, type FormState } from "@/app/(publik)/pengajuan-sewa/[room_id]/actions";

export default function ApplicationForm({ roomId, today, chatUrl }: { roomId: string; today: string; chatUrl: string }) {
  const [state, action, pending] = useActionState(sendApplication, {} as FormState);
  const value = (name: string) => state.values?.[name];
  const error = (name: string) =>
    state.errors?.[name] && <p role="alert" className="text-xs text-red-600">{state.errors[name]?.[0]}</p>;

  if (state.success)
    return (
      <div className="card space-y-3 p-6" role="status">
        <p className="text-lg font-bold text-brand-700">Pengajuan berhasil dikirim</p>
        <p className="text-sm text-slate-600">Pemilik kos akan meninjau dan menghubungi Anda lewat WhatsApp. Pengajuan ini belum merupakan penyewaan.</p>
        <div className="flex flex-wrap gap-2">
          <a href={chatUrl} target="_blank" rel="noreferrer" className="btn-primary">Chat Pemilik</a>
          <Link href="/kamar" className="btn-outline">Kembali ke daftar kamar</Link>
        </div>
      </div>
    );

  return (
    <form action={action} className="card space-y-4 p-6">
      <input type="hidden" name="roomId" value={roomId} />
      {/* Honeypot anti-spam: jangan dihapus */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />

      <Field label="Nama lengkap *"><input name="name" required maxLength={100} autoComplete="name" defaultValue={value("name")} className="input" /></Field>
      {error("name")}
      <Field label="Nomor WhatsApp *"><input name="phone" type="tel" required autoComplete="tel" defaultValue={value("phone")} className="input" placeholder="081234567890" /></Field>
      {error("phone")}
      <Field label="Email (opsional)"><input name="email" type="email" maxLength={150} autoComplete="email" defaultValue={value("email")} className="input" /></Field>
      {error("email")}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Field label="Tanggal mulai *"><input name="start" type="date" required min={today} defaultValue={value("start")} className="input" /></Field>
          {error("start")}
        </div>
        <div className="space-y-1">
          <Field label="Durasi (bulan) *"><input name="months" type="number" required min={1} max={60} defaultValue={value("months") ?? 1} className="input" /></Field>
          {error("months")}
        </div>
      </div>
      <Field label="Catatan (opsional)"><textarea name="note" rows={3} maxLength={1000} defaultValue={value("note")} className="input" /></Field>
      {error("note")}

      <p className="text-xs text-slate-500">
        Dengan mengirim, Anda menyetujui <Link href="/kebijakan-privasi" target="_blank" className="text-brand-600 underline">kebijakan privasi</Link>.
      </p>
      {state.message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.message}</p>}
      <button disabled={pending} className="btn-primary w-full disabled:opacity-60">{pending ? "Mengirim..." : "Kirim Pengajuan"}</button>
    </form>
  );
}
