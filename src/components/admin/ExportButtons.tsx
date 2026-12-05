"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, Printer } from "lucide-react";
import { exportExcel, exportPdf, printReport, type ReportData } from "@/lib/export-report";

export default function ExportButtons({ data }: { data: ReportData }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const invalid = !data.from || !data.to || data.from > data.to;

  async function run(action: (d: ReportData) => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membuat laporan.");
    } finally {
      setBusy(false);
    }
  }

  const buttons = [
    ["Export PDF", FileText, exportPdf],
    ["Export Excel", FileSpreadsheet, exportExcel],
    ["Cetak", Printer, printReport],
  ] as const;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {buttons.map(([label, Icon, action]) => (
          <button key={label} type="button" disabled={busy || invalid} onClick={() => run(action)}
            className="btn-outline disabled:cursor-not-allowed disabled:opacity-50">
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>
      {invalid && <p role="alert" className="text-sm text-red-600">Rentang tanggal tidak valid.</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}