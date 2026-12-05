import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import { getKos } from "@/lib/admin/db";
import { saveKos } from "@/lib/admin/property-actions";

export default async function PropertyPage() {
  const kos = await getKos();
  const v = (value: unknown) => (value == null ? "" : String(value));
  return (
    <>
      <PageHeader title="Data Kos" />
      <p className="max-w-2xl text-sm text-slate-600">
        Foto, logo, dan teks website diatur di <Link href="/admin/pengaturan" className="font-semibold text-brand-600 underline">Pengaturan</Link>.
      </p>
      <div className="card max-w-2xl p-5">
        <ActionForm action={saveKos} fields={[
          { name: "name", label: "Nama kos", value: v(kos?.name), required: true },
          { name: "slug", label: "Slug", value: v(kos?.slug), required: true },
          { name: "description", label: "Deskripsi singkat (tampil di hero)", type: "textarea", value: v(kos?.description) },
          { name: "address", label: "Alamat", type: "textarea", value: v(kos?.address), required: true },
          { name: "city", label: "Kota", value: v(kos?.city) },
          { name: "phone", label: "Nomor WhatsApp", type: "tel", value: v(kos?.phone), required: true },
          { name: "email", label: "Email", type: "email", value: v(kos?.email) },
          { name: "latitude", label: "Latitude (contoh: -6.7845)", value: v(kos?.latitude) },
          { name: "longitude", label: "Longitude (contoh: 110.8660)", value: v(kos?.longitude) },
          { name: "map_link", label: "Tautan Google Maps", type: "url", value: v(kos?.map_link) },
          { name: "published", label: "Tampilkan di website", options: ["Ya", "Tidak"], value: kos?.is_published ? "Ya" : "Tidak" },
        ]} />
      </div>
    </>
  );
}
