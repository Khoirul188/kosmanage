import PageHeader from "@/components/admin/PageHeader";
import DemoForm from "@/components/admin/DemoForm";
import { kos } from "@/lib/data";

export default function PropertyPage() {
  return (
    <>
      <PageHeader title="Data Kos" />
      <div className="card max-w-2xl p-5">
        <DemoForm fields={[
          { label: "Nama kos", value: kos.name, required: true },
          { label: "Slug", value: "kos-melati", required: true },
          { label: "Deskripsi", type: "textarea", value: kos.description },
          { label: "Alamat", type: "textarea", value: kos.address, required: true },
          { label: "Kota", value: kos.city },
          { label: "Nomor kontak", type: "tel", value: kos.whatsapp },
          { label: "Latitude" },
          { label: "Longitude" },
          { label: "Foto utama", type: "file" },
          { label: "Tampilkan di website", options: ["Ya", "Tidak"] },
        ]} />
      </div>
    </>
  );
}
