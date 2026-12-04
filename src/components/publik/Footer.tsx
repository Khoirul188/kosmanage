import Link from "next/link";
import { kos } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="mt-16 bg-brand-900 text-brand-100">
      <div className="container-page grid gap-6 py-10 text-sm md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">{kos.name}</p>
          <p className="mt-2">{kos.address}</p>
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
          <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>
        </div>
      </div>
    </footer>
  );
}
