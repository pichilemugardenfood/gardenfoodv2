"use client";

import { useConfirmar } from "@/components/ui/confirm-dialog";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, ChevronLeft, ChevronRight, Maximize, MousePointerClick, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { TerrenoMap, type HuertoMapa, type TerrenoMapHandle } from "@/components/mapa/TerrenoMap";
import { EditarArbolDialog } from "@/components/huerto/EditarArbolDialog";
import { actualizarHuerto, crearHuerto, eliminarHuerto } from "@/lib/huerto/huertos";
import { agregarArbolEnMapa } from "@/lib/huerto/huertos";
import { useAptitudZona } from "@/hooks/useAptitudZona";
import { listarEspecies } from "@/lib/huerto/actions";
import {
  formatAreaM2,
  parseTerrenoFeature,
  terrenoAreaM2,
  terrenoCentro,
  type TerrenoFeature,
} from "@/lib/huerto/terreno";
import { LimiteArboles } from "@/components/planes/LimiteArboles";
import type { Arbol } from "@/types";

/** `comuna`: la que el usuario fijó para el huerto, o null (se usa el centroide). */
type HuertoItem = HuertoMapa & { superficieM2: number; comuna?: string | null };

type OpcionEspecie = { dbKey: string; nombre: string };

/** Card única del huerto activo (nombre editable, superficie, ver en grande)
 *  con stepper ‹ › para ciclar sin lista vertical larga. El cambio usa el
 *  mismo `onHuertoChange` que el selector superior y el click en polígonos,
 *  así card, mapa y contadores quedan sincronizados. */
