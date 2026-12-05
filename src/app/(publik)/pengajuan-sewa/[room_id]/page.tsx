import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ApplicationForm from "@/components/publik/ApplicationForm";
import { todayJakarta } from "@/lib/application-schema";
import { rupiah, waLink } from "@/lib/format";
import { requireSite } from "@/lib/public-data";

export const metadata: Metadata = { title: "Pengajuan Sewa" };

export default async function ApplicationPage({ params }: { params: Promise<{ room_id: string }> }) {
  const { room_id } = await params;
  const { rooms, kos } = await requireSite();
  const room = rooms.find((r) => r.id === room_id);
  if (!room) notFound();
  // Status tidak dicek di sini agar pesan berhasil tidak hilang saat halaman disegarkan
  const open = room.status === "available";

  return (
    <div className="container-page max-w-2xl space-y-4 py-10">
      <h1 className="text-3xl font-bold text-brand-900">Pengajuan Sewa</h1>
      <p className="text-slate-600">Kamar {room.number} · {room.type} · {rupiah(room.price)}/bulan</p>
      {open ? (
        <ApplicationForm roomId={room.id} today={todayJakarta()}
          chatUrl={waLink(kos.whatsapp, `Halo, saya baru mengajukan sewa kamar ${room.number}.`)} />
      ) : (
        <p className="card p-6">Kamar ini sedang tidak dapat diajukan.</p>
      )}
    </div>
  );
}
