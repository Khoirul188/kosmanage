"use client";

import { useState } from "react";
import type { Room } from "@/lib/types";
import RoomCard from "./RoomCard";

const pill = "rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold outline-none focus:border-brand-600";

export type Filter = { q: string; max: number; status: string };

// Pencarian, filter harga dan status, serta pengurutan (FR-02)
export default function RoomExplorer({ initial, rooms, place }: { initial: Filter; rooms: Room[]; place: string }) {
  const [query, setQuery] = useState(initial.q);
  const [maxPrice, setMaxPrice] = useState(initial.max);
  const [status, setStatus] = useState(initial.status);
  const [sort, setSort] = useState("default");

  const result = rooms
    .filter(
      (r) =>
        `${r.number} ${r.type} ${r.facilities.join(" ")}`.toLowerCase().includes(query.toLowerCase()) &&
        (maxPrice === 0 || r.price <= maxPrice) &&
        (status === "all" || r.status === status),
    )
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3 border-b pb-6">
        <input className={pill} placeholder="Cari kamar atau fasilitas" aria-label="Cari kamar"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className={pill} aria-label="Harga maksimal" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
          <option value={0}>Semua harga</option>
          <option value={700000}>Maks. Rp700.000</option>
          <option value={1000000}>Maks. Rp1.000.000</option>
          <option value={1500000}>Maks. Rp1.500.000</option>
        </select>
        <select className={pill} aria-label="Status kamar" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Semua status</option>
          <option value="available">Tersedia</option>
          <option value="occupied">Terisi</option>
          <option value="maintenance">Perawatan</option>
        </select>
        <select className={`${pill} sm:ml-auto`} aria-label="Urutkan" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Urutkan</option>
          <option value="low">Harga terendah</option>
          <option value="high">Harga tertinggi</option>
        </select>
      </div>
      {result.length === 0 ? (
        <p className="card p-8 text-center text-slate-500">Tidak ada kamar yang cocok.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((r) => <RoomCard key={r.id} room={r} place={place} />)}
        </div>
      )}
    </div>
  );
}
