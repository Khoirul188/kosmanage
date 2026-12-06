import "server-only";
import { z } from "zod";
import { todayJakarta } from "@/lib/application-schema";
import { tanggal } from "@/lib/format";
import type { ReportData } from "@/lib/export-report";
import { requireAdmin } from "./auth";
import { getKos, unwrap } from "./db";

export type Filters = { from: string; to: string; room: string; tenant: string; status: string };

const statusName: Record<string, string> = {
  pending_verification: "Menunggu Verifikasi", verified: "Terverifikasi", rejected: "Ditolak", cancelled: "Dibatalkan",
};
const rentalName: Record<string, string> = { active: "Aktif", completed: "Selesai", cancelled: "Dibatalkan" };
const methodName: Record<string, string> = { transfer_bank: "Transfer Bank", e_wallet: "E-Wallet", tunai: "Tunai" };

// Isi alamat URL tidak dipercaya begitu saja: yang tidak valid diganti nilai bawaan
export function readFilters(q: Record<string, string | string[] | undefined>): Filters {
  const today = todayJakarta();
  const pick = <T,>(schema: z.ZodType<T>, value: unknown, fallback: T) => {
    const r = schema.safeParse(value);
    return r.success ? r.data : fallback;
  };
  let from = pick(z.iso.date(), q.from, `${today.slice(0, 4)}-01-01`);
  let to = pick(z.iso.date(), q.to, today);
  // Pilihan bulan atau tahun menggantikan rentang tanggal
  const month = pick(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), q.month, "");
  const year = pick(z.string().regex(/^20\d{2}$/), q.year, "");
  if (month) {
    from = `${month}-01`;
    to = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
  } else if (year) {
    from = `${year}-01-01`;
    to = `${year}-12-31`;
  }
  return {
    from,
    to,
    room: pick(z.guid(), q.room, ""),
    tenant: pick(z.guid(), q.tenant, ""),
    status: pick(z.enum(["pending_verification", "verified", "rejected", "cancelled"]), q.status, "" as never),
  };
}

type Page<T> = { data: T[] | null; error: { message: string } | null };

