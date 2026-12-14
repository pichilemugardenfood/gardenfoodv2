import { AlertTriangle, Sun } from "lucide-react";

import { AhoraClima } from "@/components/huerto/AhoraClima";
import { AlertasClimaticas } from "@/components/huerto/AlertasClimaticas";
import { BloqueRiego } from "@/components/huerto/BloqueRiego";
import { GraficoTemperatura } from "@/components/huerto/GraficoTemperatura";
import { TiraPronostico } from "@/components/huerto/TiraPronostico";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { resumenAlertas } from "@/lib/climate/alertas";
import { ATRIBUCION, ATRIBUCION_URL, type climaDePerfil } from "@/lib/climate/pronostico";
import { riegoDeSemana } from "@/lib/climate/riego";

type Clima = Awaited<ReturnType<typeof climaDePerfil>>;

/**
 * Clima del huerto: ahora, curva por hora, 7 días, riego y avisos.
 * Vivía como pestaña en Mi huerto; ahora es Agenda › Clima del huerto, porque
 * lo que hace el clima es decidir qué toca hacer y cuándo.
 */
export function PanelClima({ clima, comuna }: { clima: Clima; comuna: string | null }) {
  const alertas = clima?.alertas ?? [];
  /* Déficit hídrico por día. Sale del ET₀ de la misma respuesta del pronóstico,
     sin llamada extra. Vacío si no hay pronóstico. */
  const diasRiego = clima?.pronostico?.dias?.length ? riegoDeSemana(clima.pronostico.dias) : [];

  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3">
            <span className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-ink text-ink-foreground sm:inline-flex">
              <AlertTriangle className="size-4" />
            </span>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-base">Próximos 7 días — {clima?.zonaNombre ?? "sin zona"}</CardTitle>
              <CardDescription className="text-xs">
                {clima?.fuente === "pronostico"
                  ? clima.sinComuna
                    ? `Sin comuna en tu perfil: pronóstico del centro de ${clima.zonaNombre}`
                    : `Pronóstico para ${comuna ?? "tu comuna"}${clima.puntoAproximado ? " (aprox. por zona)" : ""}`
                  : "Sin pronóstico disponible: promedios de la zona, no pronóstico"}
              </CardDescription>
            </div>
          </div>
          <Badge variant={alertas.length > 0 ? "destructive" : "outline"} className="rounded-full">
            {resumenAlertas(alertas)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {clima?.pronostico?.actual ? (
          <AhoraClima actual={clima.pronostico.actual} hoy={clima.pronostico.dias[0]} />
        ) : null}

        {clima?.pronostico?.horas?.length ? (
          <GraficoTemperatura horas={clima.pronostico.horas} umbral={clima.umbralHelada} />
        ) : null}

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-medium text-muted-foreground">Los próximos 7 días</span>
          <TiraPronostico dias={clima?.pronostico?.dias ?? []} />
        </div>

        {diasRiego.length ? <BloqueRiego dias={diasRiego} /> : null}

        {alertas.length === 0 ? (
          <Alert className="rounded-xl border-dashed bg-muted/20">
            <Sun aria-hidden />
            <AlertTitle>Nada que alertar en los próximos días</AlertTitle>
            <AlertDescription>
              {clima?.fuente === "pronostico"
                ? "Ningún día del pronóstico llega a los umbrales de helada, lluvia o calor. Buen momento para riego y poda."
                : "Sin pronóstico y sin alerta estacional para tu zona este mes."}
            </AlertDescription>
          </Alert>
        ) : (
          <AlertasClimaticas alertas={alertas} />
        )}

        {/* Atribución obligatoria: los datos de MET Norway son CC BY 4.0. */}
        {clima?.fuente === "pronostico" ? (
          <p className="border-t pt-2.5 text-[11px] text-muted-foreground">
            Pronóstico:{" "}
            <a
              href={ATRIBUCION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              {ATRIBUCION}
            </a>{" "}
            (CC BY 4.0) · evapotranspiración estimada por AgroFrutal
            {clima.puntoAproximado ? " · punto aproximado por zona" : ""}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
