"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import Field from "@/components/ui/Field";
import type { ActionState, FormAction } from "@/lib/admin/result";
import { createClient } from "@/lib/supabase/client";
import IconPicker from "./IconPicker";
import PasswordInput from "./PasswordInput";
import ProofUpload, { IMAGE_TYPES } from "./ProofUpload";

export type Option = string | { value: string; label: string };

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "tel" | "email" | "url" | "textarea" | "checkboxes" | "icon" | "checkbox" | "file" | "password";
  bucket?: "private-payment-proofs" | "private-expense-receipts"; // untuk type "file"
  options?: Option[];
  required?: boolean;
  value?: string;
  checked?: string[];
  autoComplete?: string;
};

const opt = (o: Option) => (typeof o === "string" ? { value: o, label: o } : o);

// Jika formulir berisi file, unggah dulu ke bucket privat lalu kirim alamatnya.
// File dihapus lagi apabila server menolak isian.
function withUpload(action: FormAction, bucket?: FieldDef["bucket"]): FormAction {
  if (!bucket) return action;
  return async (previous, data) => {
    const file = data.get("file");
    data.delete("file");
    if (!(file instanceof File) || file.size === 0) return action(previous, data);

    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { message: "File harus JPG, PNG, atau WebP." };
    const storage = createClient().storage.from(bucket);
    const path = `${bucket === "private-payment-proofs" ? "proof" : "receipt"}/${crypto.randomUUID()}.${ext}`;
    const upload = await storage.upload(path, file, { contentType: file.type });
    if (upload.error) return { message: "Unggah gambar gagal. Periksa koneksi dan ukuran file." };

    data.set("file_path", path);
    const result = await action(previous, data);
    if (!result.ok) await storage.remove([path]);
    return result;
  };
}

// Formulir generik yang mengirim ke server action
export default function ActionForm({ action, fields = [], submit = "Simpan", danger = false, reset = false }: {
  action: FormAction; fields?: FieldDef[]; submit?: string; danger?: boolean; reset?: boolean;
}) {
  const bucket = fields.find((f) => f.type === "file")?.bucket;
  const [state, dispatch, pending] = useActionState(withUpload(action, bucket), {} as ActionState);
  const form = useRef<HTMLFormElement>(null);

  // Setelah berhasil: kosongkan isian (jika diminta) dan tutup dialog tempat formulir ini berada.
  // Formulir di luar dialog (Data Kos, Pengaturan) tidak terpengaruh.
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
    if (f.type === "password") return <PasswordInput name={f.name} required={f.required} autoComplete={f.autoComplete} />;
    if (f.type === "textarea") return <textarea {...common} rows={4} />;
    if (f.options)
      return (
        <select {...common}>
          {f.options.map(opt).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    return <input {...common} type={f.type ?? "text"} min={f.type === "number" ? 1 : undefined} autoComplete={f.autoComplete} />;
  }

  return (
    <form ref={form} onSubmit={send} className="space-y-3 text-left">
      {fields.map((f) =>
        f.type === "file" ? (
          <ProofUpload key={f.name} label={f.label} />
        ) : f.type === "checkbox" ? (
          <label key={f.name} className="flex items-start gap-2 text-sm">
            <input type="checkbox" name={f.name} className="mt-1" /> {f.label}
          </label>
        ) : f.type === "icon" ? (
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
