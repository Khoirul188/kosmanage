import { Bath, Bike, Cctv, Snowflake, Utensils, Wifi } from "lucide-react";
import { facilities } from "@/lib/data";

const icons = { wifi: Wifi, bike: Bike, utensils: Utensils, cctv: Cctv, snowflake: Snowflake, bath: Bath };

// Versi ringkas fasilitas untuk landing page
export default function FacilityTiles() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {facilities.map((f) => {
        const Icon = icons[f.icon as keyof typeof icons];
        return (
          <li key={f.name} className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center transition hover:border-brand-600 hover:shadow-lg">
            <Icon className="h-9 w-9 text-brand-700" strokeWidth={1.5} />
            <span className="text-sm font-semibold">{f.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
