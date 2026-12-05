import Link from "next/link";
import { Search } from "lucide-react";
import { requireSite } from "@/lib/public-data";

const popular = [
  ["/kamar?max=700000", "Di bawah Rp700.000"],
  ["/kamar?q=Kamar+Mandi+Dalam", "Kamar mandi dalam"],
  ["/kamar?q=AC", "Ber-AC"],
  ["/kamar?status=available", "Siap huni"],
];

// Form GET biasa: pilihan dikirim sebagai parameter URL ke halaman /kamar
export default async function SearchBar() {
  const { rooms } = await requireSite();
  const types = [...new Set(rooms.map((r) => r.type))];
  return (
    <div className="container-page relative -mt-10 space-y-4">
      <form action="/kamar" className="grid gap-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-xl md:grid-cols-[1fr_1fr_auto] md:rounded-full">
        <label className="rounded-full border border-slate-200 px-5 py-2">
          <span className="block text-xs text-slate-500">Tipe kamar</span>
          <select name="q" className="w-full bg-transparent text-sm font-semibold outline-none">
            <option value="">Semua tipe</option>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="rounded-full border border-slate-200 px-5 py-2">
          <span className="block text-xs text-slate-500">Harga per bulan</span>
          <select name="max" className="w-full bg-transparent text-sm font-semibold outline-none">
            <option value="">Semua harga</option>
            <option value="700000">Maks. Rp700.000</option>
            <option value="1000000">Maks. Rp1.000.000</option>
            <option value="1500000">Maks. Rp1.500.000</option>
          </select>
        </label>
        <button className="btn-primary rounded-full px-8 py-3"><Search className="h-4 w-4" /> Cari Kamar</button>
      </form>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Pencarian populer:</span>
        {popular.map(([href, label]) => (
          <Link key={href} href={href} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-slate-600 hover:border-brand-600 hover:text-brand-700">{label}</Link>
        ))}
      </div>
    </div>
  );
}
