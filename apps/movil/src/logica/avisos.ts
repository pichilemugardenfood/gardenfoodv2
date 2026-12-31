import type { ClimaMovil, Labor, SemanaMovil } from "@contrato";
import { NOMBRES_DE_MES, sumarDias } from "./fechas";
import { porHacer } from "./labores";
import { minuscula, resumenDe, tituloDe } from "./textos";

export type Hora = 8 | 18;
/** Qué quiere recibir la persona en este teléfono. */
export interface Preferencias {
  /** null: todavía no se le ha preguntado. */
  encendidos: boolean | null;
  clima: boolean;
  tareas: boolean;
  consejos: boolean;
  hora: Hora;
}
export const DE_FABRICA: Preferencias = { encendidos: null, clima: true, tareas: true, consejos: true, hora: 8 };

export type Canal = "clima" | "tareas" | "consejos";
export interface Aviso { id: string; canal: Canal; titulo: string; texto: string; cuando: Date }

/** Algo que la persona dejó para un día y aún no hace. */
export interface Pendiente { id: string; fecha: string; titulo: string }

/** El pronóstico de más allá cambia mucho: avisar por él sería asustar por nada. */
const DIAS_DE_CLIMA = 3;
const DIAS_DE_TAREAS = 14;
/** Una tarea vieja se recuerda unos días; después ya es majadería. */
const DIAS_ATRASADA = 3;

/** Ese día a esa hora, en el reloj del teléfono. */
const aLas = (fecha: string, hora: number) => {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(a, m - 1, d, hora);
};
const diaDeSemana = (fecha: string) => aLas(fecha, 12).getDay();

/** «riega tu limonero, revisa tu ciruelo y 2 cosas más». */
function enLista(titulos: string[]): string {
  const [a, b, ...mas] = titulos.map(minuscula);
  if (!b) return a;
  return mas.length ? `${a}, ${b} y ${mas.length === 1 ? "1 cosa más" : `${mas.length} cosas más`}` : `${a} y ${b}`;
}
const mayuscula = (s: string) => s.charAt(0).toLocaleUpperCase("es-CL") + s.slice(1);

/** El primer día de cada racha: tres días de calor son un aviso, no tres. */
const rachas = (fechas: string[]) => {
  const f = [...new Set(fechas)].sort();
  return f.filter((x) => !f.includes(sumarDias(x, -1))).map((desde) => {
    let dias = 1;
    while (f.includes(sumarDias(desde, dias))) dias++;
    return { desde, dias };
  });
};

function delClima(avisos: ClimaMovil["avisos"], hoy: string): Aviso[] {
  const cerca = (f: string) => f >= hoy && f <= sumarDias(hoy, DIAS_DE_CLIMA);
  return avisos.flatMap((a): Aviso[] => {
    const uno = (fecha: string, hora: number, titulo: string, texto: string): Aviso => ({ id: `clima-${a.tipo}-${fecha}`, canal: "clima", titulo, texto, cuando: aLas(sumarDias(fecha, -1), hora) });
    // La helada cae de madrugada: se avisa la tarde antes, cuando aún se puede tapar. Cada noche cuenta.
    if (a.tipo === "helada") return a.fechas.filter(cerca).map((f) => uno(f, 18, a.severidad === "alta" ? "Esta noche viene una helada fuerte" : "Esta noche puede helar", "Tapa con una tela los brotes y las flores antes de que oscurezca."));
    const tramos = rachas(a.fechas).filter((r) => cerca(r.desde));
    if (a.tipo === "calor") return tramos.map((r) => uno(r.desde, 19, r.dias > 1 ? `Desde mañana, ${r.dias} días de mucho calor` : "Mañana viene mucho calor", "Riega temprano y da sombra a los más chicos."));
    if (a.tipo === "lluvia") {
      const sinRegar = /saltear/.test(a.detalle);
      // Una lluvia que no cambia lo que hay que hacer no merece interrumpir.
      if (!sinRegar && a.severidad === "baja") return [];
      return tramos.map((r) => uno(r.desde, 19, r.dias > 1 ? `Desde mañana llueve ${r.dias} días` : "Mañana va a llover", sinRegar ? "No hace falta regar." : "Mira tu huerto antes de regar."));
    }
    return [];
  });
}

function deTareas(pendientes: Pendiente[], hoy: string, hora: Hora, ahora: Date): Aviso[] {
  const porDia = new Map<string, Pendiente[]>();
  for (const p of pendientes) if (p.fecha >= hoy && p.fecha <= sumarDias(hoy, DIAS_DE_TAREAS)) porDia.set(p.fecha, [...(porDia.get(p.fecha) ?? []), p]);
  const avisos = [...porDia].map(([fecha, ps]): Aviso => ({
    id: `tareas-${fecha}`, canal: "tareas", cuando: aLas(fecha, hora),
    titulo: ps.length === 1 ? ps[0].titulo : `Hoy tienes ${ps.length} cosas por hacer`,
    texto: ps.length === 1 ? "Es lo que dejaste para hoy." : `${mayuscula(enLista(ps.map((p) => p.titulo)))}.`,
  }));
  const viejas = pendientes.filter((p) => p.fecha < hoy && p.fecha >= sumarDias(hoy, -DIAS_ATRASADA));
  const proximo = aLas(hoy, hora) > ahora ? hoy : sumarDias(hoy, 1);
  if (viejas.length && !porDia.has(proximo)) avisos.push({
    id: `tareas-${proximo}`, canal: "tareas", cuando: aLas(proximo, hora),
    titulo: viejas.length === 1 ? "Te quedó algo pendiente" : `Te quedaron ${viejas.length} cosas pendientes`,
    texto: `${mayuscula(enLista(viejas.map((p) => p.titulo)))}.`,
  });
  return avisos;
}

