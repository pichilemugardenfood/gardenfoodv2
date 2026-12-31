import type { Metadata } from "next";
import { CheckCircle2, Clock } from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Vuelve a la app", robots: { index: false } };

/**
 * Adonde llega el enlace del correo cuando la cuenta se creó en la app móvil.
 * Supabase ya confirmó el correo antes de redirigir aquí; la sesión se inicia
 * en la app, así que esta página no toca cookies ni el código que trae el
 * enlace.
 */
export default async function ConfirmarDesdeLaApp({ searchParams }: PageProps<"/auth/confirm/app">) {
  const vencido = Boolean((await searchParams).error);
  const Icono = vencido ? Clock : CheckCircle2;
  return (
    <Card className="gap-6 rounded-none bg-transparent py-0 shadow-none ring-0 [--card-spacing:0px]">
      <CardHeader className="gap-3">
        <Icono className="size-10 text-primary" aria-hidden />
        <CardTitle className="display text-[2.6rem] sm:text-5xl">{vencido ? "Ese enlace ya venció" : "¡Cuenta lista!"}</CardTitle>
        <CardDescription className="text-base leading-relaxed text-foreground">
          {vencido
            ? "Vuelve a la app AgroFrutal y toca «Mandar el correo de nuevo». Si ya lo habías abierto antes, entra con tu correo y contraseña."
            : "Ya puedes cerrar esta página y volver a la app AgroFrutal. Tu huerto te espera."}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
