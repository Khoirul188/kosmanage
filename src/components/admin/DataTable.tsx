"use client";

import { useState } from "react";

export type Row = { key: string; cells: React.ReactNode[]; search: string };

// Tabel dengan pencarian dan pagination, dipakai di hampir semua halaman admin
export default function DataTable({ headers, rows, pageSize = 8 }: { headers: string[]; rows: Row[]; pageSize?: number }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = rows.filter((r) => r.search.toLowerCase().includes(query.toLowerCase()));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="card">
      <div className="p-3">
        <input className="input max-w-xs" placeholder="Cari..." aria-label="Cari data"
          value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>{headers.map((h) => <th key={h} className="whitespace-nowrap px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.key} className="border-t">
                {r.cells.map((c, i) => <td key={i} className="whitespace-nowrap px-4 py-3">{c}</td>)}
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={headers.length} className="p-8 text-center text-slate-500">Belum ada data.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t p-3 text-sm">
        <span>Halaman {page} dari {totalPages}</span>
        <div className="flex gap-2">
          <button className="btn-outline disabled:opacity-40" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
          <button className="btn-outline disabled:opacity-40" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Berikutnya</button>
        </div>
      </div>
    </div>
  );
}
