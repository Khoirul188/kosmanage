"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="card mx-auto max-w-md space-y-3 p-6 text-center">
      <p className="text-lg font-bold">Data belum dapat dimuat</p>
      <p className="text-sm text-slate-600">Lihat pesan lengkapnya di terminal, lalu coba lagi.</p>
      <button onClick={reset} className="btn-primary">Coba lagi</button>
    </div>
  );
}
