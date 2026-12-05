// Bukti privat. loading="lazy" membuat gambar baru diambil saat dialog dibuka.
export default function ProofImage({ href, exists }: { href: string; exists: boolean }) {
  if (!exists) return <p className="rounded-lg bg-slate-100 p-4 text-center text-sm text-slate-600">Tidak ada gambar bukti.</p>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={href} alt="Gambar bukti" loading="lazy" className="mx-auto max-h-72 rounded-lg border" />
      <span className="mt-1 block text-center text-xs text-brand-600 underline">Buka ukuran penuh</span>
    </a>
  );
}
