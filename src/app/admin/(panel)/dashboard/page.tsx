import PageHeader from "@/components/admin/PageHeader";
import StatCard from "@/components/admin/StatCard";
import DataTable from "@/components/admin/DataTable";
import FinanceChart from "@/components/admin/FinanceChart";
import StatusBadge from "@/components/ui/StatusBadge";
import { applications, expenses, payments, rooms, tenants } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

export default function DashboardPage() {
  const month = "2026-12"; // sementara; nanti dihitung dari tanggal berjalan
  const count = (s: string) => rooms.filter((r) => r.status === s).length;
  const income = payments.filter((p) => p.status === "verified" && p.date.startsWith(month)).reduce((t, p) => t + p.amount, 0);
  const cost = expenses.filter((e) => e.date.startsWith(month)).reduce((t, e) => t + e.amount, 0);
  const pending = applications.filter((a) => a.status === "pending").length;

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Kamar" value={rooms.length} />
        <StatCard label="Kamar Tersedia" value={count("available")} />
        <StatCard label="Kamar Terisi" value={count("occupied")} />
        <StatCard label="Dalam Perawatan" value={count("maintenance")} />
        <StatCard label="Penghuni Aktif" value={tenants.filter((t) => t.active).length} />
        <StatCard label="Pengajuan Menunggu" value={pending} />
        <StatCard label="Pendapatan Bulan Ini" value={rupiah(income)} />
        <StatCard label="Pengeluaran Bulan Ini" value={rupiah(cost)} />
        <StatCard label="Pendapatan Bersih" value={rupiah(income - cost)} />
      </div>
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
