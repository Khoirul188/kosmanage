"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/admin/auth-actions";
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

export default function AdminShell({ children, name, logo }: { children: React.ReactNode; name: string; logo: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = menu.find(([slug]) => path === `/admin/${slug}`)?.[1] ?? "";

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className={`${open ? "block" : "hidden"} fixed inset-y-0 z-30 w-60 shrink-0 overflow-y-auto border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block lg:h-screen`}>
        <div className="border-b p-5">
          <Image src={logo || "/logo-kosan.svg"} alt="Logo kos" width={140} height={42} loading="eager" unoptimized className="h-11 w-auto object-contain" />
          <p className="mt-1 text-xs text-slate-500">Dashboard Pengelola</p>
        </div>
        <nav className="py-4">
          {menu.map(([slug, label, Icon]) => {
            const active = path === `/admin/${slug}`;
            return (
              <Link key={slug} href={`/admin/${slug}`} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 border-r-2 px-5 py-2.5 text-sm font-medium ${active ? "border-brand-600 bg-brand-50 text-brand-700" : "border-transparent text-slate-600 hover:bg-slate-50"}`}>
                <Icon className="h-4 w-4" /> {label}
              </Link>
            );
          })}
        </nav>
      </aside>
      {open && <button aria-label="Tutup menu" className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b bg-white px-4">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu /></button>
            <p className="text-sm text-slate-500">Admin / <span className="font-semibold text-slate-900">{current}</span></p>
          </div>
          <form action={logout} className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline">{name}</span>
            <button className="btn-outline"><LogOut className="h-4 w-4" /> Keluar</button>
          </form>
        </header>
        <main className="space-y-6 p-4 md:p-6">
          {["/admin/pembayaran", "/admin/pengeluaran", "/admin/laporan"].includes(path) && (
            <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">Halaman ini masih memakai data contoh. Fungsinya diaktifkan pada tahap berikutnya.</p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
