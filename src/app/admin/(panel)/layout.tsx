import AdminShell from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { imageUrl, unwrap } from "@/lib/admin/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { db, name } = await requireAdmin();
  // Kamar yang tanggal mulai sewanya sudah tiba berubah menjadi "Terisi"
  await db.rpc("refresh_room_statuses");
  const logo = unwrap(await db.from("settings").select("value").eq("key", "logo_image").maybeSingle());
  return <AdminShell name={name} logo={imageUrl(logo?.value)}>{children}</AdminShell>;
}
