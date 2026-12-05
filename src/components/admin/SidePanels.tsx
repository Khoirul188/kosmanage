import Link from "next/link";
import { Inbox, Receipt, Wallet } from "lucide-react";
import { applications, expenses, payments } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

// Aktivitas disusun dari data pengajuan, pembayaran, dan pengeluaran
const activities = [
  ...applications.map((a) => ({ id: `a${a.id}`, date: a.date, text: `Pengajuan baru dari ${a.name} (kamar ${a.room})`, Icon: Inbox, tone: "bg-brand-100 text-brand-700" })),
  ...payments.map((p) => ({ id: `p${p.id}`, date: p.date, text: `Pembayaran ${p.code} dicatat untuk ${p.tenant}`, Icon: Receipt, tone: "bg-green-100 text-green-600" })),
  ...expenses.map((e) => ({ id: `e${e.id}`, date: e.date, text: `Pengeluaran ${e.category} ${rupiah(e.amount)}`, Icon: Wallet, tone: "bg-orange-100 text-orange-600" })),
].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

const actions = [
  ["/admin/pembayaran", "Catat Pembayaran"],
  ["/admin/pengajuan", "Tinjau Pengajuan"],
  ["/admin/pengeluaran", "Catat Pengeluaran"],
  ["/admin/laporan", "Lihat Laporan"],
];

export default function SidePanels() {
  return (
    <div className="space-y-5">
      <section className="card p-5 shadow-md">
        <h2 className="mb-4 font-bold">Aktivitas Terbaru</h2>
        <ul className="space-y-4">
          {activities.map(({ id, date, text, Icon, tone }) => (
            <li key={id} className="flex gap-3">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tone}`}><Icon className="h-4 w-4" /></span>
              <div>
                <p className="text-sm font-medium">{text}</p>
                <p className="text-xs text-slate-500">{tanggal(date)}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/admin/laporan" className="mt-4 block text-center text-sm font-medium text-brand-600">Lihat laporan</Link>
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
