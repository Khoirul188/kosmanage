// Aturan validasi pengajuan sewa (dijalankan di server)
import { z } from "zod";

export const todayJakarta = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const oneYearAhead = () => `${Number(todayJakarta().slice(0, 4)) + 1}${todayJakarta().slice(4)}`;

export const applicationSchema = z.object({
  roomId: z.guid("Kamar tidak valid."),
  name: z.string().trim().min(2, "Nama lengkap minimal 2 huruf.").max(100, "Nama terlalu panjang."),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s.-]/g, ""))
    .pipe(z.string().regex(/^(\+62|62|0)8\d{7,11}$/, "Nomor WhatsApp tidak valid. Contoh: 081234567890."))
    .transform((v) => v.replace(/^(\+62|62|0)/, "62")), // disimpan dengan awalan 62
  email: z.union([z.literal(""), z.email("Format email tidak valid.").max(150)]),
  start: z.iso
    .date("Tanggal mulai wajib diisi.")
    .refine((d) => d >= todayJakarta(), "Tanggal mulai tidak boleh sebelum hari ini.")
    .refine((d) => d <= oneYearAhead(), "Tanggal mulai maksimal satu tahun ke depan."),
  months: z.coerce.number("Durasi wajib diisi.").int("Durasi harus bilangan bulat.").min(1, "Durasi minimal 1 bulan.").max(60, "Durasi maksimal 60 bulan."),
  note: z.string().trim().max(1000, "Catatan maksimal 1000 karakter."),
});
