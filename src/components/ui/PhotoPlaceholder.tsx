import { ImageIcon } from "lucide-react";

// Pengganti foto sementara. Nanti diganti <Image> dari Supabase Storage.
export default function PhotoPlaceholder({ label, className = "h-44" }: { label: string; className?: string }) {
  return (
    <div role="img" aria-label={label}
      className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-100 to-slate-200 text-brand-700 ${className}`}>
      <ImageIcon className="h-8 w-8" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}
