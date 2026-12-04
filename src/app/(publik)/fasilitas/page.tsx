import type { Metadata } from "next";
import FacilityList from "@/components/publik/FacilityList";

export const metadata: Metadata = { title: "Fasilitas" };

export default function FacilitiesPage() {
  return (
    <div className="container-page space-y-6 py-10">
      <h1 className="text-3xl font-bold">Fasilitas Kos</h1>
      <FacilityList />
    </div>
  );
}
