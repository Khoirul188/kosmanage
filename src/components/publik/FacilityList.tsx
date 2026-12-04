import { Bath, Bike, Cctv, Snowflake, Utensils, Wifi } from "lucide-react";
import { facilities } from "@/lib/data";

const icons = { wifi: Wifi, bike: Bike, utensils: Utensils, cctv: Cctv, snowflake: Snowflake, bath: Bath };

export default function FacilityList() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {facilities.map((f) => {
        const Icon = icons[f.icon as keyof typeof icons];
        return (
          <div key={f.name} className="card flex gap-3 p-4">
            <Icon className="h-6 w-6 shrink-0 text-brand-600" />
            <div>
              <p className="font-semibold">{f.name}</p>
              <p className="text-sm text-slate-500">{f.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
