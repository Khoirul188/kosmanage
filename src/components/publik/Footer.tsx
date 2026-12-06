import Image from "next/image";
import Link from "next/link";
import type { Site } from "@/lib/public-data";

export default function Footer({ kos, logo }: { kos: Site["kos"]; logo: string }) {
  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="container-page grid gap-8 py-12 text-sm md:grid-cols-3">
        <div className="space-y-3">
          <Image src={logo || "/logo-kosan-putih.svg"} alt={`Logo ${kos.name}`} width={148} height={44} unoptimized
            className={`h-11 w-auto object-contain ${logo ? "rounded-md bg-white p-1" : ""}`} />
          <p>{kos.address}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Kontak</p>
          <p className="mt-2">WhatsApp: +{kos.whatsapp}</p>
          {kos.email && <p>{kos.email}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-white">Navigasi</p>
          <Link href="/kamar">Daftar Kamar</Link>
          <Link href="/fasilitas">Fasilitas</Link>
          <Link href="/lokasi">Lokasi</Link>
          <Link href="/tentang">Tentang & Peraturan</Link>
          <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} {kos.name}. Hak cipta dilindungi.</p>
    </footer>
  );
}
