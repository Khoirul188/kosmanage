// Halaman bantu Tahap 2. Hanya aktif saat npm run dev.
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseReady } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

function Result({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <li className={`card p-4 ${ok ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
      <p className="font-semibold">{ok ? "✅" : "❌"} {title}</p>
      <p className="break-words text-sm text-slate-600">{detail}</p>
    </li>
  );
}

async function runChecks() {
  const supabase = await createClient();
  const kos = await supabase.from("kos").select("name");
  const rooms = await supabase.from("rooms").select("room_number").order("room_number");
  const tenants = await supabase.from("tenants").select("id").limit(1);

  return [
    {
      title: "Membaca data kos",
      ok: !kos.error && (kos.data?.length ?? 0) > 0,
      detail: kos.error?.message ?? (kos.data?.map((k) => k.name).join(", ") || "Kosong. Jalankan 04_data_awal.sql."),
    },
    {
      title: "Membaca daftar kamar",
      ok: !rooms.error && (rooms.data?.length ?? 0) > 0,
      detail: rooms.error?.message ?? (rooms.data?.map((r) => r.room_number).join(", ") || "Kosong."),
    },
    {
      title: "Data penghuni tertutup untuk pengunjung",
      // 42501 = ditolak karena tidak punya hak akses
      ok: tenants.error?.code === "42501",
      detail: tenants.error?.message ?? "BAHAYA: tabel penghuni bisa diakses. Jalankan 02_keamanan.sql.",
    },
  ];
}

export default async function ConnectionPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const checks = isSupabaseReady ? await runChecks() : null;

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Cek Koneksi Supabase</h1>
      {checks ? (
        <ul className="space-y-3">{checks.map((c) => <Result key={c.title} {...c} />)}</ul>
      ) : (
        <p className="card p-4">File <code>.env.local</code> belum diisi. Setelah diisi, jalankan ulang <code>npm run dev</code>.</p>
      )}
    </main>
  );
}
