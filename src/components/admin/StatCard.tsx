import type { LucideIcon } from "lucide-react";

const tones = {
  blue: "bg-blue-500",
  green: "bg-green-500",
  purple: "bg-purple-500",
  orange: "bg-orange-500",
};

// icon, note, dan tone bersifat opsional agar halaman Laporan tetap bisa memakai kartu ini
export default function StatCard({ label, value, note, icon: Icon, tone = "blue" }: {
  label: string; value: React.ReactNode; note?: string; icon?: LucideIcon; tone?: keyof typeof tones;
}) {
  return (
    <div className="card flex items-center justify-between gap-3 p-5 shadow-md">
      <div className="min-w-0">
        <p className="text-sm text-slate-600">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {note && <p className="mt-1 text-xs font-medium text-slate-500">{note}</p>}
      </div>
      {Icon && (
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  );
}