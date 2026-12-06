import { CalendarDays, Ruler, User } from "lucide-react";
import type { Room } from "@/lib/types";
import { rupiah } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";

export default function PropertyCard({ room, tenant, dueDay }: { room: Room; tenant?: string; dueDay?: number }) {
  return (
    <article className="card overflow-hidden shadow-md">
      <div className="relative">
        <PhotoPlaceholder label={`Foto kamar ${room.number}`} src={room.image} className="h-40" />
        <span className="absolute right-3 top-3"><StatusBadge status={room.status} /></span>
      </div>
      <div className="space-y-2 p-4 text-sm text-slate-600">
        <h3 className="text-base font-semibold text-slate-900">Kamar {room.number} · {room.type}</h3>
        <p className="flex items-center gap-2"><Ruler className="h-4 w-4" /> {room.size}</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2"><User className="h-4 w-4" /> {tenant ?? "Belum ada penghuni"}</p>
          <p className="text-base font-bold text-brand-600">{rupiah(room.price)}/bln</p>
        </div>
        {dueDay && <p className="flex items-center gap-2 text-slate-500"><CalendarDays className="h-4 w-4" /> Jatuh tempo tiap tanggal {dueDay}</p>}
      </div>
    </article>
  );
}
