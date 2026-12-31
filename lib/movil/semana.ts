import type { Sugerencia } from "@/components/calendario/CalendarioView";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { primerDia, semanaDe } from "@/lib/bitacora/logica";
import { gruposPlantados, type ArbolPlantado } from "@/lib/calendario/especies-plantadas";
import { agruparAlertas, llueve, textoLluvia, type AlertaClimatica, type Pronostico } from "@/lib/climate/alertas";
import { condicionDe } from "@/lib/climate/condiciones";
import type { Tarea } from "@/types";
import { guiaDeLabor } from "./guia";
import type { ClimaMovil, GrupoArboles, Labor, SemanaMovil } from "./contrato";

const nombreDe = (especie: string | null) => (especie ? (getEspeciePorDbKey(especie)?.nombre ?? especie) : null);

/** Días que hay que leer de `gf_tareas`: del día 1 del mes (o el lunes, si cae antes) al domingo o fin de mes. */
export function rangoDeTareas(hoy: string): { desde: string; hasta: string } {
  const { lunes, domingo } = semanaDe(hoy);
  const [a, m] = hoy.split("-").map(Number);
  const finDeMes = new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10);
  const inicio = primerDia(hoy);
  return { desde: lunes < inicio ? lunes : inicio, hasta: domingo > finDeMes ? domingo : finDeMes };
}

/**
 * Lo que hay por hacer esta semana, en una sola lista:
 *
 * - lo agendado de lunes a domingo, hecho o no;
 * - lo de este mes que quedó pendiente antes del lunes, para que no se pierda;
 * - lo que la agenda sugiere este mes y la persona aún no agenda ni hace.
 *
 * Una sugerencia es del mes, no de la semana: si ya está tomada en cualquier
 * día del mes, no se vuelve a proponer. Es la misma regla de la agenda web.
 */
export function laboresDeLaSemana(hoy: string, tareas: Tarea[], sugerencias: Sugerencia[]): Labor[] {
  const { lunes, domingo } = semanaDe(hoy);
  const mes = hoy.slice(0, 7);
  const porOrigen = new Map(sugerencias.map((s) => [s.origenId, s]));

  const tomadas = new Set(tareas.filter((t) => t.origenId && t.fecha.startsWith(mes)).map((t) => t.origenId));

  const mias = tareas
    .filter(
      (t) =>
        (t.fecha >= lunes && t.fecha <= domingo) ||
        (t.fecha < lunes && t.fecha.startsWith(mes) && t.estado !== "completada"),
    )
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((t): Labor => {
      const s = t.origenId ? porOrigen.get(t.origenId) : undefined;
      return {
        id: t.id,
        estado: t.estado === "completada" ? "hecha" : "pendiente",
        tipo: t.tipo,
        origenId: t.origenId,
        especie: t.especie,
        especieNombre: nombreDe(t.especie),
        arboles: s?.arboles ?? null,
        huerto: s?.huerto ?? null,
        detalle: t.texto,
        riego: s?.riego ?? null,
        guia: guiaDeLabor(t.tipo, t.especie, t.texto, Number(t.fecha.slice(5, 7))),
        estimado: s?.estimado ?? false,
        etapa: s?.etapa ?? null,
        fecha: t.fecha,
      };
    });

  const sugeridas = sugerencias
    .filter((s) => !tomadas.has(s.origenId))
    .map(
      (s): Labor => ({
        id: s.origenId,
        estado: "sugerida",
        tipo: s.tipo,
        origenId: s.origenId,
        especie: s.dbKey,
        especieNombre: nombreDe(s.dbKey),
        arboles: s.arboles,
        huerto: s.huerto,
        detalle: s.descripcion,
        riego: s.riego ?? null,
        guia: guiaDeLabor(s.tipo, s.dbKey, s.descripcion, Number(mes.slice(5, 7))),
        estimado: s.estimado,
        etapa: s.etapa,
        fecha: null,
      }),
    );

  return [...mias, ...sugeridas];
}

export function climaMovil(
  pronostico: Pronostico | null,
  alertas: AlertaClimatica[],
  credito: ClimaMovil["credito"],
): ClimaMovil | null {
  if (!pronostico || pronostico.dias.length === 0) return null;
  const { actual, dias } = pronostico;
  const vista = (codigo: number | null | undefined) => {
    const c = condicionDe(codigo);
    return { etiqueta: c.etiqueta, icono: c.icono };
  };
  return {
    ahora: actual ? { temp: Math.round(actual.temp), ...vista(actual.codigo ?? dias[0].codigo) } : null,
    dias: dias.slice(0, 7).map((d) => ({
      fecha: d.fecha,
      max: Math.round(d.max),
      min: Math.round(d.min),
      ...vista(d.codigo),
      llueve: llueve(d),
      lluvia: textoLluvia(d),
    })),
    // Un aviso sin fecha sale del perfil histórico de la zona, no del pronóstico.
    avisos: agruparAlertas(alertas.filter((a) => a.fecha)),
    credito,
  };
}

export function gruposDeArboles(
  arboles: ArbolPlantado[],
  huertos: { id: string; nombre: string }[],
  sugerencias: Sugerencia[],
): GrupoArboles[] {
  return gruposPlantados(arboles, huertos).map((g) => ({
    especie: g.especie,
    especieNombre: nombreDe(g.especie) ?? g.especie,
    huertoId: g.huertoId,
    huerto: g.huerto,
    total: g.total,
    etapa: sugerencias.find((s) => s.dbKey === g.especie && s.huerto === g.huerto)?.etapa ?? null,
  }));
}

export function armarSemana(d: {
  hoy: string;
  nombre: string | null;
  comuna: string | null;
  plan: string;
  agendaHasta: string | null;
  tareas: Tarea[];
  sugerencias: Sugerencia[];
  arboles: ArbolPlantado[];
  huertos: { id: string; nombre: string }[];
  clima: ClimaMovil | null;
}): SemanaMovil {
  return {
    hoy: d.hoy,
    ...semanaDe(d.hoy),
    nombre: d.nombre,
    comuna: d.comuna,
    plan: d.plan,
    agendaHasta: d.agendaHasta,
    labores: laboresDeLaSemana(d.hoy, d.tareas, d.sugerencias),
    clima: d.clima,
    arboles: gruposDeArboles(d.arboles, d.huertos, d.sugerencias),
  };
}
