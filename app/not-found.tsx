import type { Metadata } from "next";
import Link from "next/link";

import { BrandMark } from "@/components/layout/BrandMark";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

export default function NoEncontrada() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-start justify-center gap-6 px-6 py-16">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium">
        <BrandMark className="size-7" />
        AgroFrutal
      </Link>
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">Error 404</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">Esta página no existe</h1>
        <p className="text-muted-foreground text-pretty">
          Puede que la dirección esté mal escrita o que la página se haya movido. Desde aquí puedes
          volver al inicio o buscar tu frutal en el catálogo.
        </p>
      </div>
      <nav aria-label="Dónde seguir" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
        <Link href="/" className="underline underline-offset-4 hover:no-underline">
          Ir al inicio
        </Link>
        <Link href="/explorar" className="underline underline-offset-4 hover:no-underline">
          Ver los 30 frutales
        </Link>
        <Link href="/pricing" className="underline underline-offset-4 hover:no-underline">
          Planes y precios
        </Link>
      </nav>
    </main>
  );
}
