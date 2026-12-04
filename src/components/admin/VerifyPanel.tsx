"use client";

import { useState } from "react";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

// Verifikasi manual. Penolakan wajib disertai alasan (FR-12).
export default function VerifyPanel() {
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  function decide(ok: boolean) {
    if (!ok && !note.trim()) return setMessage("Alasan wajib diisi jika pembayaran ditolak.");
    setMessage(`Simulasi: pembayaran ${ok ? "diverifikasi" : "ditolak"}.`);
  }

  return (
    <div className="space-y-3">
      <PhotoPlaceholder label="Bukti transaksi (privat)" className="h-48 rounded-lg" />
      <textarea className="input" rows={3} placeholder="Catatan admin" aria-label="Catatan admin"
        value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex gap-2">
        <button type="button" className="btn-primary flex-1" onClick={() => decide(true)}>Verifikasi</button>
        <button type="button" className="btn-danger flex-1" onClick={() => decide(false)}>Tolak</button>
      </div>
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  );
}
