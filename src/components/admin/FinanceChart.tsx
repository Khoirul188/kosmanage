"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { monthly } from "@/lib/data";
import { rupiah } from "@/lib/format";

export default function FinanceChart({ data = monthly }: { data?: typeof monthly }) {
  return (
    <div className="card h-80 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} domain={[0, (max: number) => Math.max(max, 1_000_000)]} tickFormatter={(v) => `${v / 1000}rb`} />
          <Tooltip formatter={(v) => rupiah(Number(v))} />
          <Legend />
          <Bar dataKey="income" name="Pendapatan" fill="#047857" />
          <Bar dataKey="expense" name="Pengeluaran" fill="#f59e0b" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
