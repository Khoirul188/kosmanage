// DATA CONTOH (dummy). Website publik sudah memakai Supabase;
// file ini masih dipakai dashboard admin sampai Tahap 4.

export type RoomStatus = "available" | "occupied" | "maintenance";

export type Room = {
  id: string;
  slug: string;
  number: string;
  type: string;
  price: number;
  size: string;
  status: RoomStatus;
  description: string;
  facilities: string[];
  image?: string; // foto utama
  images?: string[];
};

export const kos = {
  name: "Kosan",
  description: "Kos nyaman, bersih, dan aman, dekat kampus serta pusat kota.",
  address: "Jl. Contoh No. 10, Kudus, Jawa Tengah",
  city: "Kudus",
  whatsapp: "6281234567890", // ganti dengan nomor asli, format 62xxx
  email: "halo@kosan.example",
  latitude: "", // contoh: "-6.7845"
  longitude: "", // contoh: "110.8660"
  mapLink: "", // tautan "Bagikan" dari Google Maps
};

export const facilities = [
  { name: "WiFi", icon: "wifi", scope: "Umum", description: "Internet untuk seluruh penghuni." },
  { name: "Parkir Motor", icon: "bike", scope: "Umum", description: "Area parkir beratap." },
  { name: "Dapur Bersama", icon: "utensils", scope: "Umum", description: "Kompor dan wastafel." },
  { name: "CCTV", icon: "cctv", scope: "Umum", description: "Pemantauan area bersama." },
  { name: "AC", icon: "snowflake", scope: "Kamar", description: "Pendingin ruangan." },
  { name: "Kamar Mandi Dalam", icon: "bath", scope: "Kamar", description: "Kamar mandi pribadi." },
];

export const rooms: Room[] = [
  { id: "1", slug: "kamar-a1", number: "A1", type: "Standar", price: 650000, size: "3 x 3 m", status: "available",
    description: "Kamar standar dengan kasur, lemari, dan meja belajar.", facilities: ["WiFi", "Parkir Motor"] },
  { id: "2", slug: "kamar-a2", number: "A2", type: "Standar", price: 650000, size: "3 x 3 m", status: "occupied",
    description: "Kamar standar menghadap taman.", facilities: ["WiFi", "Parkir Motor"] },
  { id: "3", slug: "kamar-b1", number: "B1", type: "Deluxe", price: 950000, size: "3 x 4 m", status: "available",
    description: "Kamar luas dengan kamar mandi dalam.", facilities: ["WiFi", "Kamar Mandi Dalam"] },
  { id: "4", slug: "kamar-b2", number: "B2", type: "Deluxe AC", price: 1250000, size: "3 x 4 m", status: "available",
    description: "Kamar ber-AC dengan kamar mandi dalam.", facilities: ["WiFi", "AC", "Kamar Mandi Dalam"] },
  { id: "5", slug: "kamar-c1", number: "C1", type: "Standar", price: 600000, size: "3 x 3 m", status: "maintenance",
    description: "Sedang dalam perbaikan.", facilities: ["WiFi"] },
];

export const applications = [
  { id: "1", name: "Budi Santoso", phone: "6281111111111", room: "A1", start: "2026-12-10", months: 6, status: "pending", date: "2026-12-03" },
  { id: "2", name: "Siti Aminah", phone: "6282222222222", room: "B1", start: "2027-01-01", months: 12, status: "approved", date: "2026-12-01" },
  { id: "3", name: "Andi Wijaya", phone: "6283333333333", room: "B2", start: "2026-12-15", months: 3, status: "rejected", date: "2026-11-28" },
];

export const tenants = [
  { id: "1", name: "Rina Lestari", phone: "6284444444444", email: "rina@example.com", room: "A2", active: true },
  { id: "2", name: "Dimas Prakoso", phone: "6285555555555", email: "-", room: "-", active: false },
];

export const rentals = [
  { id: "1", tenant: "Rina Lestari", room: "A2", start: "2026-10-01", end: "2027-03-31", price: 650000, months: 6, dueDay: 5, status: "active" },
  { id: "2", tenant: "Dimas Prakoso", room: "B1", start: "2026-03-01", end: "2026-08-31", price: 900000, months: 6, dueDay: 1, status: "completed" },
];

export const payments = [
  { id: "1", code: "PAY-001", tenant: "Rina Lestari", room: "A2", period: "Oktober 2026", date: "2026-10-04", amount: 650000, method: "Transfer Bank", status: "verified" },
  { id: "2", code: "PAY-002", tenant: "Rina Lestari", room: "A2", period: "November 2026", date: "2026-11-05", amount: 650000, method: "E-Wallet", status: "verified" },
  { id: "3", code: "PAY-003", tenant: "Rina Lestari", room: "A2", period: "Desember 2026", date: "2026-12-03", amount: 650000, method: "Transfer Bank", status: "pending_verification" },
];

export const expenses = [
  { id: "1", category: "Listrik", description: "Token listrik area bersama", date: "2026-12-01", amount: 200000 },
  { id: "2", category: "Internet", description: "Tagihan WiFi", date: "2026-12-02", amount: 150000 },
  { id: "3", category: "Perbaikan", description: "Perbaikan keran", date: "2026-11-20", amount: 85000 },
];

// Teks landing page dan halaman kebijakan. Diatur dari menu Pengaturan.
// Pada kebijakan dan aturan, satu baris menjadi satu paragraf atau butir.
export const content = {
  heroTitle: "Kos Nyaman, Harga Terjangkau.",
  aboutText1: "Kosan berlokasi di Kudus dan cocok untuk mahasiswa maupun pekerja yang mencari tempat tinggal bersih dan aman.",
  aboutText2: "Lihat kamar, bandingkan harga, lalu ajukan sewa langsung dari website tanpa perlu membuat akun.",
  ctaTitle: "Temukan Nyamanmu di Kosan",
  ctaText: "Ada pertanyaan soal kamar atau harga? Hubungi pemilik kos langsung.",
  privacy: [
    "Data pada formulir pengajuan (nama, nomor WhatsApp, email, rencana sewa) hanya digunakan untuk memproses pengajuan sewa.",
    "Data hanya dapat diakses oleh pemilik atau admin kos dan tidak ditampilkan kepada pengunjung lain.",
    "Anda dapat meminta perbaikan atau penghapusan data dengan menghubungi pemilik kos.",
  ].join("\n"),
  rules: [
    "Jaga kebersihan kamar dan area bersama.",
    "Tamu wajib melapor kepada pemilik kos.",
    "Pembayaran dilakukan sebelum tanggal jatuh tempo.",
  ].join("\n"),
};

// Foto landing page. Taruh file di folder public/foto lalu isi path-nya,
// contoh: hero: "/foto/hero.jpg". Jika kosong, tampil kotak pengganti.
export const photos = {
  hero: "",
  about: "",
  gallery: [
    { label: "Tampak depan", src: "" },
    { label: "Kamar", src: "" },
    { label: "Dapur", src: "" },
    { label: "Parkiran", src: "" },
  ],
};

// Grafik: bulan berjalan hanya menghitung pembayaran terverifikasi
export const monthly = [
  { month: "Okt", income: 650000, expense: 300000 },
  { month: "Nov", income: 650000, expense: 85000 },
  { month: "Des", income: 0, expense: 350000 },
];
