"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";

// Dialog memakai elemen <dialog> bawaan browser (Esc otomatis menutup)
export default function Modal({ label, title, triggerClass = "btn-primary", children }: {
  label: string; title: string; triggerClass?: string; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [version, setVersion] = useState(0);
  return (
    <>
      <button type="button" className={triggerClass} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} onClose={() => setVersion((v) => v + 1)} className="m-auto w-[calc(100%-2rem)] max-w-lg whitespace-normal rounded-xl p-0 backdrop:bg-black/50">
        <div key={version} className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{title}</h2>
            <button type="button" aria-label="Tutup" onClick={() => ref.current?.close()}><X /></button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
