"use server";

// Aksi untuk Pengajuan, Penghuni, dan Penyewaan
import { z } from "zod";
import { requireAdmin } from "./auth";
import { check, date, email, fields, id, int, money, optional, phone, required, run } from "./helpers";
import type { ActionState } from "./result";

export async function reviewApplication(applicationId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({ status: z.enum(["pending", "approved", "rejected"]), admin_note: optional(1000) }).parse(fields(formData));
    const used = await db.from("rentals").select("id").eq("application_id", id.parse(applicationId));
    check(used);
    if (used.data!.length && d.status !== "approved")
      throw { code: "P0001", message: "Pengajuan ini sudah menjadi penyewaan, statusnya tidak bisa diubah." };
    check(await db.from("rental_applications").update(d).eq("id", applicationId));
  });
}

const terms = {
  start_date: date,
  duration_months: int("Durasi", 1, 60),
  monthly_price: money,
  due_day: int("Tanggal jatuh tempo", 1, 28),
};

export async function rentFromApplication(applicationId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object(terms).parse(fields(formData));
    check(await db.rpc("create_rental_from_application", {
      p_application_id: id.parse(applicationId),
      p_start_date: d.start_date,
      p_duration: d.duration_months,
      p_price: d.monthly_price,
      p_due_day: d.due_day,
    }));
    return "Penghuni dan penyewaan dibuat.";
  });
}

export async function saveTenant(tenantId: string | null, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({
      full_name: required("Nama lengkap", 100),
      phone,
      email,
      identity_number: optional(50),
      address: optional(300),
      emergency_contact: optional(100),
    }).parse(fields(formData));
    check(tenantId
      ? await db.from("tenants").update(d).eq("id", id.parse(tenantId))
      : await db.from("tenants").insert(d));
  });
}

export async function setArchived(tenantId: string, archived: boolean) {
  const { db } = await requireAdmin();
  return run(async () => {
    const active = await db.from("rentals").select("id").eq("tenant_id", id.parse(tenantId)).eq("status", "active");
    check(active);
    if (archived && active.data!.length)
      throw { code: "P0001", message: "Penghuni masih punya penyewaan aktif." };
    check(await db.from("tenants").update({ is_archived: archived }).eq("id", tenantId));
    return archived ? "Penghuni diarsipkan." : "Penghuni dipulihkan.";
  });
}

export async function createRental(_p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({ tenant_id: id, room_id: id, ...terms, note: optional(500) }).parse(fields(formData));
    check(await db.from("rentals").insert(d));
    return "Penyewaan dibuat.";
  });
}

export async function updateRental(rentalId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({
      duration_months: terms.duration_months,
      due_day: terms.due_day,
      status: z.enum(["active", "completed", "cancelled"]),
      note: optional(500),
    }).parse(fields(formData));
    check(await db.from("rentals").update(d).eq("id", id.parse(rentalId)));
  });
}
