import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, History, ScrollText } from "lucide-react";
import PhotoPlaceholder from "@/components/ui/PhotoPlaceholder";
import { requireSite } from "@/lib/public-data";
import { waLink } from "@/lib/format";

export const metadata: Metadata = { title: "Tentang" };

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

function Block({ icon: Icon, title, children }: { icon: typeof History; title: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-3 p-6">
      <h2 className="flex items-center gap-2 text-xl font-bold text-brand-900">
        <Icon className="h-5 w-5 text-brand-600" /> {title}
      </h2>
      {children}
    </section>
  );
}

export default async function AboutPage() {
  const { kos, content, photos } = await requireSite();
  const history = lines(content.history);
  const hours = lines(content.visitingHours);
  const rules = lines(content.rules);

  return (
    <div className="container-page space-y-8 py-12">
      <div className="grid overflow-hidden rounded-3xl bg-brand-50 md:grid-cols-2">
        <PhotoPlaceholder label="Foto suasana kos" src={photos.about} className="min-h-64" />
        <div className="space-y-4 p-8 md:p-12">
          <h1 className="text-3xl font-bold text-brand-900">Tentang {kos.name}</h1>
          <p className="text-slate-600">{content.aboutText1}</p>
          {content.aboutText2 && <p className="text-slate-600">{content.aboutText2}</p>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {history.length > 0 && (
          <Block icon={History} title="Sejarah Kos">
            {history.map((l) => <p key={l} className="text-slate-600">{l}</p>)}
          </Block>
        )}
        {hours.length > 0 && (
          <Block icon={CalendarClock} title="Jam Kunjungan">
            <ul className="space-y-1 text-slate-600">{hours.map((l) => <li key={l}>{l}</li>)}</ul>
          </Block>
        )}
      </div>

      {rules.length > 0 && (
        <Block icon={ScrollText} title="Peraturan Kos">
          <ol className="list-decimal space-y-1.5 pl-5 text-slate-600">{rules.map((l) => <li key={l}>{l}</li>)}</ol>
          <p className="pt-2 text-sm text-slate-500">
            Penggunaan data pengajuan dijelaskan di <Link href="/kebijakan-privasi" className="text-brand-600 underline">kebijakan privasi</Link>.
          </p>
        </Block>
      )}

      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="font-semibold text-brand-900">Ada pertanyaan sebelum menyewa?</p>
        <div className="flex gap-3">
          <Link href="/kamar" className="btn-outline">Lihat Kamar</Link>
          <a href={waLink(kos.whatsapp)} target="_blank" rel="noreferrer" className="btn-primary">Hubungi via WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
