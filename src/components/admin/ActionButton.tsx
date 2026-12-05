"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "@/lib/admin/result";

// Satu tombol yang menjalankan server action (hapus, arsipkan, jadikan utama)
export default function ActionButton({ action, label, className = "btn-outline", confirm }: {
  action: () => Promise<ActionState>; label: string; className?: string; confirm?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function click() {
    if (confirm && !window.confirm(confirm)) return;
    start(async () => {
      const result = await action();
      setError(result.ok ? "" : (result.message ?? "Gagal."));
    });
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <button type="button" onClick={click} disabled={pending} className={`${className} disabled:opacity-60`}>
        {pending ? "Memproses..." : label}
      </button>
      {error && <span role="alert" className="max-w-xs whitespace-normal text-xs text-red-700">{error}</span>}
    </span>
  );
}
