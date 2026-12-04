"use client";

import Link from "next/link";
import { useState } from "react";
import { Home, Menu, X } from "lucide-react";
import { kos } from "@/lib/data";
import { waLink } from "@/lib/format";

const links = [
  ["/", "Beranda"],
  ["/kamar", "Kamar"],
  ["/fasilitas", "Fasilitas"],
  ["/lokasi", "Lokasi"],
  ["/#kontak", "Kontak"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand-700">
          <Home className="h-5 w-5" /> {kos.name}
        </Link>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
        <div className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-16 flex-col gap-4 border-b bg-white p-4 md:static md:flex md:flex-row md:items-center md:border-0 md:p-0`}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="text-sm font-medium hover:text-brand-600">
              {label}
            </Link>
          ))}
          <a href={waLink(kos.whatsapp)} target="_blank" rel="noreferrer" className="btn-primary">WhatsApp</a>
        </div>
      </nav>
    </header>
  );
}
