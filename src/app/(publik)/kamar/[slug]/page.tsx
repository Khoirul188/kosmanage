import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { requireSite } from "@/lib/public-data";
import { rupiah } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

export default async function RoomDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { rooms } = await requireSite();
  const room = rooms.find((r) => r.slug === slug);
  if (!room) notFound();

  return (
    <div className="container-page grid gap-8 py-10 md:grid-cols-2">
      <div className="space-y-3">
        <PhotoPlaceholder label={`Foto utama kamar ${room.number}`} src={room.image} className="h-80 rounded-xl" />
        <div className="grid grid-cols-3 gap-3">
          {room.images?.slice(1).map((src, i) => <PhotoPlaceholder key={src} label={`Foto ${i + 2} kamar ${room.number}`} src={src} className="h-24 rounded-lg" />)}
        </div>
      </div>
      <div className="space-y-4">
        <StatusBadge status={room.status} />
        <h1 className="text-3xl font-bold">Kamar {room.number} · {room.type}</h1>
        <p className="text-2xl font-bold text-brand-700">{rupiah(room.price)} <span className="text-base font-normal text-slate-500">/bulan</span></p>
        <p className="text-slate-600">Ukuran: {room.size}</p>
        <p>{room.description}</p>
        <ul className="space-y-1">
          {room.facilities.map((f) => (
            <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-brand-600" />{f}</li>
          ))}
        </ul>
        {room.status === "available" ? (
          <Link href={`/pengajuan-sewa/${room.id}`} className="btn-primary">Ajukan Sewa</Link>
        ) : (
          <p className="text-sm text-slate-500">Kamar ini belum dapat diajukan.</p>
        )}
      </div>
    </div>
  );
}
