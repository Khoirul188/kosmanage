import { kos } from "@/lib/data";

export default function MapEmbed() {
  return (
    <iframe title="Peta lokasi kos" loading="lazy" className="card h-80 w-full"
      src={`https://maps.google.com/maps?q=${encodeURIComponent(kos.address)}&output=embed`} />
  );
}
