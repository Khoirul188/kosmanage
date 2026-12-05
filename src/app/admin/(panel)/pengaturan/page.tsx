import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import DemoForm from "@/components/admin/DemoForm";
import PhotoSettings from "@/components/admin/PhotoSettings";
import { content } from "@/lib/data";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card max-w-4xl space-y-4 p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Pengaturan Website" />
      <p className="max-w-4xl text-sm text-slate-600">
        Nama kos, alamat, kontak, dan peta diatur di <Link href="/admin/kos" className="font-semibold text-brand-600 underline">Data Kos</Link>.
      </p>

      <Section title="Logo">
        <DemoForm submit="Simpan Logo" fields={[{ label: "Unggah logo baru", type: "file", required: true }]} />
      </Section>

      <Section title="Teks Landing Page">
        <DemoForm submit="Simpan Teks" fields={[
          { label: "Judul hero", value: content.heroTitle, required: true },
          { label: "Tentang: paragraf 1", type: "textarea", value: content.aboutText1, required: true },
          { label: "Tentang: paragraf 2", type: "textarea", value: content.aboutText2 },
          { label: "Judul ajakan", value: content.ctaTitle, required: true },
          { label: "Teks ajakan", type: "textarea", value: content.ctaText },
        ]} />
      </Section>

      <PhotoSettings />

      <Section title="Peraturan dan Kebijakan">
        <DemoForm submit="Simpan Kebijakan" fields={[
          { label: "Kebijakan privasi (satu baris satu paragraf)", type: "textarea", value: content.privacy, required: true },
          { label: "Peraturan kos (satu baris satu butir)", type: "textarea", value: content.rules },
        ]} />
      </Section>
    </>
  );
}
