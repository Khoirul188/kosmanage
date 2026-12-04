const map: Record<string, [string, string]> = {
  available: ["Tersedia", "bg-green-100 text-green-800"],
  occupied: ["Terisi", "bg-slate-200 text-slate-700"],
  maintenance: ["Perawatan", "bg-red-100 text-red-800"],
  pending: ["Menunggu", "bg-yellow-100 text-yellow-800"],
  approved: ["Disetujui", "bg-green-100 text-green-800"],
  rejected: ["Ditolak", "bg-red-100 text-red-800"],
  active: ["Aktif", "bg-green-100 text-green-800"],
  completed: ["Selesai", "bg-slate-200 text-slate-700"],
  cancelled: ["Dibatalkan", "bg-red-100 text-red-800"],
  pending_verification: ["Menunggu Verifikasi", "bg-yellow-100 text-yellow-800"],
  verified: ["Terverifikasi", "bg-green-100 text-green-800"],
};

export default function StatusBadge({ status }: { status: string }) {
  const [label, color] = map[status] ?? [status, "bg-slate-100 text-slate-700"];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>{label}</span>;
}
