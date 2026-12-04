import type { Metadata } from "next";
import MapEmbed from "@/components/publik/MapEmbed";
import { kos } from "@/lib/data";

export const metadata: Metadata = { title: "Lokasi" };

export default function LocationPage() {
  return (
    <div className="container-page space-y-4 py-10">
      <h1 className="text-3xl font-bold">Lokasi</h1>
      <p className="text-slate-600">{kos.address}</p>
      <MapEmbed />
    </div>
  );
}
