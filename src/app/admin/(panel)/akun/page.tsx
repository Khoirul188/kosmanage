import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import { requireAdmin } from "@/lib/admin/auth";
import { changePassword } from "@/lib/admin/account-actions";

export default async function AccountPage() {
  const { user, name } = await requireAdmin();
  return (
    <>
      <PageHeader title="Akun" />
      <div className="card max-w-lg space-y-4 p-5">
        <div className="text-sm">
          <p className="font-semibold">{name}</p>
          <p className="text-slate-600">{user.email}</p>
        </div>
        <h2 className="border-t pt-4 text-lg font-bold">Ganti Kata Sandi</h2>
        <ActionForm action={changePassword} submit="Ganti Kata Sandi" reset fields={[
          { name: "current", label: "Kata sandi saat ini", type: "password", autoComplete: "current-password", required: true },
          { name: "next", label: "Kata sandi baru (minimal 12 karakter)", type: "password", autoComplete: "new-password", required: true },
          { name: "confirm", label: "Ulangi kata sandi baru", type: "password", autoComplete: "new-password", required: true },
        ]} />
        <p className="text-xs text-slate-500">Gunakan kata sandi yang unik dan tidak dipakai di situs lain. Setelah diganti, perangkat lain akan keluar otomatis.</p>
      </div>
    </>
  );
}
