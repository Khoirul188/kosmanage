// Semua data website publik dibaca dari Supabase lewat file ini
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import type { Room, RoomStatus } from "./types";
import { publicClient } from "./supabase/public";
import { isSupabaseReady, supabaseUrl } from "./supabase/env";

const imageUrl = (path?: string | null) =>
  path ? `${supabaseUrl}/storage/v1/object/public/public-property-images/${path}` : "";

// Hentikan dengan pesan jelas di log server jika query gagal
function check<R extends { data: unknown; error: { message: string } | null }>(result: R): R["data"] {
  if (result.error) throw new Error(`Supabase: ${result.error.message}`);
  return result.data;
}

// cache(): dalam satu permintaan halaman, query hanya dijalankan sekali
export const getSite = cache(async () => {
  await connection(); // selalu ambil data terbaru saat halaman dibuka
  if (!isSupabaseReady) throw new Error("Environment variable Supabase belum diisi.");
  const db = publicClient();

  const row = check(
    await db.from("kos").select("*").eq("is_published", true).order("created_at").limit(1).maybeSingle(),
  );
  if (!row) return null;

  const [roomRows, facilityRows, imageRows, settingRows] = await Promise.all([
    db.from("rooms")
      .select("*, room_facilities(facilities(name)), room_images(storage_path, is_primary, sort_order)")
      .eq("kos_id", row.id).order("room_number"),
    db.from("facilities").select("name, icon, scope, description").eq("kos_id", row.id).order("created_at").order("name"),
    db.from("kos_images").select("storage_path, label").eq("kos_id", row.id).order("sort_order"),
    db.from("settings").select("key, value"),
  ]);

  const settings = new Map((check(settingRows) ?? []).map((s) => [s.key as string, s.value as string]));
  const text = (key: string) => settings.get(key) ?? "";

  type ImageRow = { storage_path: string; is_primary: boolean; sort_order: number };
  const rooms: Room[] = (check(roomRows) ?? []).map((r) => {
    const images = (r.room_images as ImageRow[])
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
      .map((i) => imageUrl(i.storage_path));
    return {
      id: r.id,
      slug: r.slug,
      number: r.room_number,
      type: r.room_type,
      price: Number(r.price_monthly),
      size: r.size,
      status: r.status as RoomStatus,
      description: r.description,
      facilities: (r.room_facilities as unknown as { facilities: { name: string } }[]).map((f) => f.facilities.name),
      image: images[0],
      images,
    };
  });

  return {
    kos: {
      name: row.name as string,
      description: row.description as string,
      address: row.address as string,
      city: row.city as string,
      whatsapp: row.phone as string,
      email: (row.email ?? "") as string,
      latitude: String(row.latitude ?? ""),
      longitude: String(row.longitude ?? ""),
      mapLink: (row.map_link ?? "") as string,
    },
    rooms,
    facilities: (check(facilityRows) ?? []).map((f) => ({
      name: f.name as string,
      icon: f.icon as string,
      scope: f.scope === "umum" ? "Umum" : "Kamar",
      description: f.description as string,
    })),
    content: {
      heroTitle: text("hero_title"),
      aboutText1: text("about_text_1"),
      aboutText2: text("about_text_2"),
      ctaTitle: text("cta_title"),
      ctaText: text("cta_text"),
      privacy: text("privacy"),
      rules: text("rules"),
      history: text("history"),
      visitingHours: text("visiting_hours"),
    },
    photos: {
      logo: imageUrl(text("logo_image")),
      hero: imageUrl(text("hero_image")),
      about: imageUrl(text("about_image")),
      gallery: (check(imageRows) ?? []).map((g) => ({ label: g.label as string, src: imageUrl(g.storage_path) })),
    },
  };
});

export type Site = NonNullable<Awaited<ReturnType<typeof getSite>>>;

// Dipakai halaman: layout sudah menangani kondisi "belum ada kos"
export async function requireSite(): Promise<Site> {
  const site = await getSite();
  if (!site) throw new Error("Belum ada kos yang dipublikasikan.");
  return site;
}