/** Dos veces por semana: el lunes, todo lo que viene; el jueves, solo lo primero. */
function deConsejos(semana: SemanaMovil, hoy: string, hora: Hora, ocupados: Set<string>): Aviso[] {
  const sugeridas = porHacer(semana.labores.filter((l) => l.estado === "sugerida"), hoy);
  if (semana.arboles.length === 0) return [];
  return Array.from({ length: 7 }, (_, i) => sumarDias(hoy, i)).flatMap((fecha): Aviso[] => {
    const dia = diaDeSemana(fecha);
    if ((dia !== 1 && dia !== 4) || ocupados.has(fecha)) return [];
    const base = { id: `consejos-${fecha}`, canal: "consejos" as const, cuando: aLas(fecha, hora) };
    // Lo que se sugiere es de este mes; del próximo solo se sabe que hay algo nuevo.
    if (fecha.slice(0, 7) !== hoy.slice(0, 7)) return [{ ...base, titulo: `Lo de ${NOMBRES_DE_MES[Number(fecha.slice(5, 7)) - 1]} en tu huerto`, texto: "Cambió el mes. Mira qué les toca a tus árboles." }];
    if (sugeridas.length === 0) return [];
    if (dia === 1) return [{ ...base, titulo: "Esta semana en tu huerto", texto: `${mayuscula(enLista(sugeridas.map(tituloDe)))}.` }];
    return [{ ...base, titulo: tituloDe(sugeridas[0]), texto: `${resumenDe(sugeridas[0])}.`.replace(/\.\.$/, ".") }];
  });
}

/**
 * Todo lo que hay que avisar desde ahora, en orden. Se calcula completo cada
 * vez y reemplaza a lo anterior: así, lo que ya se hizo deja de avisarse.
 *
 * `deFondo`: la persona no está mirando la app. Solo entonces una helada que
 * apareció tarde se avisa al tiro, una sola vez (`yaAvisados`).
 */
export function avisosPorMandar(d: { semana: SemanaMovil; pendientes: Pendiente[]; prefs: Preferencias; ahora: Date; hoy: string; deFondo?: boolean; yaAvisados?: string[] }): Aviso[] {
  const { semana, prefs, ahora, hoy } = d;
  if (!prefs.encendidos) return [];
  // Una copia vieja de la semana trae un pronóstico viejo.
  const clima = prefs.clima && semana.hoy >= sumarDias(hoy, -1) ? delClima(semana.clima?.avisos ?? [], hoy) : [];
  const tareas = prefs.tareas ? deTareas(d.pendientes, hoy, prefs.hora, ahora) : [];
  const consejos = prefs.consejos ? deConsejos(semana, hoy, prefs.hora, new Set(tareas.map((t) => t.id.slice(7)))) : [];
  return [...clima, ...tareas, ...consejos]
    .flatMap((a) => {
      if (a.cuando > ahora) return [a];
      const aTiempo = d.deFondo && a.id.startsWith("clima-helada") && ahora < aLas(a.id.slice(-10), 4) && !d.yaAvisados?.includes(a.id);
      return aTiempo ? [{ ...a, cuando: new Date(ahora.getTime() + 60_000) }] : [];
    })
    .sort((a, b) => a.cuando.getTime() - b.cuando.getTime());
}

type FilaTarea = { id: string; fecha: string; especie: string | null; tipo: Labor["tipo"]; texto: string };

/**
 * Lo pendiente que está en la base, corregido con lo que se ve en pantalla: lo
 * recién hecho ya no va, y lo recién anotado sí, aunque no haya señal.
 */
export function pendientesDe(filas: FilaTarea[], semana: SemanaMovil): Pendiente[] {
  const nombreDe = (e: string | null) => semana.arboles.find((a) => a.especie === e)?.especieNombre ?? e;
  const enPantalla = new Map(semana.labores.map((l) => [l.id, l]));
  const deLaBase = filas.filter((f) => !enPantalla.has(f.id)).map((f) => ({ id: f.id, fecha: f.fecha, titulo: tituloDe({ tipo: f.tipo, especieNombre: nombreDe(f.especie), arboles: null, detalle: f.texto }) }));
  const deLaSemana = semana.labores.filter((l) => l.estado === "pendiente" && l.fecha).map((l) => ({ id: l.id, fecha: l.fecha!, titulo: tituloDe(l) }));
  return [...deLaSemana, ...deLaBase].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export const textoHora = (h: Hora) => (h === 8 ? "8 de la mañana" : "6 de la tarde");
