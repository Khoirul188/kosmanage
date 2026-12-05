"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const field = "w-full rounded-md border border-slate-200 px-4 py-3.5 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

export default function LoginPage() {
  const router = useRouter();
  const [help, setHelp] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-600 p-4">
      <form className="w-full max-w-sm space-y-5 rounded-lg bg-white p-8 shadow-xl"
        onSubmit={(e) => { e.preventDefault(); router.push("/admin/dashboard"); }}>
        <div className="flex flex-col items-center gap-3">
          <Image src="/logo-kosan.svg" alt="Logo Kosan" width={148} height={44} loading="eager" unoptimized />
          <h1 className="text-3xl font-medium">Login</h1>
        </div>
        <input type="email" required autoComplete="email" aria-label="Email" placeholder="Masukkan email" className={field} />
        <input type="password" required autoComplete="current-password" aria-label="Kata sandi" placeholder="Masukkan kata sandi" className={field} />
        <button type="button" onClick={() => setHelp(!help)} aria-expanded={help} className="cursor-pointer text-sm text-brand-600 hover:underline">
          Lupa kata sandi?
        </button>
        {help && <p className="text-xs text-slate-600">Atur ulang kata sandi lewat email akan aktif setelah autentikasi terhubung.</p>}
        <button className="btn-primary w-full rounded-md py-3.5 text-base">Login</button>
        <p className="text-center text-sm">
          Bukan admin? <Link href="/" className="text-brand-600 hover:underline">Kembali ke beranda</Link>
        </p>
        <p className="rounded-md bg-yellow-50 p-2 text-center text-xs text-yellow-800">Mode tampilan: isi apa saja untuk masuk.</p>
      </form>
    </main>
  );
}
