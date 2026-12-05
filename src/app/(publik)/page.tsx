import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { requireSite } from "@/lib/public-data";
import { waLink } from "@/lib/format";
import RoomCard from "@/components/publik/RoomCard";
import SearchBar from "@/components/publik/SearchBar";
import FacilityTiles from "@/components/publik/FacilityTiles";
import MapEmbed from "@/components/publik/MapEmbed";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

const title = "text-3xl font-extrabold text-brand-900 md:text-4xl";

export default async function HomePage() {
  const { content, facilities, kos, photos, rooms } = await requireSite();
  const available = rooms.filter((r) => r.status === "available");
  const stats = [
    [rooms.length, "Total kamar"],
    [available.length, "Kamar tersedia"],
    [facilities.length, "Fasilitas"],
  ];
  const chat = waLink(kos.whatsapp, "Halo, saya ingin cek ketersediaan kamar.");

  return (
    <>
      {/* Hero */}
      <section className="bg-stripes">
        <div className="container-page pt-6">
          <div className="grid overflow-hidden rounded-t-3xl bg-brand-50 md:grid-cols-2">
            <div className="flex flex-col justify-center gap-6 p-8 pb-16 md:p-14 md:pb-20">
              <h1 className="text-4xl font-extrabold leading-tight text-brand-900 md:text-6xl">{content.heroTitle}</h1>
              <p className="text-slate-600">{kos.description}</p>
              <a href={chat} target="_blank" rel="noreferrer" className="btn-accent self-start">
                Cek Ketersediaan <MessageCircle className="h-4 w-4" />
              </a>
              <dl className="flex gap-8">
                {stats.map(([value, label]) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="text-2xl font-extrabold text-brand-700">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <PhotoPlaceholder label="Foto utama kos" src={photos.hero} className="min-h-72" />
          </div>
        </div>
      </section>

      <SearchBar />

      {/* Kamar */}
      <section className="container-page space-y-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className={title}>Kamar Tersedia</h2>
            <p className="mt-2 text-slate-600">Pilih kamar yang sesuai kebutuhan dan anggaranmu.</p>
          </div>
          <Link href="/kamar" className="flex items-center gap-1 text-sm font-bold text-brand-700">Lihat semua <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {available.slice(0, 3).map((r) => <RoomCard key={r.id} room={r} place={`${kos.name}, ${kos.city}`} />)}
          {available.length === 0 && <p className="text-slate-500">Saat ini belum ada kamar tersedia.</p>}
        </div>
      </section>

      {/* Fasilitas */}
      <section className="bg-stripes bg-slate-50 py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.7fr]">
          <div className="space-y-4">
            <h2 className={title}>Fasilitas Kami</h2>
            <p className="text-slate-600">Fasilitas umum dan fasilitas kamar untuk menunjang kenyamananmu.</p>
            <Link href="/fasilitas" className="btn-primary rounded-full px-6">Lihat Fasilitas</Link>
          </div>
          <FacilityTiles />
        </div>
      </section>

      {/* Tentang */}
      <section id="tentang" className="container-page scroll-mt-24 py-16">
        <div className="grid overflow-hidden rounded-3xl bg-brand-50 md:grid-cols-2">
          <PhotoPlaceholder label="Foto suasana kos" src={photos.about} className="min-h-72" />
          <div className="space-y-4 p-8 md:p-12">
            <h2 className={title}>Tentang {kos.name}</h2>
            <p className="text-slate-600">{content.aboutText1}</p>
            <p className="text-slate-600">{content.aboutText2}</p>
            <Link href="/kamar" className="btn-primary rounded-full px-6">Ajukan Sewa <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* Galeri */}
      {photos.gallery.length > 0 && (
      <section className="container-page space-y-6 pb-16">
        <h2 className={title}>Galeri</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {photos.gallery.map((g) => <PhotoPlaceholder key={g.src} label={g.label} src={g.src} className="h-44 rounded-2xl" />)}
        </div>
      </section>
      )}

      {/* Lokasi */}
      <section className="bg-slate-50 py-16">
        <div className="container-page space-y-6">
          <div>
            <h2 className={title}>Lokasi</h2>
            <p className="mt-2 flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4 shrink-0 text-brand-600" />{kos.address}</p>
          </div>
          <MapEmbed />
        </div>
      </section>

      {/* Ajakan menghubungi */}
      <section id="kontak" className="bg-stripes scroll-mt-24 py-16">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-100 bg-white p-8 shadow-xl md:flex-row md:items-center md:p-12">
            <div className="max-w-md space-y-3">
              <h2 className={title}>{content.ctaTitle}</h2>
              <p className="text-slate-600">{content.ctaText}</p>
            </div>
            <a href={chat} target="_blank" rel="noreferrer" className="btn-accent">Chat via WhatsApp <ArrowUpRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>
    </>
  );
}
