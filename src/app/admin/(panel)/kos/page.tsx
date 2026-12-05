import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import DemoForm from "@/components/admin/DemoForm";
import { kos } from "@/lib/data";

export default function PropertyPage() {
  return (
    <>
      <PageHeader title="Data Kos" />
      <p className="max-w-2xl text-sm text-slate-600">
        Foto, logo, dan teks website diatur di <Link href="/admin/pengaturan" className="font-semibold text-brand-600 underline">Pengaturan</Link>.
      </p>
      <div className="card max-w-2xl p-5">
        <DemoForm fields={[
          { label: "Nama kos", value: kos.name, required: true },
          { label: "Slug", value: "kosan", required: true },
          { label: "Deskripsi singkat (tampil di hero)", type: "textarea", value: kos.description },
          { label: "Alamat", type: "textarea", value: kos.address, required: true },
          { label: "Kota", value: kos.city },
          { label: "Nomor WhatsApp (format 62xxx)", type: "tel", value: kos.whatsapp, required: true },
          { label: "Email", type: "email", value: kos.email },
          { label: "Latitude", value: kos.latitude },
          { label: "Longitude", value: kos.longitude },
          { label: "Tautan Google Maps", type: "url", value: kos.mapLink },
          { label: "Tampilkan di website", options: ["Ya", "Tidak"] },
        ]} />
      </div>
    </>
  );
}
