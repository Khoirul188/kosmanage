"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { waLink } from "@/lib/format";

const links = [
  ["/", "Beranda"],
  ["/kamar", "Kamar"],
  ["/fasilitas", "Fasilitas"],
  ["/#tentang", "Tentang"],
  ["/lokasi", "Lokasi"],
  ["/#kontak", "Kontak"],
];

export default function Navbar({ name, whatsapp, logo }: { name: string; whatsapp: string; logo: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 backdrop-blur">
      <nav className="container-page flex h-20 items-center justify-between">
        <Link href="/" onClick={() => setOpen(false)}>
          <Image src={logo || "/logo-kosan.svg"} alt={`Logo ${name}`} width={148} height={44} loading="eager" unoptimized className="h-11 w-auto object-contain" />
        </Link>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
        <div className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-20 flex-col gap-4 border-b bg-white p-4 lg:static lg:flex lg:flex-row lg:items-center lg:gap-7 lg:border-0 lg:p-0`}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="text-sm font-semibold text-brand-900 hover:text-brand-600">
              {label}
            </Link>
          ))}
          <a href={waLink(whatsapp)} target="_blank" rel="noreferrer" className="btn-primary rounded-full px-6">Hubungi Kami</a>
        </div>
      </nav>
    </header>
  );
}
