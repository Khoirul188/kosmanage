"use client";

// Pesan umum: detail kesalahan tidak ditampilkan ke pengunjung
export default function PublicError({ reset }: { reset: () => void }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-2xl font-bold">Data belum dapat dimuat</h1>
      <p className="text-slate-600">Silakan coba beberapa saat lagi.</p>
      <button onClick={reset} className="btn-primary">Coba lagi</button>
    </div>
  );
}
