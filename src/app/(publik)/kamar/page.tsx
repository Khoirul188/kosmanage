import type { Metadata } from "next";
import RoomExplorer from "@/components/publik/RoomExplorer";
import { requireSite } from "@/lib/public-data";

export const metadata: Metadata = { title: "Daftar Kamar" };

type Params = { q?: string; max?: string; status?: string };

export default async function RoomsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { q = "", max, status = "all" } = await searchParams;
  const { rooms, kos } = await requireSite();
  const initial = { q, max: Number(max) || 0, status };

  return (
    <div className="container-page space-y-6 py-12">
      <h1 className="max-w-md text-4xl font-extrabold leading-tight text-brand-900">Pilih Kamar yang Cocok Untukmu</h1>
      {/* key membuat filter diperbarui saat parameter URL berubah */}
      <RoomExplorer key={JSON.stringify(initial)} initial={initial} rooms={rooms} place={`${kos.name}, ${kos.city}`} />
    </div>
  );
}
