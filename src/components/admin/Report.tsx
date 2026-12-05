"use client";

import { useState } from "react";
import StatCard from "./StatCard";
import DataTable from "./DataTable";
import ExportButtons from "./ExportButtons";
import Field from "@/components/ui/Field";
import { expenses, payments, rooms } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

export default function Report() {
  const [from, setFrom] = useState("2026-10-01");
  const [to, setTo] = useState("2026-12-31");
  const inRange = (d: string) => d >= from && d <= to;

  const paid = payments.filter((p) => p.status === "verified" && inRange(p.date));
  const spent = expenses.filter((e) => inRange(e.date));
  const income = paid.reduce((t, p) => t + p.amount, 0);
  const cost = spent.reduce((t, e) => t + e.amount, 0);
  const occupancy = Math.round((rooms.filter((r) => r.status === "occupied").length / rooms.length) * 100);

  const rows = [
    ...paid.map((p) => ({ date: p.date, type: "Pendapatan", info: `${p.code} ${p.tenant}`, amount: p.amount })),
    ...spent.map((e) => ({ date: e.date, type: "Pengeluaran", info: e.description, amount: e.amount })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <div className="card grid gap-3 p-4 sm:grid-cols-2">
        <Field label="Dari tanggal"><input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label="Sampai tanggal"><input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      </div>
      <ExportButtons data={{ from, to, income, expense: cost, occupancy, rows }} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pendapatan" value={rupiah(income)} />
        <StatCard label="Pengeluaran" value={rupiah(cost)} />
        <StatCard label="Bersih" value={rupiah(income - cost)} />
        <StatCard label="Tingkat Hunian (saat ini)" value={`${occupancy}%`} />
      </div>
      <DataTable key={from + to} headers={["Tanggal", "Jenis", "Keterangan", "Nominal"]}
        rows={rows.map((r) => ({ key: r.type + r.info, search: `${r.type} ${r.info}`, cells: [tanggal(r.date), r.type, r.info, rupiah(r.amount)] }))} />
    </>
  );
}