import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ESPECIES } from "@/lib/agronomy";
import type { AptitudEspecie } from "@/lib/agronomy/aptitud";
import { EtiquetaEspecieAptitud } from "@/components/huerto/AptitudEspecie";
import { Check, Lock } from "lucide-react";
import { bloqueoDeEspecie, type CupoEspecies } from "@/lib/planes/logica";
import { cn } from "@/lib/utils";

/**
 * Selector de especie para plantar, fuera del mapa.
 *
 * Antes vivía dentro de la barra condicional «Agregando», con `w-32 min-h-9`
 * (~128×36 px): un control de 36 px de alto en una pantalla donde el usuario va
 * a tocar el mapa con el dedo. WCAG 2.2 pide 24 px como mínimo absoluto y la
 * propia guía del repo pide 48; el selector grande es de 48.
 *
 * Vive acá y no dentro del mapa por dos razones:
 *
 * - Aparece SIEMPRE, no solo mientras se está agregando. Elegir la especie es la
 *   decisión previa a plantar; pedirla en el momento de tocar el terreno obliga a
 *   volver atrás con la mano llena de tierra.
 * - Es el control que decide qué se planta. Ocultarlo detrás de un modo «Agregar
 *   árboles» lo convierte en algo que hay que descubrir.
 *
 * Recibe la especie activa y su setter como props en vez de leer estado propio:
 * el estado vive en `WorkbenchModular`, que es quien sabe si hay huertos y quién
 * puede plantar. Duplicarlo acá haría que los dos se desincronicen.
 */
export function SelectorEspecie({
  valor,
  onChange,
  deshabilitado = false,
  className = "",
  aptitud,
  cupo,
}: {
  /** Aptitud por zona: las «no» salen deshabilitadas con su razón. */
  aptitud?: (dbKey: string) => AptitudEspecie;
  /**
   * Cupo de especies del plan. Las ya elegidas van primero; con el cupo
   * completo, el resto sale deshabilitado.
   */
  cupo?: CupoEspecies;
  /** `dbKey` de la especie activa. */
  valor: string | null;
  onChange: (dbKey: string | null) => void;
  /** `true` mientras no hay huerto que plantar. */
  deshabilitado?: boolean;
  className?: string;
}) {
  const conCupo = cupo && (cupo.limite !== null || cupo.soloFaciles) ? cupo : null;
  // Primero las suyas, luego las que puede elegir y al final las cerradas.
  const orden = (dbKey: string) =>
    !conCupo ? 0 : conCupo.elegidas.includes(dbKey) ? 0 : bloqueoDeEspecie(dbKey, conCupo) === null ? 1 : 2;
  const especies = [...ESPECIES].sort((a, b) => orden(a.dbKey) - orden(b.dbKey));
  const nombreDe = (key: string | null) =>
    especies.find((e) => e.dbKey === key)?.nombre ?? "Elige especie…";

  return (
    <Select
      // Base UI decide en el primer render si el Select es controlado, y
      // cambiarlo después lanza el aviso de React. Con `valor ?? undefined`
      // arrancaba sin selección (no controlado) y al elegir una especie pasaba
      // a controlado. Se manda siempre string: controlado desde el inicio, y
      // `""` es el valor de «nada elegido», que es un estado real y visible.
      value={valor ?? ""}
      onValueChange={(v) => onChange(v === "" ? null : v)}
      disabled={deshabilitado || especies.length === 0}
    >
      <SelectTrigger
        // min-h-12 = 48 px: el target táctil del selector grande.
        className={`min-h-12 w-full ${className}`}
        aria-label="Especie para plantar"
      >
        <SelectValue>{(v: string | null) => nombreDe(v)}</SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {especies.map((e) => {
          const a = aptitud?.(e.dbKey);
          const elegida = conCupo?.elegidas.includes(e.dbKey) ?? false;
          const bloqueo = conCupo ? bloqueoDeEspecie(e.dbKey, conCupo) : null;
          const fueraDeCupo = bloqueo !== null;
          return (
            <SelectItem key={e.dbKey} value={e.dbKey} disabled={a?.bloqueada || fueraDeCupo}>
              <span className="flex min-w-0 flex-1 items-start justify-between gap-2">
                {a ? <EtiquetaEspecieAptitud nombre={e.nombre} aptitud={a} /> : <span className={cn(fueraDeCupo && "text-muted-foreground")}>{e.nombre}</span>}
                {elegida ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                    <Check className="size-3" aria-hidden /> Tuya
                  </span>
                ) : fueraDeCupo && !a?.bloqueada ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                    <Lock className="size-3" aria-hidden /> {bloqueo === "dificultad" ? "Desde Intermedio" : "Plan mayor"}
                  </span>
                ) : null}
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}