// Supabase membatasi 1000 baris per permintaan, jadi diambil bertahap
async function all<T>(query: (from: number, to: number) => PromiseLike<Page<T>>) {
  const rows: T[] = [];
  for (let start = 0; ; start += 1000) {
    const page = unwrap(await query(start, start + 999)) ?? [];
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

type Rental = {
  id: string; tenant_id: string; room_id: string; start_date: string; end_date: string; monthly_price: number;
  status: string; tenants: { full_name: string }; rooms: { room_number: string };
};
type Payment = {
  rental_id: string; payment_code: string; period_start: string; transaction_date: string; amount: number;
  payment_method: string; status: string; voided_at: string | null;
};
type Expense = { expense_date: string; description: string; amount: number; expense_categories: { name: string } };

export async function getReport(f: Filters) {
  const { db } = await requireAdmin();
  const [kos, rooms, tenants, rentals, payments, expenses] = await Promise.all([
    getKos(),
    db.from("rooms").select("id, room_number, status").order("room_number"),
    db.from("tenants").select("id, full_name").order("full_name"),
    all<Rental>((a, b) => db.from("rentals").select("*, tenants(full_name), rooms(room_number)")
      .order("start_date", { ascending: false }).order("id").range(a, b) as unknown as PromiseLike<Page<Rental>>),
    all<Payment>((a, b) => db.from("payments").select("*").gte("transaction_date", f.from).lte("transaction_date", f.to)
      .order("transaction_date", { ascending: false }).order("id").range(a, b)),
    all<Expense>((a, b) => db.from("expenses").select("*, expense_categories(name)").gte("expense_date", f.from).lte("expense_date", f.to)
      .order("expense_date", { ascending: false }).order("id").range(a, b) as unknown as PromiseLike<Page<Expense>>),
  ]);
  const roomList = unwrap(rooms) ?? [];
  const tenantList = unwrap(tenants) ?? [];

  const matched = rentals.filter((r) => (!f.room || r.room_id === f.room) && (!f.tenant || r.tenant_id === f.tenant));
  const byId = new Map(matched.map((r) => [r.id, r]));
  const filtered = Boolean(f.room || f.tenant);

  const inScope = payments.filter((p) => byId.has(p.rental_id));
  const state = (p: Payment) => (p.voided_at ? "cancelled" : p.status);
  // Pendapatan hanya dari pembayaran terverifikasi yang tidak dibatalkan
  const paid = inScope.filter((p) => state(p) === "verified");
  const spent = filtered ? [] : expenses; // pengeluaran tidak terkait kamar atau penghuni

  const sum = (list: { amount: number }[]) => list.reduce((t, x) => t + Number(x.amount), 0);
  const income = sum(paid);
  const cost = sum(spent);
  const occupied = roomList.filter((r) => r.status === "occupied").length;
  const occupancy = roomList.length ? Math.round((occupied / roomList.length) * 100) : 0;

  const categories = new Map<string, number>();
  spent.forEach((e) => categories.set(e.expense_categories.name, (categories.get(e.expense_categories.name) ?? 0) + Number(e.amount)));

  const who = (p: Payment) => byId.get(p.rental_id)!;
  const transactions = [
    ...paid.map((p) => ({ date: p.transaction_date, type: "Pendapatan", info: `${p.payment_code} ${who(p).tenants.full_name} (${who(p).rooms.room_number})`, amount: Number(p.amount) })),
    ...spent.map((e) => ({ date: e.expense_date, type: "Pengeluaran", info: `${e.expense_categories.name}: ${e.description}`, amount: Number(e.amount) })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const data: ReportData = {
    kosName: kos?.name ?? "Kos",
    address: kos?.address ?? "",
    from: f.from,
    to: f.to,
    note: [
      f.room && `Kamar: ${roomList.find((r) => r.id === f.room)?.room_number ?? "-"}`,
      f.tenant && `Penghuni: ${tenantList.find((t) => t.id === f.tenant)?.full_name ?? "-"}`,
      f.status && `Status riwayat pembayaran: ${statusName[f.status]}`,
    ].filter(Boolean).join(" | "),
    summary: [
      { label: "Total Pendapatan", value: income },
      ...(filtered ? [] : [{ label: "Total Pengeluaran", value: cost }, { label: "Pendapatan Bersih", value: income - cost }]),
      { label: "Tingkat Hunian (saat ini)", value: `${occupancy}% (${occupied} dari ${roomList.length} kamar)` },
    ],
    tables: [
      { title: "Rincian Transaksi", head: ["Tanggal", "Jenis", "Keterangan", "Nominal"],
        rows: transactions.map((t) => [{ date: t.date }, t.type, t.info, t.amount]) },
      ...(filtered ? [] : [{ title: "Pengeluaran per Kategori", head: ["Kategori", "Nominal"],
        rows: [...categories].sort((a, b) => b[1] - a[1]).map(([name, total]) => [name, total]) }]),
      { title: "Riwayat Pembayaran", head: ["Tanggal", "Kode", "Penghuni", "Kamar", "Periode mulai", "Metode", "Status", "Nominal"],
        rows: inScope.filter((p) => !f.status || state(p) === f.status).map((p) => [
          { date: p.transaction_date }, p.payment_code, who(p).tenants.full_name, who(p).rooms.room_number,
          tanggal(p.period_start), methodName[p.payment_method], statusName[state(p)], Number(p.amount)]) },
      { title: "Riwayat Penyewaan", head: ["Mulai", "Berakhir", "Penghuni", "Kamar", "Status", "Harga per bulan"],
        rows: matched.filter((r) => r.start_date <= f.to && r.end_date >= f.from).map((r) => [
          { date: r.start_date }, { date: r.end_date }, r.tenants.full_name, r.rooms.room_number, rentalName[r.status], Number(r.monthly_price)]) },
    ],
  };
  return { data, rooms: roomList, tenants: tenantList };
}
