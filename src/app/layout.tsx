import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KosManage", template: "%s | KosManage" },
  description: "Informasi kos, daftar kamar, harga, dan pengajuan sewa online.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
