import Image from "next/image";
import Link from "next/link";
import { kos } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="container-page grid gap-8 py-12 text-sm md:grid-cols-3">
        <div className="space-y-3">
          <Image src="/logo-kosan-putih.svg" alt={`Logo ${kos.name}`} width={148} height={44} unoptimized />
          <p>{kos.address}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Kontak</p>
          <p className="mt-2">WhatsApp: +{kos.whatsapp}</p>
          <p>{kos.email}</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-white">Navigasi</p>
          <Link href="/kamar">Daftar Kamar</Link>
          <Link href="/fasilitas">Fasilitas</Link>
          <Link href="/lokasi">Lokasi</Link>
          <Link href="/kebijakan-privasi">Peraturan & Kebijakan</Link>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">© 2026 {kos.name}. Hak cipta dilindungi.</p>
    </footer>
  );
}
