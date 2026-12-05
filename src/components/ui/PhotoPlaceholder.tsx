import Image from "next/image";
import { ImageIcon } from "lucide-react";

// Menampilkan foto jika src diisi, selain itu kotak pengganti.
export default function PhotoPlaceholder({ label, src, className = "h-44" }: { label: string; src?: string; className?: string }) {
  if (src)
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt={label} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
      </div>
    );
  return (
    <div role="img" aria-label={label}
      className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-100 to-slate-200 text-brand-700 ${className}`}>
      <ImageIcon className="h-8 w-8" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}
