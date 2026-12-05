"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import Field from "@/components/ui/Field";
import type { ActionState, FormAction } from "@/lib/admin/result";
import IconPicker from "./IconPicker";

export type Option = string | { value: string; label: string };

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "tel" | "email" | "url" | "textarea" | "checkboxes" | "icon";
  options?: Option[];
  required?: boolean;
  value?: string;
  checked?: string[];
};

const opt = (o: Option) => (typeof o === "string" ? { value: o, label: o } : o);

// Formulir generik yang mengirim ke server action
export default function ActionForm({ action, fields = [], submit = "Simpan", danger = false, reset = false }: {
  action: FormAction; fields?: FieldDef[]; submit?: string; danger?: boolean; reset?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {} as ActionState);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.ok) return;
    if (reset) form.current?.reset();
    form.current?.closest("dialog")?.close();
  }, [state, reset]);

  // Dikirim lewat onSubmit agar isian tidak terhapus ketika validasi gagal
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  }

  function control(f: FieldDef) {
    const common = { name: f.name, required: f.required, defaultValue: f.value, className: "input" };
    if (f.type === "textarea") return <textarea {...common} rows={4} />;
    if (f.options)
      return (
        <select {...common}>
          {f.options.map(opt).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    return <input {...common} type={f.type ?? "text"} min={f.type === "number" ? 1 : undefined} />;
  }

  return (
    <form ref={form} onSubmit={send} className="space-y-3 text-left">
      {fields.map((f) =>
        f.type === "icon" ? (
          <IconPicker key={f.name} label={f.label} value={f.value} />
        ) : f.type === "checkboxes" ? (
          <fieldset key={f.name} className="text-sm">
            <legend className="mb-1 font-medium text-slate-700">{f.label}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {f.options?.map(opt).map((o) => (
                <label key={o.value} className="flex items-center gap-2">
                  <input type="checkbox" name={f.name} value={o.value} defaultChecked={f.checked?.includes(o.value)} /> {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <Field key={f.name} label={f.label}>{control(f)}</Field>
        ),
      )}
      <button disabled={pending} className={`${danger ? "btn-danger" : "btn-primary"} w-full disabled:opacity-60`}>
        {pending ? "Memproses..." : submit}
      </button>
      {state.message && (
        <p role={state.ok ? "status" : "alert"} className={`text-sm whitespace-normal ${state.ok ? "text-brand-700" : "text-red-700"}`}>{state.message}</p>
      )}
    </form>
  );
}
