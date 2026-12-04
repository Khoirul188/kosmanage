"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, BedDouble, Building2, FileText, Inbox, KeyRound, LayoutDashboard, LogOut, Menu, Receipt, Settings, Sparkles, Users } from "lucide-react";

const menu = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["kos", "Data Kos", Building2],
  ["kamar", "Kamar", BedDouble],
  ["fasilitas", "Fasilitas", Sparkles],
  ["pengajuan", "Pengajuan", Inbox],
  ["penghuni", "Penghuni", Users],
  ["penyewaan", "Penyewaan", KeyRound],
  ["pembayaran", "Pembayaran", Receipt],
  ["pengeluaran", "Pengeluaran", FileText],
  ["laporan", "Laporan", BarChart3],
  ["pengaturan", "Pengaturan", Settings],
] as const;

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = menu.find(([slug]) => path === `/admin/${slug}`)?.[1] ?? "";

  return (
    <div className="min-h-screen lg:flex">
      <aside className={`${open ? "block" : "hidden"} fixed inset-y-0 z-30 w-60 overflow-y-auto bg-brand-900 p-4 text-brand-100 lg:sticky lg:top-0 lg:block lg:h-screen`}>
        <p className="mb-6 text-xl font-bold text-white">KosManage</p>
        <nav className="space-y-1">
          {menu.map(([slug, label, Icon]) => (
            <Link key={slug} href={`/admin/${slug}`} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${path === `/admin/${slug}` ? "bg-brand-600 text-white" : "hover:bg-white/10"}`}>
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
      </aside>
      {open && <button aria-label="Tutup menu" className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b bg-white px-4">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu /></button>
            <p className="text-sm text-slate-500">Admin / <span className="font-semibold text-slate-900">{current}</span></p>
          </div>
          <Link href="/admin/login" className="btn-outline"><LogOut className="h-4 w-4" /> Keluar</Link>
        </header>
        <main className="space-y-6 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
