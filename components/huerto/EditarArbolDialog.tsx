"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useConfirmar } from "@/components/ui/confirm-dialog";
import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronDown, Trash2 } from "lucide-react";
import { BotonFichaEspecie } from "@/components/huerto/FichaEspecieSheet";
import { AvisoRiesgoEspecie, EtiquetaEspecieAptitud } from "@/components/huerto/AptitudEspecie";
import { useAptitudZona } from "@/hooks/useAptitudZona";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { actualizarArbol, eliminarArbol } from "@/lib/huerto/actions";
import { mesEnChile } from "@/lib/climate/alertas";
import { getEspeciePorDbKey, urlFichaEspecie } from "@/lib/agronomy";
import { calcularRiego } from "@/lib/riego/calc";
import type { ZonaRiegoId } from "@/lib/riego/datos";
import { obtenerRiegoBase } from "@/lib/riego/client-cache";
import type { RiegoBasePayload } from "@/lib/riego/actions";
import { cn } from "@/lib/utils";
import type { Arbol, MetodoRiegoArbol } from "@/types";

export type OpcionEspecie = { dbKey: string; nombre: string };

export function nombreArbol(especie: string): string {
  return getEspeciePorDbKey(especie)?.nombre ?? especie;
}

/**
 * Antes este archivo tenía los dos mapas de la Fase 10.5:
 *
 *   const EDAD_N_A_CLASE = { 1: "recien", 2: "joven", 3: "inicial", 4: "adulto" }
 *   const EDAD_CLASE_A_N  = { recien: 1, joven: 2, inicial: 3, adulto: 4 }
 *
 * Eran el cuarto vocabulario de la misma edad: `dim_edad` ya tiene el número
 * (1-4) y el rótulo largo, y `gf_arboles` guardaba un quinto. Ahora el árbol
 * guarda `edad_n` y el número viaja tal cual, así que los mapas sobran.
 */

