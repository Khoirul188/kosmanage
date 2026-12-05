"use client";

import { useState } from "react";
import Field from "@/components/ui/Field";
import IconPicker from "./IconPicker";

export type FieldDef = {
  label: string;
  type?: string; // text, number, date, textarea, file, checkboxes, icon, dll.
  options?: string[];
  required?: boolean;
  value?: string;
  checked?: string[]; // pilihan yang sudah dicentang (type "checkboxes")
};

// Formulir generik untuk tahap tampilan. Belum menyimpan data.
export default function DemoForm({ fields, submit = "Simpan", danger = false, children }: {
  fields: FieldDef[]; submit?: string; danger?: boolean; children?: React.ReactNode;
}) {
  const [done, setDone] = useState(false);

  function control(f: FieldDef) {
    if (f.type === "textarea") return <textarea className="input" rows={3} required={f.required} defaultValue={f.value} />;
    if (f.type === "file") return <input className="input" type="file" accept="image/jpeg,image/png,image/webp" multiple required={f.required} />;
    if (f.options)
      return (
        <select className="input" required={f.required} defaultValue={f.value}>
          {f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    return (
      <input className="input" type={f.type ?? "text"} required={f.required} defaultValue={f.value}
        min={f.type === "number" ? 1 : undefined} />
    );
  }

  return (
    <form className="space-y-3 text-left" onSubmit={(e) => { e.preventDefault(); setDone(true); }} onChange={() => setDone(false)}>
      {fields.map((f) =>
        f.type === "icon" ? (
          <IconPicker key={f.label} label={f.label} value={f.value} />
        ) : f.type === "checkboxes" ? (
          <fieldset key={f.label} className="text-sm">
            <legend className="mb-1 font-medium text-slate-700">{f.label}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {f.options?.map((o) => (
                <label key={o} className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked={f.checked?.includes(o)} /> {o}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <Field key={f.label} label={f.label}>{control(f)}</Field>
        ),
      )}
      {children}
      <button className={`${danger ? "btn-danger" : "btn-primary"} w-full`}>{submit}</button>
      {done && <p role="status" className="text-sm text-brand-700">Simulasi berhasil. Penyimpanan aktif setelah database terhubung.</p>}
    </form>
  );
}
