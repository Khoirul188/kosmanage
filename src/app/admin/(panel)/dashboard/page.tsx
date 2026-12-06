import Link from "next/link";
import { Activity, CalendarDays, Home, Users } from "lucide-react";
import PropertyCard from "@/components/admin/PropertyCard";
import SidePanels from "@/components/admin/SidePanels";
import StatCard from "@/components/admin/StatCard";
import DataTable from "@/components/admin/DataTable";
import FinanceChart from "@/components/admin/FinanceChart";
import StatusBadge from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { imageUrl, unwrap } from "@/lib/admin/db";
import { todayJakarta } from "@/lib/application-schema";
import type { RoomStatus } from "@/lib/types";
import { rupiah, tanggal } from "@/lib/format";

const monthName = (key: string) => new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" }).format(new Date(`${key}-01`));

export default async function DashboardPage() {
  const { db, name } = await requireAdmin();
  const today = todayJakarta();
  const month = today.slice(0, 7);
  // Enam bulan terakhir, termasuk bulan ini
  const months = Array.from({ length: 6 }, (_, i) =>
    new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 6 + i, 1)).toISOString().slice(0, 7));
  const from = `${months[0]}-01`;
  const soon = new Date(Date.parse(today) + 7 * 86_400_000).toISOString().slice(0, 10);

  const [roomQ, rentalQ, applicationQ, paymentQ, expenseQ, billQ] = await Promise.all([
    db.from("rooms").select("*, room_images(storage_path, is_primary)").order("room_number"),
    db.from("rentals").select("id, room_id, due_day, status, start_date, tenant_id, tenants(full_name), rooms(room_number)").eq("status", "active"),
    db.from("rental_applications").select("id, full_name, status, created_at, rooms(room_number)").order("created_at", { ascending: false }),
    db.from("payments").select("amount, transaction_date").eq("status", "verified").is("voided_at", null).gte("transaction_date", from),
    db.from("expenses").select("amount, expense_date").gte("expense_date", from),
    db.from("monthly_bills").select("rental_id, period_start, due_date, remaining_amount").neq("bill_status", "paid").lte("due_date", soon).order("due_date"),
  ]);
  const rooms = unwrap(roomQ) ?? [];
  const rentals = unwrap(rentalQ) ?? [];
  const applications = unwrap(applicationQ) ?? [];
  const payments = unwrap(paymentQ) ?? [];
  const expenses = unwrap(expenseQ) ?? [];
  const bills = unwrap(billQ) ?? [];

  const sum = (rows: { amount: number }[]) => rows.reduce((t, r) => t + Number(r.amount), 0);
  const chart = months.map((m) => ({
    month: monthName(m),
    income: sum(payments.filter((p) => p.transaction_date.startsWith(m))),
    expense: sum(expenses.filter((e) => e.expense_date.startsWith(m))),
  }));
  const { income, expense } = chart[chart.length - 1];
  const count = (s: string) => rooms.filter((r) => r.status === s).length;
  const tenantOf = (r: (typeof rentals)[number]) => (r.tenants as unknown as { full_name: string }).full_name;
  const roomOf = (r: { rooms: unknown }) => (r.rooms as { room_number: string }).room_number;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">Ringkasan Dashboard</h1>
        <p className="text-sm text-slate-600">Selamat datang, {name}. Berikut kondisi kos Anda.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Kamar" value={rooms.length} note={`${count("available")} tersedia`} icon={Home} tone="brand" />
        <StatCard label="Penghuni Aktif" value={new Set(rentals.map((r) => r.tenant_id)).size} note={`${count("occupied")} kamar terisi`} icon={Users} tone="green" />
        <StatCard label="Pendapatan Bulan Ini" value={rupiah(income)} note="Hanya yang terverifikasi" icon={CalendarDays} tone="lime" />
        <StatCard label="Pengajuan Menunggu" value={applications.filter((a) => a.status === "pending").length} note="Perlu ditinjau" icon={Activity} tone="orange" />
      </div>

      <dl className="card grid gap-4 p-4 sm:grid-cols-3">
        {[["Dalam Perawatan", `${count("maintenance")} kamar`], ["Pengeluaran Bulan Ini", rupiah(expense)], ["Pendapatan Bersih", rupiah(income - expense)]].map(([k, v]) => (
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
            {rooms.slice(0, 4).map((r) => {
              const rental = rentals.find((x) => x.room_id === r.id && x.start_date <= today);
              const images = r.room_images as { storage_path: string; is_primary: boolean }[];
              return <PropertyCard key={r.id} tenant={rental && tenantOf(rental)} dueDay={rental?.due_day}
                room={{ id: r.id, slug: r.slug, number: r.room_number, type: r.room_type, size: r.size, price: Number(r.price_monthly),
                  status: r.status as RoomStatus, description: r.description, facilities: [],
                  image: imageUrl(images.find((i) => i.is_primary)?.storage_path) }} />;
            })}
          </div>
        </section>
        <SidePanels activities={applications.slice(0, 4).map((a) => ({
          id: a.id, date: a.created_at.slice(0, 10), text: `Pengajuan dari ${a.full_name} (kamar ${roomOf(a)})`,
        }))} />
      </div>

      <h2 className="text-lg font-bold">Pendapatan dan Pengeluaran</h2>
      <FinanceChart data={chart} />

      <h2 className="text-lg font-bold">Tagihan Belum Lunas (jatuh tempo s.d. 7 hari lagi)</h2>
      <DataTable headers={["Penghuni", "Kamar", "Jatuh Tempo", "Sisa Tagihan"]}
        rows={bills.flatMap((b) => {
          const rental = rentals.find((r) => r.id === b.rental_id);
          return rental ? [{
            key: `${b.rental_id}${b.period_start}`, search: `${tenantOf(rental)} ${roomOf(rental)}`,
            cells: [tenantOf(rental), roomOf(rental), tanggal(b.due_date as string), rupiah(Number(b.remaining_amount))],
          }] : [];
        })} />

      <h2 className="text-lg font-bold">Pengajuan Terbaru</h2>
      <DataTable headers={["Tanggal", "Nama", "Kamar", "Status"]}
        rows={applications.slice(0, 10).map((a) => ({
          key: a.id, search: `${a.full_name} ${roomOf(a)}`,
          cells: [tanggal(a.created_at.slice(0, 10)), a.full_name, roomOf(a), <StatusBadge key="s" status={a.status} />],
        }))} />
    </>
  );
}