export function EditarArbolDialog({
  arbol,
  especies,
  onCerrar,
  onActualizado,
  onEliminado,
  centroHuerto,
}: {
  arbol: Arbol;
  especies: OpcionEspecie[];
  /** Centro del huerto del árbol: su zona decide a qué especies se puede cambiar. */
  centroHuerto?: { lat: number; lng: number } | null;
  onCerrar: () => void;
  onActualizado?: (arbol: Arbol) => void;
  onEliminado?: () => void;
}) {
  const router = useRouter();
  const [confirmar, dialogoConfirmar] = useConfirmar();
  const [especie, setEspecie] = useState(arbol.especie);
  // Cambiar a una especie no apta para la comuna no se permite (el servidor
  // también lo rechaza); la especie actual del árbol sí, aunque ya no sea apta.
  const { aptitud } = useAptitudZona(centroHuerto);
  const [fecha, setFecha] = useState(arbol.fechaPlantacion ?? "");
  const [observaciones, setObservaciones] = useState(arbol.observaciones ?? "");
  const [edadN, setEdadN] = useState<string>(arbol.edadN ? String(arbol.edadN) : "");
  const [copaM, setCopaM] = useState(arbol.copaM != null ? String(arbol.copaM) : "");
  const [metodoRiego, setMetodoRiego] = useState<MetodoRiegoArbol | "">(
    (arbol.metodoRiego as MetodoRiegoArbol | undefined) ?? "",
  );
  const [caudalLH, setCaudalLH] = useState(arbol.caudalLH != null ? String(arbol.caudalLH) : "");
  const [humedad, setHumedad] = useState("2");
  const [etapaCodigo, setEtapaCodigo] = useState("");
  const [sueloPerfil, setSueloPerfil] = useState<string | null>(null);
  const [zonaRiegoPerfil, setZonaRiegoPerfil] = useState<ZonaRiegoId>("C1");
  const [base, setBase] = useState<RiegoBasePayload | null>(null);
  const [pending, startTransition] = useTransition();
  // Los detalles parten expandidos solo si el árbol ya tiene datos.
  const [detallesAbiertos, setDetallesAbiertos] = useState(
    Boolean(
      arbol.fechaPlantacion ||
        arbol.observaciones ||
        arbol.edadN ||
        arbol.copaM ||
        arbol.metodoRiego,
    ),
  );

  // Suelo + zona del perfil para previsualizar el riego con los datos del usuario.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const supabase = (await import("@/lib/supabase/client")).createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from("perfiles")
          .select("tipo_suelo, comuna")
          .eq("id", user.id)
          .maybeSingle();
        if (!active) return;
        if (data?.tipo_suelo) setSueloPerfil(data.tipo_suelo as string);
        if (data?.comuna) {
          // La zona de riego sale de `dim_comunas` preguntando solo esa comuna.
          // Antes venía de `zonaRiegoDeZonaId()`, que traducía el número de
          // zona con `if` anidados y estimaba mal en las comunas de borde:
          // dentro de una misma zona hay comunas con clima de riego distinto,
          // y la tabla lo sabe por comuna. Una fila, no las 346.
          const { data: filaZona } = await supabase
            .from("dim_comunas")
            .select("zona_riego_id")
            .ilike("comuna", data.comuna as string)
            .maybeSingle();
          if (active && filaZona?.zona_riego_id) {
            setZonaRiegoPerfil(filaZona.zona_riego_id as ZonaRiegoId);
          }
        }
      } catch {
        // Sin perfil: la vista previa usa valores de referencia.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Base GARDENFOOD de la especie (Postgres, seed literal del Excel).
  const [baseKey, setBaseKey] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    obtenerRiegoBase(especie)
      .then((b) => {
        if (!active) return;
        setBase(b);
        setBaseKey(especie);
      })
      .catch(() => {
        if (!active) return;
        setBase(null);
        setBaseKey(especie);
      });
    return () => {
      active = false;
    };
  }, [especie]);

  const riegoPreview = useMemo(() => {
    if (!base) return null;
    const copaNum = copaM.trim() ? Number(copaM) : null;
    const caudalNum = caudalLH.trim() ? Number(caudalLH) : null;
    return calcularRiego(
      {
        dbKey: especie,
        mes: mesEnChile(),
        zonaRiego: zonaRiegoPerfil,
        suelo: (sueloPerfil as "G" | "MG" | "M" | "F" | null) ?? null,
        edadN: edadN ? Number(edadN) : null,
        copaM: copaNum !== null && Number.isFinite(copaNum) ? copaNum : null,
        humedad: Number(humedad) || 2,
        etapaCodigo: etapaCodigo || null,
        caudalLH: caudalNum !== null && Number.isFinite(caudalNum) ? caudalNum : null,
      },
      base,
    );
  }, [base, especie, zonaRiegoPerfil, sueloPerfil, edadN, copaM, humedad, etapaCodigo, caudalLH]);

  function guardar() {
    startTransition(async () => {
      const copaNum = copaM.trim() ? Number(copaM) : null;
      const caudalNum = caudalLH.trim() ? Number(caudalLH) : null;
      if (copaNum !== null && (!Number.isFinite(copaNum) || copaNum < 0.2 || copaNum > 12)) {
        toast.error("La copa debe estar entre 0,2 y 12 m.");
        return;
      }
      if (caudalNum !== null && (!Number.isFinite(caudalNum) || caudalNum < 0 || caudalNum > 500)) {
        toast.error("El caudal debe estar entre 0 y 500 L/h.");
        return;
      }
      const edadNum = edadN ? Number(edadN) : null;
      const result = await actualizarArbol(arbol.id, {
        especie,
        fechaPlantacion: fecha ? fecha : null,
        observaciones: observaciones.trim() ? observaciones.trim() : null,
        edadN: edadNum,
        copaM: copaNum,
        metodoRiego: metodoRiego ? metodoRiego : null,
        caudalLH: caudalNum,
      });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Árbol actualizado.");
      onActualizado?.({
        ...arbol,
        especie,
        fechaPlantacion: fecha ? fecha : null,
        observaciones: observaciones.trim() ? observaciones.trim() : null,
        edadN: edadNum,
        copaM: copaNum,
        metodoRiego: (metodoRiego as MetodoRiegoArbol) || null,
        caudalLH: caudalNum,
      });
      onCerrar();
      router.refresh();
    });
  }

  async function eliminar() {
    const ok = await confirmar({
      titulo: `¿Eliminar este ${nombreArbol(arbol.especie).toLowerCase()}?`,
      descripcion: "Sale de tu inventario y del plano. No se puede deshacer.",
      confirmar: "Eliminar",
      destructiva: true,
    });
    if (!ok) return;
    startTransition(async () => {
      const result = await eliminarArbol(arbol.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Árbol eliminado.");
      onEliminado?.();
      onCerrar();
      router.refresh();
    });
  }

  const copaRef = base?.especie?.copaRefM ?? 2;

  return (
    <DialogContent variant="panel">
      <DialogHeader>
        <DialogTitle>{nombreArbol(arbol.especie)}</DialogTitle>
        <DialogDescription>Árbol individual. Cada unidad se edita por separado.</DialogDescription>
      </DialogHeader>
      <DialogBody>
      <div className="flex flex-col gap-3">
        {/* Puente E3 primero: ficha en sheet sobre la misma página */}
        <BotonFichaEspecie dbKey={arbol.especie} nombre={nombreArbol(arbol.especie)} huertoId={arbol.huertoId ?? null} />
        <button
          type="button"
          onClick={() => setDetallesAbiertos((v) => !v)}
          aria-expanded={detallesAbiertos}
          className="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted/50"
        >
          Agrega más detalles a tu árbol
          <ChevronDown
            className={cn(
              "size-4 text-muted-foreground transition-transform",
              detallesAbiertos && "rotate-180",
            )}
          />
        </button>
        {detallesAbiertos ? (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="plano-especie">Especie</Label>
              <Select value={especie} onValueChange={(value) => setEspecie(value ?? "")}>
                <SelectTrigger id="plano-especie" className="w-full min-h-11">
                  <SelectValue>
                    {(value: string | null) =>
                      especies.find((e) => e.dbKey === value)?.nombre ?? "Elige una especie…"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {especies.map((e) => {
                    const a = aptitud(e.dbKey);
                    return (
                      <SelectItem
                        key={e.dbKey}
                        value={e.dbKey}
                        disabled={a.bloqueada && e.dbKey !== arbol.especie}
                      >
                        <EtiquetaEspecieAptitud nombre={e.nombre} aptitud={a} />
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {especie !== arbol.especie ? (
                <AvisoRiesgoEspecie dbKey={especie} aptitud={aptitud(especie)} />
              ) : null}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="plano-fecha">Fecha de plantación</Label>
              <Input
                id="plano-fecha"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="min-h-11"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="plano-obs">Observaciones</Label>
              <Input
                id="plano-obs"
                value={observaciones}
                maxLength={500}
                onChange={(e) => setObservaciones(e.target.value)}
                className="min-h-11"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="plano-edad">Edad del árbol</Label>
                <Select value={edadN || undefined} onValueChange={(v) => setEdadN(v ?? "")}>
                  <SelectTrigger id="plano-edad" className="min-h-11 w-full">
                    <SelectValue placeholder="Elige la edad…" />
                  </SelectTrigger>
                  <SelectContent>
                    {(base?.edades ?? []).map((e) => (
                      <SelectItem key={e.n} value={String(e.n)}>
                        {e.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Coeficiente de la guía: 30 % recién plantado, 55 % joven, 80 % inicial, 100 % adulto.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="plano-copa">Ancho de la copa (m)</Label>
                <Input
                  id="plano-copa"
                  type="number"
                  min={0.2}
                  max={12}
                  step={0.1}
                  inputMode="decimal"
                  placeholder={String(copaRef)}
                  value={copaM}
                  onChange={(e) => setCopaM(e.target.value)}
                  className="min-h-11"
                />
                <p className="text-xs text-muted-foreground">
                  Sombra al mediodía, de punta a punta. Referencia de la guía: {copaRef} m.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="plano-metodo">Método de riego</Label>
                <Select
                  value={metodoRiego || undefined}
                  onValueChange={(v) => setMetodoRiego((v as MetodoRiegoArbol) ?? "")}
                >
                  <SelectTrigger id="plano-metodo" className="min-h-11 w-full">
                    <SelectValue placeholder="Balde, manguera o goteo…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="balde">Baldes (10 L c/u)</SelectItem>
                    <SelectItem value="manguera">Manguera</SelectItem>
                    <SelectItem value="goteo">Goteo / cintas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="plano-caudal">Caudal (L/h por árbol)</Label>
                <Input
                  id="plano-caudal"
                  type="number"
                  min={0}
                  max={500}
                  step={1}
                  inputMode="numeric"
                  placeholder="4 goteros de 4 L/h = 16"
                  value={caudalLH}
                  onChange={(e) => setCaudalLH(e.target.value)}
                  className="min-h-11"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="plano-humedad">¿Cómo está la tierra hoy?</Label>
                <Select value={humedad} onValueChange={(v) => setHumedad(v ?? "2")}>
                  <SelectTrigger id="plano-humedad" className="min-h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(base?.niveles ?? []).map((n) => (
                      <SelectItem key={n.nivel} value={String(n.nivel)}>
                        {n.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="plano-etapa">¿Qué ves hoy en el árbol?</Label>
                <Select value={etapaCodigo || "__cal"} onValueChange={(v) => setEtapaCodigo(!v || v === "__cal" ? "" : v)}>
                  <SelectTrigger id="plano-etapa" className="min-h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__cal">Que lo decida el calendario</SelectItem>
                    {(base?.etapas ?? []).map((e) => (
                      <SelectItem key={e.codigo} value={e.codigo}>
                        {e.etapaPrograma}{e.coincideExacta ? "" : " (aprox.)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {!sueloPerfil ? (
              <Link
                href={urlFichaEspecie(especie)}
                className="rounded-xl border border-dashed border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs font-medium leading-relaxed text-amber-900 hover:bg-amber-500/20 dark:text-amber-100"
              >
                Suelo no definido — cálculo con franco (referencia de la guía). Defínelo en la ficha de la especie (Riego › Tipo de suelo) y los litros se recalculan solos.
              </Link>
            ) : null}
            {riegoPreview ? (
              <div className="rounded-xl border bg-muted/30 p-3" aria-live="polite">
                <p className="text-sm font-semibold">
                  {riegoPreview.regarHoy
                    ? `${riegoPreview.litros} L por árbol · vuelve en ${riegoPreview.cadaDias} ${riegoPreview.cadaDias === 1 ? "día" : "días"}`
                    : "Hoy no riegue: la tierra aún tiene agua"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Rango {riegoPreview.litrosMin}–{riegoPreview.litrosMax} L ·{" "}
                  {riegoPreview.litros} L = {riegoPreview.baldes} baldes de 10 L
                  {riegoPreview.horasGoteo !== null ? ` = ${riegoPreview.horasGoteo} h de goteo` : ""} ·{" "}
                  Etapa: {riegoPreview.etapa} ({riegoPreview.fuente === "observacion" ? "lo que ves" : "calendario"})
                  {riegoPreview.aproximada ? " · aproximada" : ""}.
                </p>
              </div>
            ) : baseKey !== especie ? (
              // Misma caja que la dosis ya calculada: al llegar la base no
              // empuja el botón de guardar.
              <div className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3" aria-busy="true" aria-label="Calculando riego">
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Completa especie y datos para ver la dosis estimada.</p>
            )}
            <Button type="button" className="min-h-11 w-full" onClick={guardar} disabled={pending}>
              {pending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full text-destructive hover:text-destructive"
          onClick={eliminar}
          disabled={pending}
        >
          <Trash2 data-icon="inline-start" /> Eliminar
        </Button>
      </div>
      </DialogBody>
      {dialogoConfirmar}
    </DialogContent>
  );
}
