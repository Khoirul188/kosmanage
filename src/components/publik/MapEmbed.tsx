import { requireSite } from "@/lib/public-data";

export default async function MapEmbed() {
  const { kos } = await requireSite();
  // Koordinat dipakai jika lengkap, selain itu alamat
  const place = kos.latitude && kos.longitude ? `${kos.latitude},${kos.longitude}` : kos.address;
  return (
    <div className="space-y-3">
      <iframe title="Peta lokasi kos" loading="lazy" className="card h-80 w-full"
        src={`https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`} />
      {kos.mapLink && (
        <a href={kos.mapLink} target="_blank" rel="noreferrer" className="btn-outline">Buka di Google Maps</a>
      )}
    </div>
  );
}
