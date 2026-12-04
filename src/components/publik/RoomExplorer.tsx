"use client";

import { useState } from "react";
import { rooms } from "@/lib/data";
import RoomCard from "./RoomCard";

// Pencarian + filter harga dan status (FR-02)
export default function RoomExplorer() {
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(0);
  const [status, setStatus] = useState("all");

  const result = rooms.filter(
    (r) =>
      `${r.number} ${r.type}`.toLowerCase().includes(query.toLowerCase()) &&
      (maxPrice === 0 || r.price <= maxPrice) &&
      (status === "all" || r.status === status),
  );

  return (
    <div className="space-y-6">
      <div className="card grid gap-3 p-4 md:grid-cols-3">
        <input className="input" placeholder="Cari nomor atau tipe kamar..." aria-label="Cari kamar"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="input" aria-label="Harga maksimal" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
          <option value={0}>Semua harga</option>
          <option value={700000}>Maks. Rp700.000</option>
          <option value={1000000}>Maks. Rp1.000.000</option>
          <option value={1500000}>Maks. Rp1.500.000</option>
        </select>
        <select className="input" aria-label="Status kamar" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Semua status</option>
          <option value="available">Tersedia</option>
          <option value="occupied">Terisi</option>
          <option value="maintenance">Perawatan</option>
        </select>
      </div>
      {result.length === 0 ? (
        <p className="card p-8 text-center text-slate-500">Tidak ada kamar yang cocok.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((r) => <RoomCard key={r.id} room={r} />)}
        </div>
      )}
    </div>
  );
}
