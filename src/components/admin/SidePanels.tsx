import Link from "next/link";
import { Inbox } from "lucide-react";
import { tanggal } from "@/lib/format";

type Activity = { id: string; date: string; text: string };

const actions = [
  ["/admin/pembayaran", "Catat Pembayaran"],
  ["/admin/pengajuan", "Tinjau Pengajuan"],
  ["/admin/pengeluaran", "Catat Pengeluaran"],
  ["/admin/laporan", "Lihat Laporan"],
];

export default function SidePanels({ activities }: { activities: Activity[] }) {
  return (
    <div className="space-y-5">
      <section className="card p-5 shadow-md">
        <h2 className="mb-4 font-bold">Aktivitas Terbaru</h2>
        <ul className="space-y-4">
          {activities.length === 0 && <li className="text-sm text-slate-500">Belum ada aktivitas.</li>}
          {activities.map(({ id, date, text }) => (
            <li key={id} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700"><Inbox className="h-4 w-4" /></span>
              <div>
                <p className="text-sm font-medium">{text}</p>
                <p className="text-xs text-slate-500">{tanggal(date)}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/admin/pengajuan" className="mt-4 block text-center text-sm font-medium text-brand-600">Lihat semua pengajuan</Link>
      </section>
      <section className="card p-5 shadow-md">
        <h2 className="mb-4 font-bold">Aksi Cepat</h2>
        <div className="space-y-2">
          {actions.map(([href, label]) => (
            <Link key={href} href={href} className="block rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium hover:border-brand-600 hover:bg-brand-50">{label}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
