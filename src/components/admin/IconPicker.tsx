import { iconOptions } from "@/lib/icons";

// Pilihan ikon berbentuk kotak (radio)
export default function IconPicker({ label, value = "other" }: { label: string; value?: string }) {
  return (
    <fieldset className="text-sm">
      <legend className="mb-1 font-medium text-slate-700">{label}</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {Object.entries(iconOptions).map(([key, { label: name, Icon }]) => (
          <label key={key} className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-slate-200 p-2 text-center text-xs has-checked:border-brand-600 has-checked:bg-brand-50 has-focus-visible:ring-2 has-focus-visible:ring-brand-600">
            <input type="radio" name="icon" value={key} defaultChecked={key === value} className="sr-only" />
            <Icon className="h-5 w-5 text-brand-700" />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