function CardHuertoActivo({
  huertos,
  huertoId,
  renombrandoId,
  nombreBorrador,
  onNombreBorrador,
  onIniciarRenombre,
  onGuardarNombre,
  onCambiarHuerto,
  urlGoogleMaps,
}: {
  huertos: HuertoItem[];
  huertoId: string | null;
  renombrandoId: string | null;
  nombreBorrador: string;
  onNombreBorrador: (nombre: string) => void;
  onIniciarRenombre: (huerto: HuertoItem) => void;
  onGuardarNombre: (id: string) => void;
  onCambiarHuerto: (id: string) => void;
  urlGoogleMaps: (huerto: HuertoItem) => string;
}) {
  const indice = Math.max(
    0,
    huertos.findIndex((h) => h.id === huertoId),
  );
  const huerto = huertos[indice] ?? huertos[0];
  if (!huerto) return null;
  const total = huertos.length;

  function paso(delta: 1 | -1) {
    if (total < 2) return;
    const siguiente = huertos[(indice + delta + total) % total];
    if (siguiente) onCambiarHuerto(siguiente.id);
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-card px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        {renombrandoId === huerto.id ? (
          <form
            className="flex flex-1 items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onGuardarNombre(huerto.id);
            }}
          >
            <Input
              value={nombreBorrador}
              onChange={(e) => onNombreBorrador(e.target.value)}
              maxLength={60}
              autoFocus
              aria-label="Nombre del huerto"
              className="min-h-9"
            />
            <Button type="submit" variant="outline" size="icon" className="min-h-9 min-w-9" aria-label="Guardar nombre">
              <Check className="size-4" />
            </Button>
          </form>
        ) : (
          <>
            <span className="text-sm font-medium">{huerto.nombre}</span>
            <span className="ml-auto flex items-center gap-1">
              {total > 1 ? (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="min-h-9 min-w-9 shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label="Huerto anterior"
                    onClick={() => paso(-1)}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  {/* Con pocos huertos, puntos de salto directo; con muchos, un
                      contador: 18 puntos se apilaban en una columna en móvil. */}
                  {total <= 6 ? (
                    <span className="flex items-center justify-center" role="group" aria-label="Ir a un huerto">
                      {huertos.map((h, i) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => onCambiarHuerto(h.id)}
                          aria-label={`Ir a ${h.nombre} (huerto ${i + 1} de ${total})`}
                          aria-current={i === indice ? "true" : undefined}
                          title={`${h.nombre} (${i + 1} de ${total})`}
                          className="flex p-1.5"
                        >
                          <span
                            aria-hidden
                            className={
                              i === indice
                                ? "size-2 rounded-full bg-primary"
                                : "size-2 rounded-full bg-muted-foreground/30 transition-colors hover:bg-muted-foreground/60"
                            }
                          />
                        </button>
                      ))}
                    </span>
                  ) : (
                    <span className="min-w-12 text-center text-[13px] text-muted-foreground tabular-nums" aria-hidden>
                      {indice + 1} / {total}
                    </span>
                  )}
                  <span className="sr-only" aria-live="polite">
                    Huerto {indice + 1} de {total}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="min-h-9 min-w-9 shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label="Huerto siguiente"
                    onClick={() => paso(1)}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-9 min-w-9 text-muted-foreground hover:text-foreground"
                aria-label={`Renombrar ${huerto.nombre}`}
                onClick={() => onIniciarRenombre(huerto)}
              >
                <Pencil className="size-4" />
              </Button>
            </span>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {formatAreaM2(huerto.superficieM2)}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-7 gap-1 px-2 text-xs"
          render={
            <a
              href={urlGoogleMaps(huerto)}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <Maximize className="size-3" />
          Ver en grande
        </Button>
      </div>
    </div>
  );
}

export function TerrenoSection({
  alto = 520,
  huertoId,
  onHuertoChange,
  huertosIniciales,
  arbolesIniciales,
  especieAgregar,
  plantando,
  onPlantarChange,
}: {
  alto?: number;
  /** Huerto activo global (lo controla el Workbench junto a los tabs). */
  huertoId?: string | null;
  onHuertoChange?: (id: string | null) => void;
  /** Datos ya cargados en servidor (/huerto): evitan refetchear huertos+árboles en cliente. */
  huertosIniciales?: {
    id: string;
    nombre: string;
    superficieM2: number;
    feature: HuertoItem["feature"] | null;
    centro?: { comuna?: string | null } | null;
  }[];
  arbolesIniciales?: Arbol[];
  /** Especie seleccionada para plantar. `null` = ninguna elegida. */
  especieAgregar?: string | null;
  /** Si se está en modo plantando. Es un estado APARTE de la especie: elegir
   *  una especie no tiene que encender el modo, y apagar el modo no tiene que
   *  borrar la elección. Antes iban juntos en un solo valor y por eso elegir
   *  especie no hacía nada visible hasta que se apretaba «Agregar árboles». */
  plantando?: boolean;
  onPlantarChange?: (plantando: boolean) => void;
}) {
  const router = useRouter();
  const [confirmar, dialogoConfirmar] = useConfirmar();
  const [huertos, setHuertos] = useState<HuertoItem[]>(() =>
    (huertosIniciales ?? []).flatMap((h) =>
      h.feature
        ? [{ id: h.id, nombre: h.nombre, feature: h.feature, superficieM2: h.superficieM2, comuna: h.centro?.comuna ?? null }]
        : [],
    ),
  );
  const [arboles, setArboles] = useState<Arbol[]>(() => arbolesIniciales ?? []);
  const [especies, setEspecies] = useState<OpcionEspecie[]>([]);
  // Si el server ya entregó huertos+árboles, no mostramos esqueleto completo:
  // solo falta el catálogo de especies + límites (rápido).
  const [cargando, setCargando] = useState(!(huertosIniciales && arbolesIniciales));
  const [limiteHuertos, setLimiteHuertos] = useState<number | null>(null);
  const [limiteArboles, setLimiteArboles] = useState<number | null>(null);
  const [avisoLimite, setAvisoLimite] = useState(false);
  // Controlado por el header del lienzo cuando se pasan las props; si no,
  // funciona standalone (asistente y otros usos).
  // Controlado por el header del lienzo cuando se pasan las props; si no,
  // funciona standalone (asistente y otros usos).
  const controlado = onPlantarChange !== undefined;
  const [modoMarcaInterno, setModoMarcaInterno] = useState(false);
  const [especieActivaInterna, setEspecieActivaInterna] = useState<string | null>(null);
  const modoMarca = controlado ? (plantando ?? false) : modoMarcaInterno;
  // Standalone (asistente) no hay selector: se planta la primera especie apta
  // en la zona del huerto activo, nunca una «no apta» (el servidor también la
  // rechaza). Al tocar el mapa se vuelve a evaluar en el punto exacto.
  const huertoParaZona = huertos.find((h) => h.id === huertoId) ?? huertos[0] ?? null;
  const centroParaZona = useMemo(
    () =>
      huertoParaZona
        ? { ...terrenoCentro(huertoParaZona.feature.geometry.coordinates), comuna: huertoParaZona.comuna ?? null }
        : null,
    [huertoParaZona],
  );
  const { aptitud, aptitudEn } = useAptitudZona(centroParaZona);
  const especieInternaApta =
    especieActivaInterna && !aptitud(especieActivaInterna).bloqueada
      ? especieActivaInterna
      : (especies.find((e) => !aptitud(e.dbKey).bloqueada)?.dbKey ?? null);
  const especieActiva = controlado ? (especieAgregar ?? null) : especieInternaApta;
  const mapaRef = useRef<TerrenoMapHandle>(null);
  const [renombrandoId, setRenombrandoId] = useState<string | null>(null);
  const [nombreBorrador, setNombreBorrador] = useState("");
  const [arbolEditando, setArbolEditando] = useState<Arbol | null>(null);

  const tieneIniciales = Boolean(huertosIniciales && arbolesIniciales);
  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = (await import("@/lib/supabase/client")).createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        if (tieneIniciales) {
          // Ruta rápida: el server ya dio huertos+árboles; solo faltan
          // especies + plan (sin consultas pesadas a gf_huertos/gf_arboles).
          const [perfilRes, especiesRes] = await Promise.all([
            supabase.rpc("gf_mi_acceso"),
            listarEspecies(),
          ]);
          if (active) {
            setEspecies(especiesRes);
            setEspecieActivaInterna((prev) => prev ?? especiesRes[0]?.dbKey ?? null);
            // El cupo lo dice la base (plan + campaña vigente). Si no responde,
            // se asume el mínimo: el servidor igual lo hace cumplir.
            const acceso = perfilRes.data?.[0];
            setLimiteHuertos(acceso ? acceso.limite_huertos : 1);
            setLimiteArboles(acceso ? acceso.limite_arboles : 1);
          }
        } else {
          const [huertosRes, arbolesRes, perfilRes, especiesRes] = await Promise.all([
            supabase
              .from("gf_huertos")
              .select("id, nombre, terreno_geojson, superficie_m2, comuna, created_at")
              .eq("user_id", user.id)
              .order("created_at", { ascending: true }),
            supabase
              .from("gf_arboles")
              .select(
                "id, especie, cantidad, fecha_plantacion, observaciones, huerto_id, pos_x, pos_y, created_at",
              )
              .eq("user_id", user.id)
              .order("created_at", { ascending: true }),
            supabase.rpc("gf_mi_acceso"),
            listarEspecies(),
          ]);
          if (active) {
            const listaHuertos = (huertosRes.data ?? []).flatMap((row) => {
              const feature = parseTerrenoFeature(row.terreno_geojson);
              if (!feature) return [];
              return [
                {
                  id: row.id as string,
                  nombre: (row.nombre as string) ?? "Mi huerto",
                  feature,
                  superficieM2: Number(row.superficie_m2 ?? 0),
                  comuna: (row.comuna as string | null) ?? null,
                },
              ];
            });
            const listaArboles: Arbol[] = (arbolesRes.data ?? []).map((row) => ({
              id: row.id as string,
              especie: row.especie as string,
              cantidad: Number(row.cantidad ?? 1),
              fechaPlantacion: (row.fecha_plantacion as string | null) ?? null,
              observaciones: (row.observaciones as string | null) ?? null,
              huertoId: (row.huerto_id as string | null) ?? null,
              posX: row.pos_x === null ? null : Number(row.pos_x),
              posY: row.pos_y === null ? null : Number(row.pos_y),
              createdAt: (row.created_at as string) ?? new Date().toISOString(),
            }));
            setHuertos(listaHuertos);
            setArboles(listaArboles);
            setEspecies(especiesRes);
            setEspecieActivaInterna(especiesRes[0]?.dbKey ?? null);
            // El cupo lo dice la base (plan + campaña vigente). Si no responde,
            // se asume el mínimo: el servidor igual lo hace cumplir.
            const acceso = perfilRes.data?.[0];
            setLimiteHuertos(acceso ? acceso.limite_huertos : 1);
            setLimiteArboles(acceso ? acceso.limite_arboles : 1);
          }
        }
      }
      if (active) setCargando(false);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const puedeDibujar = limiteHuertos === null || huertos.length < limiteHuertos;
  const puedeMarcar = limiteArboles === null || arboles.length < limiteArboles;

  const huertosRef = useRef(huertos);
  useEffect(() => {
    huertosRef.current = huertos;
  }, [huertos]);

  // Los datos del server (router.refresh tras mover/crear/eliminar en 2D, 3D
  // o satélite) son la fuente de verdad: al cambiar las props iniciales se
  // sincronizan al estado local para que el satélite refleje lo movido en 2D.
  const huertosInicialesRef = useRef(huertosIniciales);
  const arbolesInicialesRef = useRef(arbolesIniciales);
  useEffect(() => {
    if (huertosIniciales && huertosIniciales !== huertosInicialesRef.current) {
      huertosInicialesRef.current = huertosIniciales;
      setHuertos(
        huertosIniciales.flatMap((h) =>
          h.feature
        ? [{ id: h.id, nombre: h.nombre, feature: h.feature, superficieM2: h.superficieM2, comuna: h.centro?.comuna ?? null }]
        : [],
        ),
      );
    }
    if (arbolesIniciales && arbolesIniciales !== arbolesInicialesRef.current) {
      arbolesInicialesRef.current = arbolesIniciales;
      setArboles(arbolesIniciales);
    }
  }, [huertosIniciales, arbolesIniciales]);

  // El huerto activo lo controla el Workbench: al cambiar arriba se encuadra
  // el mapa (se salta el primer render, el mapa ya ajusta a todo al montar).
  const huertoIdPrevioRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (huertoIdPrevioRef.current === undefined) {
      huertoIdPrevioRef.current = huertoId ?? null;
      return;
    }
    huertoIdPrevioRef.current = huertoId ?? null;
    if (huertoId) mapaRef.current?.encuadrarHuerto(huertoId);
  }, [huertoId]);

  const mensajeUpsellArboles = useCallback(() => setAvisoLimite(true), []);

  async function handleCrear(feature: TerrenoFeature): Promise<string | null> {
    const result = await crearHuerto({ feature });
    if (!result.ok) {
      if (result.limite) {
        toast.error(result.error, {
          action: { label: "Ver planes", onClick: () => router.push("/pricing") },
        });
      } else {
        toast.error(result.error);
      }
      return null;
    }
    setHuertos((prev) => [...prev, { ...result.huerto }]);
    onHuertoChange?.(result.huerto.id);
    router.refresh();
    toast.success(`"${result.huerto.nombre}" guardado en el mapa.`);
    return result.huerto.id;
  }

  function handleEditar(id: string, feature: TerrenoFeature) {
    const superficieM2 = Math.round(terrenoAreaM2(feature.geometry.coordinates));
    setHuertos((prev) =>
      prev.map((h) => (h.id === id ? { ...h, feature, superficieM2 } : h)),
    );
    void (async () => {
      const result = await actualizarHuerto(id, { feature });
      if (!result.ok) toast.error(result.error);
    })();
  }

  async function handleEliminar(id: string): Promise<boolean> {
    const huerto = huertosRef.current.find((h) => h.id === id);
    if (!huerto) return false;
    const ok = await confirmar({
      titulo: `¿Eliminar «${huerto.nombre}» del mapa?`,
      descripcion: "Se borrará el polígono guardado y sus árboles quedarán sin huerto.",
      confirmar: "Eliminar huerto",
      destructiva: true,
    });
    if (!ok) return false;
    const result = await eliminarHuerto(id);
    if (!result.ok) {
      toast.error(result.error);
      return false;
    }
    setHuertos((prev) => prev.filter((h) => h.id !== id));
    setArboles((prev) =>
      prev.map((a) => (a.huertoId === id ? { ...a, huertoId: null, posX: null, posY: null } : a)),
    );
    const restantes = huertosRef.current.filter((h) => h.id !== id);
    onHuertoChange?.(restantes[0]?.id ?? null);
    router.refresh();
    toast.success("Huerto eliminado.");
    return true;
  }

  function handleLimite() {
    toast.error(
      limiteHuertos === 1 ? "Tu plan admite 1 huerto. Con un plan mayor delimitas más." : `Tu plan admite ${limiteHuertos ?? ""} huertos. Con un plan mayor delimitas más.`,
      {
        action: { label: "Ver planes", onClick: () => router.push("/pricing") },
      },
    );
  }

  /**
   * Solo se usa en modo standalone (mini-mapa del asistente). Cuando el lienzo
   * controla el estado, el «Listo» vive en su header (`WorkbenchModular`) y este
   * componente pinta únicamente el aviso: tener los dos producía dos botones
   * «Listo» y dos contadores haciendo lo mismo.
   *
   * Apagar el modo NO borra la especie elegida, para poder plantar varios
   * árboles seguidos sin re-elegirla.
   */
  function alternarModoMarca() {
    if (!modoMarca && !puedeMarcar) {
      mensajeUpsellArboles();
      return;
    }
    if (controlado) {
      onPlantarChange?.(!modoMarca);
    } else {
      setModoMarcaInterno((v) => !v);
    }
  }

  async function handleMarcarArbol(
    huertoId: string,
    lat: number,
    lng: number,
  ): Promise<string | null> {
    if (!especieActiva) {
      toast.error("Elige la especie activa para agregar.");
      return null;
    }
    const apt = aptitudEn(especieActiva, { lat, lng });
    if (apt.bloqueada) {
      toast.error(
        `Esa especie no es apta en la zona de este huerto${apt.razon ? `: ${apt.razon}` : ""}. Elige otra en el selector.`,
      );
      return null;
    }
    const result = await agregarArbolEnMapa({ huertoId, lat, lng, especie: especieActiva });
    if (!result.ok) {
      if (result.limite && result.motivo !== "especie") {
        mensajeUpsellArboles();
      } else if (result.limite) {
        toast.error(result.error, { action: { label: "Ver planes", onClick: () => router.push("/pricing") } });
      } else {
        toast.error(result.error);
      }
      return null;
    }
    const nuevo: Arbol = {
      id: result.arbol.id,
      especie: result.arbol.especie,
      cantidad: 1,
      fechaPlantacion: null,
      observaciones: null,
      huertoId: result.arbol.huertoId,
      posX: result.arbol.posX,
      posY: result.arbol.posY,
      createdAt: new Date().toISOString(),
      edadN: null,
      copaM: null,
      metodoRiego: null,
      caudalLH: null,
    };
    setArboles((prev) => [...prev, nuevo]);
    router.refresh();
    return nuevo.id;
  }

  function handleFueraHuerto() {
    toast.error("Agrega dentro de un huerto delimitado.");
  }

  function iniciarRenombre(huerto: HuertoItem) {
    setRenombrandoId(huerto.id);
    setNombreBorrador(huerto.nombre);
  }

  function guardarNombre(id: string) {
    const nombre = nombreBorrador.trim();
    setRenombrandoId(null);
    const actual = huertos.find((h) => h.id === id);
    if (!nombre || !actual || nombre === actual.nombre) return;
    void (async () => {
      const result = await actualizarHuerto(id, { nombre });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setHuertos((prev) => prev.map((h) => (h.id === id ? { ...h, nombre } : h)));
      router.refresh();
      toast.success("Nombre actualizado.");
    })();
  }

  /** Detalle del huerto en grande (pestaña nueva): pin sobre el centroide
   *  (q=lat,lng) + satelital directo (t=k) + zoom 18. El pin evita que el
   *  usuario se pierda; el nombre del botón es neutro a propósito. */
  function urlGoogleMaps(huerto: HuertoItem): string {
    const centro = terrenoCentro(huerto.feature.geometry.coordinates);
    return `https://maps.google.com/maps?q=${centro.lat},${centro.lng}&z=18&t=k`;
  }

  if (cargando) {
    // Esqueleto con el mismo alto del contenido real (botonera + mapa) para
    // no provocar layout shift al resolver la carga en cliente.
    return (
      <div
        className="flex flex-col gap-3"
        aria-busy="true"
        aria-label="Cargando terreno"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="ml-auto h-9 w-36 animate-pulse rounded-full bg-muted" />
        </div>
        <div
          className="w-full animate-pulse rounded-xl border bg-muted"
          style={{ height: alto }}
        />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Sin barra de aviso acá. Cuando el lienzo controla el estado, la
          instrucción «toca tu terreno para plantar» la muestra su header, junto
          al selector de especie y al contador, en un solo bloque: repetirla acá
          producía dos «Listo», dos contadores y dos instrucción para un mismo
          estado. Este bloque queda solo para el uso standalone (mini-mapa del
          asistente), donde no hay header que la ponga. */}
      {!controlado && modoMarca ? (
        <div className="flex flex-nowrap items-center gap-2 rounded-lg border bg-primary/5 p-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium">
            <MousePointerClick className="size-4 text-primary" /> <span className="hidden sm:inline">Toca tu terreno para plantar</span><span className="sm:hidden">Toca el terreno</span>
          </span>
          <span className="shrink-0 tabular-nums text-xs text-muted-foreground">
            {arboles.length} en el mapa
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto min-h-8 shrink-0"
            onClick={alternarModoMarca}
          >
            <X className="size-4" /> Listo
          </Button>
        </div>
      ) : null}
      {!controlado && !modoMarca ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="ml-auto">
            <Button
              type="button"
              variant={huertos.length > 0 ? "outline" : "secondary"}
              size="sm"
              className="min-h-9 rounded-full"
              onClick={alternarModoMarca}
              disabled={huertos.length === 0}
              title={
                huertos.length === 0
                  ? "Dibuja un huerto en el mapa para poder agregar árboles"
                  : undefined
              }
            >
              <MousePointerClick className="size-4" /> Agregar árboles
            </Button>
          </div>
        </div>
      ) : null}
      <TerrenoMap
        ref={mapaRef}
        alto={alto}
        huertosIniciales={huertos}
        arboles={arboles}
        puedeDibujar={puedeDibujar}
        modoMarca={modoMarca}
        huertoActivoId={huertoId ?? null}
        onSeleccionarHuerto={(id) => onHuertoChange?.(id)}
        onCrear={handleCrear}
        onEditar={handleEditar}
        onEliminar={handleEliminar}
        onLimite={handleLimite}
        onMarcarArbol={handleMarcarArbol}
        onEditarArbol={(id) =>
          setArbolEditando(arboles.find((a) => a.id === id) ?? null)
        }
        onFueraHuerto={handleFueraHuerto}
        nombreArbol={(especie) =>
          especies.find((e) => e.dbKey === especie)?.nombre ?? especie
        }
      />
      {huertos.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Aún no delimitas ningún huerto. Activa el ícono de polígono en el mapa
          y toca las esquinas de tu terreno para calcular su superficie.
        </p>
      ) : (
        <CardHuertoActivo
          huertos={huertos}
          huertoId={huertoId ?? null}
          renombrandoId={renombrandoId}
          nombreBorrador={nombreBorrador}
          onNombreBorrador={setNombreBorrador}
          onIniciarRenombre={iniciarRenombre}
          onGuardarNombre={guardarNombre}
          onCambiarHuerto={(id) => {
            // No arrastrar el borrador de renombre a otra card.
            setRenombrandoId(null);
            onHuertoChange?.(id);
          }}
          urlGoogleMaps={urlGoogleMaps}
        />
      )}
      <Dialog
        open={!!arbolEditando}
        onOpenChange={(open) => !open && setArbolEditando(null)}
      >
        {arbolEditando ? (
          <EditarArbolDialog
            key={arbolEditando.id}
            arbol={arbolEditando}
            especies={especies}
            centroHuerto={(() => {
              const h = huertos.find((x) => x.id === arbolEditando.huertoId);
              return h ? terrenoCentro(h.feature.geometry.coordinates) : null;
            })()}
            onCerrar={() => setArbolEditando(null)}
            onActualizado={(actualizado) => {
              setArboles((prev) =>
                prev.map((a) => (a.id === actualizado.id ? actualizado : a)),
              );
              router.refresh();
            }}
            onEliminado={() => {
              setArboles((prev) => prev.filter((a) => a.id !== arbolEditando.id));
              router.refresh();
            }}
          />
        ) : null}
      </Dialog>
      {dialogoConfirmar}
      <LimiteArboles
        abierto={avisoLimite}
        limite={limiteArboles}
        alCerrar={() => setAvisoLimite(false)}
        alReemplazar={() => {
          setAvisoLimite(false);
          toast.info("Toca un árbol en el mapa para cambiar su especie o quitarlo.");
        }}
      />
    </div>
  );
}
