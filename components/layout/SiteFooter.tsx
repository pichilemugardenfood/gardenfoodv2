import Link from "next/link";

import { BrandMark } from "@/components/layout/BrandMark";
import { cn } from "@/lib/utils";

const COLUMNAS = [
  {
    titulo: "AgroFrutal",
    links: [
      { href: "/explorar", label: "Especies" },
      { href: "/calculadoras", label: "Calculadoras" },
      { href: "/pricing", label: "Planes" },
    ],
  },
  {
    titulo: "Tu cuenta",
    links: [
      { href: "/registro", label: "Crear cuenta gratis" },
      { href: "/login", label: "Entrar" },
    ],
  },
  {
    titulo: "Legal",
    links: [
      { href: "/legal/terminos", label: "Términos" },
      { href: "/legal/privacidad", label: "Privacidad" },
      { href: "/legal/cookies", label: "Cookies" },
      { href: "/legal/creditos", label: "Créditos de fotos" },
    ],
  },
] as const;

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("bg-stage text-foreground", className)}>
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="flex flex-col gap-3">
            <Link href="/" className="inline-flex items-center gap-2 self-start">
              <BrandMark className="bg-background" />
              <span className="font-heading text-[17px] font-bold tracking-[-0.03em]">AgroFrutal</span>
            </Link>
            <p className="max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">
              Huertos frutales informados, comuna por comuna, de Arica a Punta Arenas.
            </p>
          </div>
          {COLUMNAS.map((col) => (
            <nav key={col.titulo} aria-label={col.titulo} className="flex flex-col gap-2">
              <p className="text-[13px] font-semibold">{col.titulo}</p>
              <ul className="flex flex-col">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-9 items-center text-[14px] text-muted-foreground transition-colors hover:text-foreground">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 text-[12px] text-muted-foreground">
          © {new Date().getFullYear()} AgroFrutal by GardenFood · Chile
        </p>
      </div>
    </footer>
  );
}
