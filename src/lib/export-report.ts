// Membuat file laporan di browser. Library baru dimuat saat tombol diklik.
import { rupiah, tanggal } from "./format";

// Sel: teks, angka (dianggap nominal rupiah), atau tanggal
export type ReportCell = string | number | { date: string };

export type ReportData = {
  kosName: string;
  address: string;
  from: string;
  to: string;
  note: string;
  summary: { label: string; value: string | number }[];
  tables: { title: string; head: string[]; rows: ReportCell[][] }[];
};

export const showCell = (c: ReportCell) => (typeof c === "number" ? rupiah(c) : typeof c === "string" ? c : tanggal(c.date));

const fileName = (d: ReportData) => `laporan-kos_${d.from}_sd_${d.to}`;
const period = (d: ReportData) => `Periode: ${tanggal(d.from)} - ${tanggal(d.to)}`;

async function buildPdf(d: ReportData) {
  const { jsPDF } = await import("jspdf");
  const { autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF({ orientation: "landscape" });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  doc.setFontSize(16);
  doc.text(`Laporan Keuangan ${d.kosName}`, 14, 16);
  doc.setFontSize(10);
  doc.text([d.address, period(d), d.note].filter(Boolean), 14, 23);

  autoTable(doc, { startY: 38, theme: "grid", body: d.summary.map((s) => [s.label, showCell(s.value)]) });

  let y = 38;
  for (const table of d.tables) {
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    if (y > height - 40) {
      doc.addPage();
      y = 16;
    }
    doc.setFontSize(12);
    doc.text(table.title, 14, y);
    // Judul kolom otomatis diulang di halaman berikutnya
    autoTable(doc, {
      startY: y + 3,
      head: [table.head],
      body: table.rows.length ? table.rows.map((r) => r.map(showCell)) : [[{ content: "Tidak ada data.", colSpan: table.head.length }]],
      headStyles: { fillColor: [4, 120, 87] },
      styles: { fontSize: 9 },
    });
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(`Halaman ${i} dari ${pages}`, width - 14, height - 7, { align: "right" });
  }
  return doc;
}

export async function exportPdf(d: ReportData) {
  (await buildPdf(d)).save(`${fileName(d)}.pdf`);
}

// Membuka PDF di tab baru lalu meminta dialog cetak.
// Tab dibuka lebih dulu agar tidak diblokir sebagai pop-up.
export async function printReport(d: ReportData) {
  const tab = window.open("", "_blank");
  if (!tab) throw new Error("Pop-up diblokir. Izinkan pop-up untuk situs ini.");
  const doc = await buildPdf(d);
  doc.autoPrint();
  tab.location.href = String(doc.output("bloburl"));
}

export async function exportExcel(d: ReportData) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const bold = (value: string) => ({ value, fontWeight: "bold" as const });
  // Nominal dan tanggal disimpan sebagai tipe asli agar bisa dijumlahkan dan diurutkan di Excel
  const cell = (c: ReportCell) =>
    typeof c === "number" ? { value: c, type: Number, format: "#,##0" }
    : typeof c === "string" ? { value: c, type: String }
    : { value: new Date(`${c.date}T00:00:00Z`), type: Date, format: "dd/mm/yyyy" };

  const summary = {
    sheet: "Ringkasan",
    columns: [{ width: 30 }, { width: 30 }],
    data: [
      [bold(`Laporan Keuangan ${d.kosName}`)],
      [{ value: period(d) }],
      [{ value: d.note }],
      ...d.summary.map((s) => [bold(s.label), cell(s.value)]),
    ],
  };
  // Satu lembar untuk setiap tabel (nama lembar Excel maksimal 31 huruf)
  const sheets = d.tables.map((t) => ({
    sheet: t.title.slice(0, 31),
    columns: t.head.map(() => ({ width: 20 })),
    data: [t.head.map(bold), ...t.rows.map((r) => r.map(cell))],
  }));

  await writeXlsxFile([summary, ...sheets]).toFile(`${fileName(d)}.xlsx`);
}
