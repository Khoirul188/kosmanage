import PageHeader from "@/components/admin/PageHeader";
import DemoForm from "@/components/admin/DemoForm";
import PhotoSettings from "@/components/admin/PhotoSettings";
import { kos } from "@/lib/data";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Pengaturan Website" />
      <PhotoSettings />
      <div className="card max-w-4xl p-5">
        <DemoForm fields={[
          { label: "Nama website", value: kos.name, required: true },
          { label: "Logo", type: "file" },
          { label: "Nomor WhatsApp", type: "tel", value: kos.whatsapp },
          { label: "Email", type: "email", value: kos.email },
          { label: "Tautan peta", type: "url" },
          { label: "Aturan dan kebijakan kos", type: "textarea" },
        ]} />
      </div>
    </>
  );
}
