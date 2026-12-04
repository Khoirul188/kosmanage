import Link from "next/link";
import type { Room } from "@/lib/data";
import { rupiah } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

export default function RoomCard({ room }: { room: Room }) {
  return (
    <article className="card overflow-hidden">
      <PhotoPlaceholder label={`Foto kamar ${room.number}`} />
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Kamar {room.number}</h3>
          <StatusBadge status={room.status} />
        </div>
        <p className="text-sm text-slate-500">{room.type} · {room.size}</p>
        <p className="text-lg font-bold text-brand-700">
          {rupiah(room.price)} <span className="text-sm font-normal text-slate-500">/bulan</span>
        </p>
        <Link href={`/kamar/${room.slug}`} className="btn-outline w-full">Lihat Detail</Link>
      </div>
    </article>
  );
}
