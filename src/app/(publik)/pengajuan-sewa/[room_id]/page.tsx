import { notFound } from "next/navigation";
import { rooms } from "@/lib/data";
import { rupiah } from "@/lib/format";
import ApplicationForm from "@/components/publik/ApplicationForm";

export default async function ApplicationPage({ params }: { params: Promise<{ room_id: string }> }) {
  const { room_id } = await params;
  const room = rooms.find((r) => r.id === room_id);
  if (!room || room.status !== "available") notFound();

  return (
    <div className="container-page max-w-2xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">Pengajuan Sewa</h1>
      <p className="text-slate-600">Kamar {room.number} · {room.type} · {rupiah(room.price)}/bulan</p>
      <ApplicationForm />
    </div>
  );
}
