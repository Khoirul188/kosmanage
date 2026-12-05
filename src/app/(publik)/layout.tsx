import "@fontsource-variable/plus-jakarta-sans";
import type { Metadata } from "next";
import { connection } from "next/server";
import Navbar from "@/components/publik/Navbar";
import Footer from "@/components/publik/Footer";
import { getSite } from "@/lib/public-data";

export async function generateMetadata(): Promise<Metadata> {
  await connection(); // di luar catch agar Next tahu halaman ini dinamis
  const site = await getSite().catch(() => null);
  const name = site?.kos.name ?? "Kosan";
  return {
    title: { absolute: name, template: `%s | ${name}` },
    description: site?.kos.description,
  };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  await connection();
  // Jika database bermasalah, halaman anak akan menampilkan error.tsx
  const site = await getSite().catch(() => undefined);

  return (
    <div className="bg-white font-['Plus_Jakarta_Sans_Variable',system-ui,sans-serif]">
      {site && <Navbar name={site.kos.name} whatsapp={site.kos.whatsapp} logo={site.photos.logo} />}
      <main className="min-h-[60vh]">
        {site === null ? <p className="container-page py-24 text-center">Website sedang disiapkan.</p> : children}
      </main>
      {site && <Footer kos={site.kos} logo={site.photos.logo} />}
    </div>
  );
}
