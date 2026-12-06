import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import DataTable from "@/components/admin/DataTable";
import ExportButtons from "@/components/admin/ExportButtons";
import StatCard from "@/components/admin/StatCard";
import Field from "@/components/ui/Field";
import { getReport, readFilters } from "@/lib/admin/report";
import { showCell } from "@/lib/export-report";

const statuses = [["", "Semua status"], ["verified", "Terverifikasi"], ["pending_verification", "Menunggu Verifikasi"], ["rejected", "Ditolak"], ["cancelled", "Dibatalkan"]];

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = readFilters(await searchParams);
  const { data, rooms, tenants } = await getReport(filters);
  const invalid = filters.from > filters.to;

  return (
    <>
      <PageHeader title="Laporan" />
      {/* key: isian disesuaikan ulang setiap filter berubah */}
      <form key={JSON.stringify(filters)} action="/admin/laporan" className="card grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
        <Field label="Dari tanggal"><input type="date" name="from" className="input" defaultValue={filters.from} /></Field>
        <Field label="Sampai tanggal"><input type="date" name="to" className="input" defaultValue={filters.to} /></Field>
        <Field label="Atau pilih bulan"><input type="month" name="month" className="input" /></Field>
        <Field label="Atau ketik tahun"><input type="number" name="year" min={2000} max={2099} className="input" placeholder="2026" /></Field>
        <Field label="Kamar">
          <select name="room" className="input" defaultValue={filters.room}>
            <option value="">Semua kamar</option>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.room_number}</option>)}
          </select>
        </Field>
        <Field label="Penghuni">
          <select name="tenant" className="input" defaultValue={filters.tenant}>
            <option value="">Semua penghuni</option>
            {tenants.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </select>
        </Field>
        <Field label="Status riwayat pembayaran">
          <select name="status" className="input" defaultValue={filters.status}>
            {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        <div className="flex items-end gap-2">
          <button className="btn-primary flex-1">Tampilkan</button>
          <Link href="/admin/laporan" className="btn-outline">Reset</Link>
        </div>
      </form>

      {invalid ? <p role="alert" className="text-sm text-red-600">Tanggal awal tidak boleh melewati tanggal akhir.</p> : (
        <>
          <ExportButtons data={data} />
          {(filters.room || filters.tenant) && (
            <p className="text-sm text-slate-600">Pengeluaran tidak terkait kamar atau penghuni, sehingga disembunyikan saat filter tersebut dipakai.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {data.summary.map((s) => <StatCard key={s.label} label={s.label} value={showCell(s.value)} />)}
          </div>
          {data.tables.map((t) => (
            <section key={t.title} className="space-y-3">
              <h2 className="text-lg font-bold">{t.title}</h2>
              <DataTable key={JSON.stringify(filters)} headers={t.head}
                rows={t.rows.map((r, i) => ({ key: String(i), search: r.map(showCell).join(" "), cells: r.map(showCell) }))} />
            </section>
          ))}
        </>
      )}
    </>
  );
}
