"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = { name: string; required?: boolean; autoComplete?: string };

export default function PasswordInput({ name, required, autoComplete }: Props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input name={name} required={required} autoComplete={autoComplete} type={show ? "text" : "password"} className="input pr-12" />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        aria-pressed={show}
        className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center text-slate-500 hover:text-brand-600"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}
