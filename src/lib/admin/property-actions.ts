"use server";

// Aksi untuk Data Kos, Kamar, Fasilitas, Foto, dan Teks website
import { z } from "zod";
import { iconOptions } from "@/lib/icons";
import { requireAdmin } from "./auth";
import { BUCKET, getKos } from "./db";
import { check, email, fields, id, money, phone, required, run, text } from "./helpers";
import type { ActionState } from "./result";

const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const coordinate = (limit: number) =>
  z.string().trim()
    .refine((v) => v === "" || (!Number.isNaN(Number(v)) && Math.abs(Number(v)) <= limit), "Koordinat tidak valid.")
    .transform((v) => (v === "" ? null : Number(v)));

// ---------- Data kos ----------
export async function saveKos(_p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({
      name: required("Nama kos", 100),
      slug: required("Slug", 100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung."),
      description: text(300),
      address: required("Alamat", 300),
      city: text(100),
      phone,
      email,
      latitude: coordinate(90),
      longitude: coordinate(180),
      map_link: z.string().trim().max(500).refine((v) => v === "" || v.startsWith("https://"), "Tautan Maps harus diawali https://").transform((v) => v || null),
      published: z.enum(["Ya", "Tidak"]),
    }).parse(fields(formData));
    const { published, ...rest } = d;
    const row = { ...rest, is_published: published === "Ya" };
    const kos = await getKos();
    check(kos ? await db.from("kos").update(row).eq("id", kos.id) : await db.from("kos").insert(row));
  });
}

// ---------- Kamar ----------
export async function saveRoom(roomId: string | null, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({
      room_number: required("Nomor kamar", 20),
      room_type: required("Tipe", 50),
      size: text(50),
      price_monthly: money,
      status: z.enum(["available", "maintenance", "occupied"]).default("available"),
      description: text(1000),
    }).parse(fields(formData));
    const facilityIds = z.array(id).parse(formData.getAll("facilities"));
    const kos = await getKos();
    if (!kos) throw { code: "P0001", message: "Isi Data Kos terlebih dahulu." };

    let target = roomId && id.parse(roomId);
    if (target) {
      check(await db.from("rooms").update(d).eq("id", target));
    } else {
      const slug = slugify(`kamar-${d.room_number}`);
      const created = await db.from("rooms").insert({ ...d, slug, kos_id: kos.id }).select("id").single();
      check(created);
      target = created.data!.id as string;
    }
    check(await db.from("room_facilities").delete().eq("room_id", target));
    if (facilityIds.length)
      check(await db.from("room_facilities").insert(facilityIds.map((facility_id) => ({ room_id: target, facility_id }))));
    return roomId ? undefined : "Kamar ditambahkan. Buka tombol Ubah untuk mengunggah foto.";
  });
}

export async function deleteRoom(roomId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const images = await db.from("room_images").select("storage_path").eq("room_id", id.parse(roomId));
    check(images, await db.from("rooms").delete().eq("id", roomId));
    const paths = images.data!.map((i) => i.storage_path as string);
    if (paths.length) await db.storage.from(BUCKET).remove(paths);
    return "Kamar dihapus.";
  });
}

// ---------- Fasilitas ----------
export async function saveFacility(facilityId: string | null, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const d = z.object({
      name: required("Nama fasilitas", 60),
      scope: z.enum(["umum", "kamar"]),
      description: text(300),
      icon: z.string().refine((v) => v in iconOptions, "Ikon tidak valid.").default("other"),
    }).parse(fields(formData));
    if (facilityId) return check(await db.from("facilities").update(d).eq("id", id.parse(facilityId)));
    const kos = await getKos();
    if (!kos) throw { code: "P0001", message: "Isi Data Kos terlebih dahulu." };
    check(await db.from("facilities").insert({ ...d, kos_id: kos.id }));
  });
}

export async function deleteFacility(facilityId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    check(await db.from("facilities").delete().eq("id", id.parse(facilityId)));
    return "Fasilitas dihapus.";
  });
}

