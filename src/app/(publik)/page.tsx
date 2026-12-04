import Link from "next/link";
import { facilities, kos, rooms } from "@/lib/data";
import { waLink } from "@/lib/format";
import RoomCard from "@/components/publik/RoomCard";
import FacilityList from "@/components/publik/FacilityList";
import MapEmbed from "@/components/publik/MapEmbed";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

export default function HomePage() {
  const available = rooms.filter((r) => r.status === "available");
  const stats = [
    [rooms.length, "Total Kamar"],
    [available.length, "Kamar Tersedia"],
    [facilities.length, "Fasilitas"],
  ];

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-900 text-white">
        <div className="container-page grid items-center gap-8 py-14 md:grid-cols-2">
          <div className="space-y-5">
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">Temukan kamar kos nyaman di {kos.city}</h1>
            <p className="text-brand-100">{kos.description}</p>
            <Link href="/kamar" className="btn bg-white text-brand-900 hover:bg-brand-100">Lihat Kamar</Link>
          </div>
          <PhotoPlaceholder label="Foto utama kos" className="h-72 rounded-2xl" />
        </div>
      </section>

      {/* Ringkasan */}
      <section className="container-page -mt-6 grid grid-cols-3 gap-3">
        {stats.map(([value, label]) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-2xl font-bold text-brand-700">{value}</p>
            <p className="text-xs text-slate-500 sm:text-sm">{label}</p>
          </div>
        ))}
      </section>

      <section className="container-page space-y-4 pt-14">
        <h2 className="text-2xl font-bold">Kamar Tersedia</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {available.map((r) => <RoomCard key={r.id} room={r} />)}
        </div>
      </section>

      <section className="container-page space-y-4 pt-14">
        <h2 className="text-2xl font-bold">Fasilitas</h2>
        <FacilityList />
      </section>

      <section className="container-page space-y-4 pt-14">
        <h2 className="text-2xl font-bold">Galeri</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {["Tampak depan", "Kamar", "Dapur", "Parkiran"].map((g) => (
            <PhotoPlaceholder key={g} label={g} className="h-32 rounded-xl" />
          ))}
        </div>
      </section>

      <section className="container-page space-y-4 pt-14">
        <h2 className="text-2xl font-bold">Lokasi</h2>
        <p className="text-slate-600">{kos.address}</p>
        <MapEmbed />
      </section>

      <section id="kontak" className="container-page pt-14">
        <div className="card flex flex-col items-center gap-3 bg-brand-50 p-8 text-center">
          <h2 className="text-2xl font-bold">Ada pertanyaan?</h2>
          <p className="text-slate-600">Hubungi pemilik kos langsung melalui WhatsApp.</p>
          <a className="btn-primary" target="_blank" rel="noreferrer"
            href={waLink(kos.whatsapp, "Halo, saya ingin bertanya tentang kamar kos.")}>Chat WhatsApp</a>
        </div>
      </section>
    </>
  );
}
