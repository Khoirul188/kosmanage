import type { Metadata } from "next";
import RoomExplorer from "@/components/publik/RoomExplorer";

export const metadata: Metadata = { title: "Daftar Kamar" };

export default function RoomsPage() {
  return (
    <div className="container-page space-y-6 py-10">
      <h1 className="text-3xl font-bold">Daftar Kamar</h1>
      <RoomExplorer />
    </div>
  );
}
