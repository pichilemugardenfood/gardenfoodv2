import Link from "next/link";
import { ShieldCheck, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/layout/BrandMark";
import { SeccionesNav } from "@/components/layout/SeccionesNav";
import { SignOutButton } from "@/components/layout/SignOutButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { createClient } from "@/lib/supabase/server";

/* Sin «Calculadoras»: se sacó de la navegación de visita. Antes de
   registrarse la calculadora entregaba gratis el resultado que la cuenta
   promete, y competía con «Crear cuenta». La ruta sigue existiendo. */
const LINKS_VISITA = [
  { href: "/explorar", label: "Especies" },
  { href: "/pricing", label: "Planes" },
] as const;

function GuestNav() {
  return (
    <nav aria-label="Principal" className="flex items-center gap-1">
      <ul className="hidden items-center md:flex">
        {LINKS_VISITA.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-flex h-10 items-center rounded-full px-3.5 text-[14px] font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
      {/* En móvil solo Especies + Entrar: la marca, dos textos y la píldora
          caben en 360 px sin desbordar. Planes vive en el pie. */}
      <Link
        href="/explorar"
        className="inline-flex h-10 items-center rounded-full px-3 text-[14px] font-medium text-foreground/80 hover:text-foreground md:hidden"
      >
        Especies
      </Link>
      <ThemeToggle />
      <Link
        href="/login"
        className="hidden h-10 items-center rounded-full px-3.5 text-[14px] font-medium text-foreground/80 transition-colors hover:text-foreground sm:inline-flex"
      >
        Entrar
      </Link>
      <Button variant="ink" size="sm" className="h-9 px-4 sm:hidden" render={<Link href="/login" />}>
        Entrar
      </Button>
      <Button variant="ink" size="sm" className="hidden h-9 px-4 sm:inline-flex" render={<Link href="/registro" />}>
        Crear cuenta
      </Button>
    </nav>
  );
}

function UserNav({ esAdmin }: { esAdmin?: boolean }) {
  return (
    <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
      {/* Los 3 botones de sección arrancan en lg (1024). Debajo, la barra
          inferior hace de navegación con los mismos tres. */}
      <SeccionesNav />
      {esAdmin ? (
        <Button variant="ghost" size="sm" className="text-primary" render={<Link href="/admin" />}>
          <ShieldCheck data-icon="inline-start" />
          Admin
        </Button>
      ) : null}
      <Button variant="ghost" size="sm" render={<Link href="/perfil" />} aria-label="Perfil">
        <User data-icon="inline-start" />
        <span className="hidden lg:inline">Perfil</span>
      </Button>
      <ThemeToggle />
      <SignOutButton />
    </nav>
  );
}

export async function TopBar({ esAdmin }: { esAdmin?: boolean }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-6 lg:px-10">
        <Link href="/" className="inline-flex items-center gap-2 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="AgroFrutal, inicio">
          <BrandMark />
          <span className="font-heading text-[17px] font-bold tracking-[-0.03em]">AgroFrutal</span>
        </Link>
        {user ? <UserNav esAdmin={esAdmin} /> : <GuestNav />}
      </div>
    </header>
  );
}
