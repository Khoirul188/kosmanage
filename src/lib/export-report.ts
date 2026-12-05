// Membuat file laporan di browser. Library baru dimuat saat tombol diklik.
import { kos } from "./data";
import { rupiah, tanggal } from "./format";

export type ReportData = {
  from: string;
  to: string;
  income: number;
  expense: number;
  occupancy: number;
  rows: { date: string; type: string; info: string; amount: number }[];
};

const fileName = (d: ReportData) => `laporan-kos_${d.from}_sd_${d.to}`;

const summary = (d: ReportData): [string, number][] => [
  ["Total Pendapatan", d.income],
  ["Total Pengeluaran", d.expense],
  ["Pendapatan Bersih", d.income - d.expense],
];

async function buildPdf(d: ReportData) {
  const { jsPDF } = await import("jspdf");
  const { autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text(`Laporan Keuangan ${kos.name}`, 14, 18);
  doc.setFontSize(10);
  doc.text(kos.address, 14, 25);
  doc.text(`Periode: ${tanggal(d.from)} - ${tanggal(d.to)}`, 14, 31);

  // Tabel ringkasan
  autoTable(doc, {
    startY: 36,
    theme: "grid",
    body: [
      ...summary(d).map(([label, value]) => [label, rupiah(value)]),
      ["Tingkat Hunian (saat ini)", `${d.occupancy}%`],
    ],
  });

  // Tabel rincian; judul kolom otomatis diulang di halaman berikutnya
  autoTable(doc, {
    head: [["No", "Tanggal", "Jenis", "Keterangan", "Nominal"]],
    body: d.rows.length
      ? d.rows.map((r, i) => [i + 1, tanggal(r.date), r.type, r.info, rupiah(r.amount)])
      : [[{ content: "Tidak ada transaksi pada periode ini.", colSpan: 5 }]],
    headStyles: { fillColor: [37, 99, 235] },
    columnStyles: { 4: { halign: "right" } },
  });

  // Nomor halaman
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(`Halaman ${i} dari ${pages}`, 196, 290, { align: "right" });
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
  // Nominal disimpan sebagai angka agar bisa dijumlahkan di Excel
  const money = (value: number) => ({ value, type: Number, format: "#,##0" });

  const data = [
    [bold(`Laporan Keuangan ${kos.name}`)],
    [{ value: `Periode: ${tanggal(d.from)} - ${tanggal(d.to)}` }],
    [],
    ...summary(d).map(([label, value]) => [bold(label), money(value)]),
    [bold("Tingkat Hunian (saat ini)"), { value: `${d.occupancy}%` }],
    [],
    ["No", "Tanggal", "Jenis", "Keterangan", "Nominal (Rp)"].map(bold),
    ...d.rows.map((r, i) => [
      { value: i + 1, type: Number },
      { value: new Date(`${r.date}T00:00:00Z`), type: Date, format: "dd/mm/yyyy" },
      { value: r.type },
      { value: r.info },
      money(r.amount),
    ]),
  ];

  await writeXlsxFile(data, {
    sheet: "Laporan",
    columns: [{ width: 26 }, { width: 16 }, { width: 14 }, { width: 40 }, { width: 16 }],
  }).toFile(`${fileName(d)}.xlsx`);
}