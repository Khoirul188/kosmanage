import PageHeader from "@/components/admin/PageHeader";
import DemoForm from "@/components/admin/DemoForm";
import { kos } from "@/lib/data";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Pengaturan Website" />
      <div className="card max-w-2xl p-5">
        <DemoForm fields={[
          { label: "Nama website", value: kos.name, required: true },
          { label: "Logo", type: "file" },
          { label: "Nomor WhatsApp", type: "tel", value: kos.whatsapp },
          { label: "Email", type: "email", value: kos.email },
          { label: "Tautan peta", type: "url" },
          { label: "Foto hero", type: "file" },
          { label: "Foto galeri", type: "file" },
          { label: "Aturan dan kebijakan kos", type: "textarea" },
        ]} />
      </div>
    </>
  );
}
