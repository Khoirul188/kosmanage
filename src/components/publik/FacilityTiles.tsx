import { requireSite } from "@/lib/public-data";
import FacilityIcon from "@/components/ui/FacilityIcon";

// Versi ringkas fasilitas untuk landing page
export default async function FacilityTiles() {
  const { facilities } = await requireSite();
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {facilities.map((f) => {
        return (
          <li key={f.name} className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center transition hover:border-brand-600 hover:shadow-lg">
            <FacilityIcon name={f.icon} className="h-9 w-9 text-brand-700" />
            <span className="text-sm font-semibold">{f.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
