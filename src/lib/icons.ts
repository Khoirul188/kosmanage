// Daftar ikon fasilitas. Nama kunci inilah yang disimpan di data.
import { Bath, Bed, Bike, Car, Cctv, Droplets, KeyRound, Refrigerator, ShieldCheck, Snowflake, Sparkles, Tv, Utensils, WashingMachine, Wifi } from "lucide-react";

export const iconOptions = {
  wifi: { label: "WiFi", Icon: Wifi },
  bike: { label: "Parkir motor", Icon: Bike },
  car: { label: "Parkir mobil", Icon: Car },
  utensils: { label: "Dapur", Icon: Utensils },
  cctv: { label: "CCTV", Icon: Cctv },
  shield: { label: "Keamanan", Icon: ShieldCheck },
  key: { label: "Kunci", Icon: KeyRound },
  snowflake: { label: "AC", Icon: Snowflake },
  tv: { label: "TV", Icon: Tv },
  bed: { label: "Kasur", Icon: Bed },
  bath: { label: "Kamar mandi", Icon: Bath },
  water: { label: "Air", Icon: Droplets },
  fridge: { label: "Kulkas", Icon: Refrigerator },
  laundry: { label: "Mesin cuci", Icon: WashingMachine },
  other: { label: "Lainnya", Icon: Sparkles },
};

export const facilityIcon = (name: string) => (iconOptions[name as keyof typeof iconOptions] ?? iconOptions.other).Icon;
