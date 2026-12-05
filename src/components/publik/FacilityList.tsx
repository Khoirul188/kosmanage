import { requireSite } from "@/lib/public-data";
import FacilityIcon from "@/components/ui/FacilityIcon";

export default async function FacilityList() {
  const { facilities } = await requireSite();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {facilities.map((f) => {
        return (
          <div key={f.name} className="card flex gap-3 p-4">
            <FacilityIcon name={f.icon} className="h-6 w-6 shrink-0 text-brand-600" />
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
