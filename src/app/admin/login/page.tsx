"use client";

import { useRouter } from "next/navigation";
import Field from "@/components/ui/Field";

export default function LoginPage() {
  const router = useRouter();
  return (
    <main className="theme-admin flex min-h-screen items-center justify-center bg-brand-900 p-4">
      <form className="card w-full max-w-sm space-y-4 p-6"
        onSubmit={(e) => { e.preventDefault(); router.push("/admin/dashboard"); }}>
        <h1 className="text-2xl font-bold">Login Admin</h1>
        <p className="rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800">
          Mode tampilan: belum ada autentikasi. Isi apa saja untuk masuk.
        </p>
        <Field label="Email"><input type="email" required className="input" /></Field>
        <Field label="Kata sandi"><input type="password" required className="input" /></Field>
        <button className="btn-primary w-full">Masuk</button>
      </form>
    </main>
  );
}