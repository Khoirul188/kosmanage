import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import PhotoUpload from "@/components/admin/PhotoUpload";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";
import { requireAdmin } from "@/lib/admin/auth";
import { getKos, imageUrl, unwrap } from "@/lib/admin/db";
import { removePhoto, removeSitePhoto, renamePhoto, saveTexts } from "@/lib/admin/property-actions";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card max-w-4xl space-y-4 p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default async function SettingsPage() {
  const { db } = await requireAdmin();
  const kos = await getKos();
  const [settings, gallery] = await Promise.all([
    db.from("settings").select("key, value"),
    db.from("kos_images").select("id, storage_path, label").eq("kos_id", kos?.id ?? "00000000-0000-0000-0000-000000000000").order("sort_order"),
  ]);
  const map = new Map((unwrap(settings) ?? []).map((s) => [s.key as string, s.value as string]));
  const v = (key: string) => map.get(key) ?? "";
  const images = unwrap(gallery) ?? [];

  const slot = (key: "logo_image" | "hero_image" | "about_image", label: string) => (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <PhotoPlaceholder label={v(key) ? label : "Belum ada gambar"} src={imageUrl(v(key))} className="h-36 rounded-lg" />
      <PhotoUpload target={{ kind: "site", key }} label="Unggah atau ganti" />
      {v(key) && <ActionButton label="Hapus" className="btn-danger" confirm={`Hapus ${label}?`} action={removeSitePhoto.bind(null, key)} />}
    </div>
  );

  return (
    <>
      <PageHeader title="Pengaturan Website" />
      <p className="max-w-4xl text-sm text-slate-600">
        Nama kos, alamat, kontak, dan peta diatur di <Link href="/admin/kos" className="font-semibold text-brand-600 underline">Data Kos</Link>.
      </p>

      <Section title="Logo dan Foto Landing Page">
        <p className="text-xs text-slate-500">JPG, PNG, atau WebP, maksimal 5 MB. Untuk logo, gunakan PNG berlatar transparan. Tanpa unggahan, logo bawaan dipakai.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {slot("logo_image", "Logo")}
          {slot("hero_image", "Foto utama (hero)")}
          {slot("about_image", "Foto bagian Tentang")}
        </div>
      </Section>

      <Section title={`Galeri (${images.length} foto)`}>
        <PhotoUpload target={{ kind: "gallery", label: "" }} label="Tambah foto galeri" withLabel />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((g) => (
            <div key={g.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
              <PhotoPlaceholder label={g.label || "Foto galeri"} src={imageUrl(g.storage_path)} className="h-32 rounded-lg" />
              <ActionForm action={renamePhoto.bind(null, g.id)} submit="Simpan Label" fields={[{ name: "label", label: "Label", value: g.label }]} />
              <ActionButton label="Hapus Foto" className="btn-danger" confirm="Hapus foto galeri ini?" action={removePhoto.bind(null, "kos_images", g.id)} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Teks Landing Page">
        <ActionForm action={saveTexts} submit="Simpan Teks" fields={[
          { name: "hero_title", label: "Judul hero", value: v("hero_title"), required: true },
          { name: "about_text_1", label: "Tentang: paragraf 1", type: "textarea", value: v("about_text_1"), required: true },
          { name: "about_text_2", label: "Tentang: paragraf 2", type: "textarea", value: v("about_text_2") },
          { name: "cta_title", label: "Judul ajakan", value: v("cta_title"), required: true },
          { name: "cta_text", label: "Teks ajakan", type: "textarea", value: v("cta_text") },
        ]} />
      </Section>

      <Section title="Halaman Tentang">
        <p className="text-xs text-slate-500">Bagian yang dikosongkan tidak ditampilkan di website. Satu baris dianggap satu paragraf atau satu butir.</p>
        <ActionForm action={saveTexts} submit="Simpan Halaman Tentang" fields={[
          { name: "history", label: "Sejarah kos", type: "textarea", value: v("history") },
          { name: "visiting_hours", label: "Jam kunjungan (contoh: Senin - Jumat: 09.00 - 21.00)", type: "textarea", value: v("visiting_hours") },
        ]} />
      </Section>

      <Section title="Peraturan dan Kebijakan">
        <ActionForm action={saveTexts} submit="Simpan Kebijakan" fields={[
          { name: "privacy", label: "Kebijakan privasi (satu baris satu paragraf)", type: "textarea", value: v("privacy"), required: true },
          { name: "rules", label: "Peraturan kos (satu baris satu butir, tampil di halaman Tentang)", type: "textarea", value: v("rules") },
        ]} />
      </Section>
    </>
  );
}
