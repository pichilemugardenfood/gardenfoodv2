import Image from "next/image";
import Link from "next/link";

import { BrandMark } from "@/components/layout/BrandMark";
import { comunasCatalogo } from "@/lib/agronomy/base";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  await asegurarBaseAgro();
  return (
    <div className="flex min-h-screen flex-col bg-background lg:h-screen lg:overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[1fr_1fr]">
        {/* Izquierda (solo desktop): el sobre del duraznero a gran escala. */}
        <div className="relative hidden min-h-0 flex-col overflow-hidden bg-stage p-10 lg:flex xl:p-14">
          <Link href="/" className="relative z-10 inline-flex items-center gap-2 self-start">
            <BrandMark className="bg-background" />
            <span className="font-heading text-[17px] font-bold tracking-[-0.03em]">AgroFrutal</span>
          </Link>

          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            <Image
              src="/frutas/duraznero.webp"
              alt=""
              width={720}
              height={720}
              loading="eager"
              className="h-auto max-h-[62vh] w-auto max-w-[78%] object-contain mix-blend-multiply"
            />
          </div>

          <div className="relative z-10">
            <p className="display max-w-[11ch] text-6xl xl:text-7xl">Tu huerto, con rigor chileno.</p>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-foreground/70">
              {comunasCatalogo().length} comunas en 20 zonas agroclimáticas. Poda, riego y fertilización a la medida de la tuya.
            </p>
          </div>
        </div>

        {/* Derecha: formulario. Scroll interno si hace falta. */}
        <div className="flex min-h-0 flex-1 flex-col bg-background">
          <div className="relative flex h-20 items-center overflow-hidden bg-stage px-4 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <BrandMark />
              <span className="font-heading text-[17px] font-bold tracking-[-0.03em]">AgroFrutal</span>
            </Link>
            <Image src="/frutas/duraznero.webp" alt="" width={120} height={120} loading="eager" className="pointer-events-none absolute -right-3 -bottom-6 size-[104px] mix-blend-multiply dark:mix-blend-normal" />
          </div>

          <div className="flex min-h-0 flex-1 overflow-y-auto px-4 pt-8 pb-10 sm:p-8 lg:p-12">
            <div className="mx-auto w-full max-w-[420px] lg:my-auto">{children}</div>
          </div>

          <footer className="border-t border-border px-4 py-4 text-[12px] leading-relaxed text-muted-foreground sm:px-8">
            Al continuar aceptas los{" "}
            <Link href="/legal/terminos" className="underline hover:text-foreground">términos</Link> y la{" "}
            <Link href="/legal/privacidad" className="underline hover:text-foreground">política de privacidad</Link>. Tu comuna solo se usa para personalizar tu calendario.
          </footer>
        </div>
      </div>
    </div>
  );
}
