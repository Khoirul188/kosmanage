import type { Metadata } from "next";
import { requireSite } from "@/lib/public-data";

export const metadata: Metadata = { title: "Peraturan & Kebijakan" };

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

export default async function PrivacyPage() {
  const { content } = await requireSite();
  const rules = lines(content.rules);
  return (
    <div className="container-page max-w-3xl space-y-4 py-12">
      <h1 className="text-3xl font-bold text-brand-900">Kebijakan Privasi</h1>
      {lines(content.privacy).map((l) => <p key={l}>{l}</p>)}
      {rules.length > 0 && (
        <>
          <h2 className="pt-4 text-2xl font-bold text-brand-900">Peraturan Kos</h2>
          <ul className="list-disc space-y-1 pl-5">{rules.map((l) => <li key={l}>{l}</li>)}</ul>
        </>
      )}
    </div>
  );
}
