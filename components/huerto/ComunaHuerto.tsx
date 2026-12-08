"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { toast } from "sonner";

import { comunaMasCercana, comunasCercanas } from "@/lib/agronomy/centroides";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { fijarComunaHuerto } from "@/lib/huerto/huertos";

const AUTOMATICA = "";

/**
 * Comuna del huerto activo, corregible.
 *
 * La zona de un huerto sale del centroide de comuna más cercano a su polígono,
 * y en los bordes eso puede elegir la vecina (y otra zona). Como la zona decide
 * qué se puede plantar, el usuario puede fijar la correcta entre las comunas
 * cercanas. El servidor valida lo mismo: solo comunas vecinas al polígono.
 */
export function ComunaHuerto({
  huertoId,
  centro,
}: {
  huertoId: string;
  centro: { lat: number; lng: number; comuna?: string | null };
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [aviso, setAviso] = useState<string | null>(null);
  const automatica = useMemo(() => comunaMasCercana(centro), [centro]);
  const vecinas = useMemo(() => comunasCercanas(centro, 6), [centro]);
  const fijada = centro.comuna ?? null;
  const efectiva = fijada ?? automatica;

  const cambiar = (valor: string) => {
    const comuna = valor === AUTOMATICA ? null : valor;
    startTransition(async () => {
      const r = await fijarComunaHuerto(huertoId, comuna);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      const nombres = r.especiesNoAptas.map((e) => getEspeciePorDbKey(e)?.nombre ?? e);
      setAviso(
        nombres.length > 0
          ? `En ${comuna ?? automatica} no son aptas: ${nombres.join(", ")}. Siguen en el huerto, pero no podrás agregar más.`
          : null,
      );
      router.refresh();
    });
  };

  if (!efectiva) return null;
  return (
    <span className="flex flex-col gap-1">
      <label
        className="inline-flex items-center gap-1.5 rounded-full border bg-card py-0.5 pr-1 pl-2.5 text-xs text-muted-foreground"
        title="La zona de cada huerto decide qué especies se pueden plantar en él. Si el huerto queda en el borde entre dos comunas, elige la correcta."
      >
        <MapPin className="size-3.5" aria-hidden />
        Comuna del huerto
        <select
          value={fijada && fijada !== automatica ? fijada : AUTOMATICA}
          disabled={pendiente}
          onChange={(e) => cambiar(e.target.value)}
          className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground disabled:opacity-60"
        >
          <option value={AUTOMATICA}>{automatica} (según el mapa)</option>
          {vecinas
            .filter((c) => c !== automatica)
            .map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
        </select>
      </label>
      {aviso ? (
        <span role="status" className="text-xs text-destructive">
          {aviso}
        </span>
      ) : null}
    </span>
  );
}
