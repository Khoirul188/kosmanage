import Link from "next/link";
import { Activity, CalendarDays, Home, Users } from "lucide-react";
import PropertyCard from "@/components/admin/PropertyCard";
import SidePanels from "@/components/admin/SidePanels";
import StatCard from "@/components/admin/StatCard";
import DataTable from "@/components/admin/DataTable";
import FinanceChart from "@/components/admin/FinanceChart";
import StatusBadge from "@/components/ui/StatusBadge";
import { applications, expenses, payments, rentals, rooms, tenants } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

export default function DashboardPage() {
  const month = "2026-12"; // sementara; nanti dihitung dari tanggal berjalan
  const count = (s: string) => rooms.filter((r) => r.status === s).length;
  const income = payments.filter((p) => p.status === "verified" && p.date.startsWith(month)).reduce((t, p) => t + p.amount, 0);
  const cost = expenses.filter((e) => e.date.startsWith(month)).reduce((t, e) => t + e.amount, 0);
  const pending = applications.filter((a) => a.status === "pending").length;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">Ringkasan Dashboard</h1>
        <p className="text-sm text-slate-600">Selamat datang kembali! Berikut kondisi kos Anda.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Kamar" value={rooms.length} note={`${count("available")} tersedia`} icon={Home} tone="brand" />
        <StatCard label="Penghuni Aktif" value={tenants.filter((t) => t.active).length} note={`${count("occupied")} kamar terisi`} icon={Users} tone="green" />
        <StatCard label="Pendapatan Bulan Ini" value={rupiah(income)} note="Hanya yang terverifikasi" icon={CalendarDays} tone="lime" />
        <StatCard label="Pengajuan Menunggu" value={pending} note="Perlu ditinjau" icon={Activity} tone="orange" />
      </div>

      <dl className="card grid gap-4 p-4 sm:grid-cols-3">
        {[["Dalam Perawatan", `${count("maintenance")} kamar`], ["Pengeluaran Bulan Ini", rupiah(cost)], ["Pendapatan Bersih", rupiah(income - cost)]].map(([k, v]) => (
          <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd className="text-lg font-bold">{v}</dd></div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <section className="space-y-4 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Kamar</h2>
            <Link href="/admin/kamar" className="btn-primary">Kelola Kamar</Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {rooms.slice(0, 4).map((room) => {
              const rental = rentals.find((r) => r.room === room.number && r.status === "active");
              return <PropertyCard key={room.id} room={room} tenant={rental?.tenant} dueDay={rental?.dueDay} />;
            })}
          </div>
        </section>
        <SidePanels />
      </div>

      <h2 className="text-lg font-bold">Pendapatan dan Pengeluaran</h2>
      <FinanceChart />
      <h2 className="text-lg font-bold">Pembayaran Belum Lunas</h2>
      <DataTable headers={["Kode", "Penghuni", "Periode", "Nominal", "Status"]}
        rows={payments.filter((p) => p.status !== "verified").map((p) => ({
          key: p.id, search: `${p.code} ${p.tenant}`,
          cells: [p.code, p.tenant, p.period, rupiah(p.amount), <StatusBadge key="s" status={p.status} />],
        }))} />
      <h2 className="text-lg font-bold">Pengajuan Terbaru</h2>
      <DataTable headers={["Tanggal", "Nama", "Kamar", "Status"]}
        rows={applications.map((a) => ({
          key: a.id, search: `${a.name} ${a.room}`,
          cells: [tanggal(a.date), a.name, a.room, <StatusBadge key="s" status={a.status} />],
        }))} />
    </>
  );
}
