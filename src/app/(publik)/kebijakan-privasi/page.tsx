import type { Metadata } from "next";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">Kebijakan Privasi</h1>
      <p>Data pada formulir pengajuan (nama, nomor WhatsApp, email, rencana sewa) hanya digunakan untuk memproses pengajuan sewa.</p>
      <p>Data hanya dapat diakses oleh pemilik atau admin kos dan tidak ditampilkan kepada pengunjung lain.</p>
      <p>Anda dapat meminta perbaikan atau penghapusan data dengan menghubungi pemilik kos.</p>
    </div>
  );
}