// ---------- Teks website ----------
const TEXT_KEYS = {
  hero_title: required("Judul hero", 150),
  about_text_1: required("Paragraf 1", 1000),
  about_text_2: text(1000),
  cta_title: required("Judul ajakan", 150),
  cta_text: text(500),
  privacy: required("Kebijakan privasi", 5000),
  rules: text(5000),
  history: text(3000),
  visiting_hours: text(1000),
};

// Hanya kunci yang ada di formulir yang disimpan
export async function saveTexts(_p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    const rows = Object.entries(TEXT_KEYS)
      .filter(([key]) => formData.has(key))
      .map(([key, schema]) => ({ key, value: schema.parse(formData.get(key)).replace(/\r/g, ""), is_public: true }));
    check(await db.from("settings").upsert(rows, { onConflict: "key" }));
  });
}

// ---------- Foto ----------
// File diunggah langsung dari browser ke Storage; di sini hanya alamatnya yang dicatat.
const storagePath = z.string().regex(/^(site|gallery|rooms)\/[0-9a-f-]{36}\.(jpg|png|webp)$/, "Alamat file tidak valid.");
const slot = z.enum(["hero_image", "about_image", "logo_image"]);
export type PhotoTarget =
  | { kind: "site"; key: "hero_image" | "about_image" | "logo_image" }
  | { kind: "gallery"; label: string }
  | { kind: "room"; roomId: string };

export async function addPhoto(target: PhotoTarget, path: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    storagePath.parse(path);
    if (target.kind === "site") {
      const key = slot.parse(target.key);
      const old = await db.from("settings").select("value").eq("key", key).maybeSingle();
      check(old, await db.from("settings").upsert({ key, value: path, is_public: true }, { onConflict: "key" }));
      if (old.data?.value) await db.storage.from(BUCKET).remove([old.data.value]);
    } else if (target.kind === "gallery") {
      const kos = await getKos();
      if (!kos) throw { code: "P0001", message: "Isi Data Kos terlebih dahulu." };
      check(await db.from("kos_images").insert({
        kos_id: kos.id, storage_path: path, label: text(60).parse(target.label), sort_order: Math.floor(Date.now() / 1000),
      }));
    } else {
      const room_id = id.parse(target.roomId);
      const primary = await db.from("room_images").select("id").eq("room_id", room_id).eq("is_primary", true);
      check(primary, await db.from("room_images").insert({
        room_id, storage_path: path, is_primary: primary.data!.length === 0, sort_order: Math.floor(Date.now() / 1000),
      }));
    }
    return "Foto tersimpan.";
  });
}

export async function removeSitePhoto(key: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const old = await db.from("settings").select("value").eq("key", slot.parse(key)).maybeSingle();
    check(old, await db.from("settings").update({ value: "" }).eq("key", key));
    if (old.data?.value) await db.storage.from(BUCKET).remove([old.data.value]);
    return "Foto dihapus.";
  });
}

export async function removePhoto(table: "kos_images" | "room_images", imageId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    const name = z.enum(["kos_images", "room_images"]).parse(table);
    const removed = await db.from(name).delete().eq("id", id.parse(imageId)).select("*").single();
    check(removed);
    await db.storage.from(BUCKET).remove([removed.data!.storage_path]);
    // Jika foto utama kamar dihapus, jadikan foto lain sebagai utama
    if (name === "room_images" && removed.data!.is_primary) {
      const next = await db.from("room_images").select("id").eq("room_id", removed.data!.room_id).order("sort_order").limit(1);
      if (next.data?.[0]) check(await db.from("room_images").update({ is_primary: true }).eq("id", next.data[0].id));
    }
    return "Foto dihapus.";
  });
}

export async function setPrimaryPhoto(roomId: string, imageId: string) {
  const { db } = await requireAdmin();
  return run(async () => {
    check(await db.from("room_images").update({ is_primary: false }).eq("room_id", id.parse(roomId)));
    check(await db.from("room_images").update({ is_primary: true }).eq("id", id.parse(imageId)).eq("room_id", roomId));
    return "Foto utama diganti.";
  });
}

export async function renamePhoto(imageId: string, _p: ActionState, formData: FormData) {
  const { db } = await requireAdmin();
  return run(async () => {
    check(await db.from("kos_images").update({ label: text(60).parse(formData.get("label")) }).eq("id", id.parse(imageId)));
  });
}
