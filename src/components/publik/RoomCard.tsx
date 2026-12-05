import Link from "next/link";
import { Bath, Ruler, Sparkles } from "lucide-react";
import { kos, type Room } from "@/lib/data";
import { rupiah } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

export default function RoomCard({ room }: { room: Room }) {
  const specs = [
    [Ruler, room.size],
    [Bath, room.facilities.includes("Kamar Mandi Dalam") ? "KM dalam" : "KM luar"],
    [Sparkles, `${room.facilities.length} fasilitas`],
  ] as const;

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:shadow-xl">
      <div className="relative">
        <PhotoPlaceholder label={`Foto kamar ${room.number}`} src={room.image} className="h-52" />
        <span className="absolute bottom-3 left-3 rounded-full bg-white p-1"><StatusBadge status={room.status} /></span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="text-lg font-bold text-brand-900">Kamar {room.number} · {room.type}</h3>
          <p className="text-sm text-slate-500">{kos.name}, {kos.city}</p>
        </div>
        <ul className="grid grid-cols-3 divide-x divide-slate-200 text-xs">
          {specs.map(([Icon, text]) => (
            <li key={text} className="space-y-1 px-2 first:pl-0"><Icon className="h-4 w-4 text-brand-600" /><span>{text}</span></li>
          ))}
        </ul>
        <div className="mt-auto border-t pt-3">
          <p className="text-xs text-slate-500">Mulai dari</p>
          <p className="text-xl font-bold text-brand-700">{rupiah(room.price)} <span className="text-sm font-normal text-slate-500">/bulan</span></p>
        </div>
        <Link href={`/kamar/${room.slug}`} className="btn-primary rounded-full py-3">Lihat Kamar</Link>
      </div>
    </article>
  );
}
