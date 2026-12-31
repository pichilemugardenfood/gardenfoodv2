import type { Metadata } from "next";
import { Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { VolverALaApp } from "./VolverALaApp";

export const metadata: Metadata = { title: "Vuelve a la app", robots: { index: false } };

/**
 * Adonde devuelve Mercado Pago a quien pagó desde la app móvil. No dice si el
 * pago resultó: eso lo revisa la app con la sesión de la persona.
 */
export default function VolverDelPago() {
  return (
    <Card className="gap-6 rounded-none bg-transparent py-0 shadow-none ring-0 [--card-spacing:0px]">
      <VolverALaApp />
      <CardHeader className="gap-3">
        <Smartphone className="size-10 text-primary" aria-hidden />
        <CardTitle className="display text-[2.6rem] sm:text-5xl">Vuelve a la app</CardTitle>
        <CardDescription className="text-base leading-relaxed text-foreground">
          Ahí te confirmamos tu plan. Si no se abre sola, toca el botón.
        </CardDescription>
      </CardHeader>
      <Button size="lg" className="min-h-12 w-full" render={<a href="agrofrutal://pago" />}>
        Abrir AgroFrutal
      </Button>
    </Card>
  );
}
