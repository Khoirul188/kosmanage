"use client";

import { useState } from "react";
import Field from "@/components/ui/Field";

export type FieldDef = { label: string; type?: string; options?: string[]; required?: boolean; value?: string };

// Formulir generik untuk tahap tampilan. Belum menyimpan data.
export default function DemoForm({ fields, submit = "Simpan", children }: {
  fields: FieldDef[]; submit?: string; children?: React.ReactNode;
}) {
  const [done, setDone] = useState(false);
  return (
    <form className="space-y-3 text-left" onSubmit={(e) => { e.preventDefault(); setDone(true); }} onChange={() => setDone(false)}>
      {fields.map((f) => (
        <Field key={f.label} label={f.label}>
          {f.options ? (
            <select className="input" required={f.required} defaultValue={f.value}>
              {f.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <textarea className="input" rows={3} required={f.required} defaultValue={f.value} />
          ) : (
            <input className="input" type={f.type ?? "text"} required={f.required} defaultValue={f.value}
              min={f.type === "number" ? 1 : undefined} />
          )}
        </Field>
      ))}
      {children}
      <button className="btn-primary w-full">{submit}</button>
      {done && <p role="status" className="text-sm text-brand-700">Simulasi berhasil. Penyimpanan aktif setelah database terhubung.</p>}
    </form>
  );
}
