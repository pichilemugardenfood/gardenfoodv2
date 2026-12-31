/**
 * Huerto de ejemplo de la app móvil: `apps/movil/src/datos/ejemplo.json` y las
 * fichas de sus árboles, `ejemplo-fichas.json`.
 *
 *   pnpm exec tsx scripts/generar_ejemplo_movil.mts
 *
 * Es lo que ve quien abre la app sin cuenta. El huerto es inventado, pero las
 * labores salen del mismo motor que usan las cuentas reales, una lista por mes.
 * Usa las copias de respaldo del repositorio: no consulta la base.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { evaluarEspecieEnZona } from "@/lib/agronomy/aptitud";
import { buscarComuna } from "@/lib/agronomy/comunas";
import { armarSugerencias } from "@/lib/calendario/armar-sugerencias";
import { gruposPlantados } from "@/lib/calendario/especies-plantadas";
import { pronosticoDesdeMet, type RespuestaMet } from "@/lib/climate/met-norway";
import { armarFicha } from "@/lib/movil/ficha";
import { climaMovil, gruposDeArboles, laboresDeLaSemana } from "@/lib/movil/semana";
import type { RiegoBasePayload } from "@/lib/riego/actions";
import { ZONAS } from "../tests/helpers/zonas-desde-csv";

const COMUNA = "Pichilemu";
const ZONA_RIEGO = "C2"; // dim_comunas.zona_riego_id de Pichilemu
const arboles = [
  { especie: "Duraznero", cantidad: 2, huertoId: null, edadN: 4, copaM: 2 },
  { especie: "Limonero", cantidad: 1, huertoId: null, edadN: 3, copaM: 2 },
  { especie: "Ciruelo", cantidad: 1, huertoId: null, edadN: 4, copaM: 2 },
];

type Fila = Record<string, unknown>;
const snap = JSON.parse(readFileSync("tests/fixtures/riego_base.json", "utf8")) as Record<string, Fila[]>;
const n = (v: unknown, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const base = (especie: string) => {
  const f = snap.especies.find((e) => e.especie === especie)!;
  return {
    mensual: snap.mensual.filter((m) => m.especie === especie).map((r) => ({
      especie, mes: n(r.mes), etapa: r.etapa, diasMin: n(r.dias_min), diasMax: n(r.dias_max),
      litrosMin: n(r.litros_min), litrosMax: n(r.litros_max), reposo: n(r.reposo),
    })),
    etapas: [],
    suelos: snap.suelos.map((r) => ({ clave: r.clave, factor: n(r.factor, 1) })),
    zonas: snap.zonas.map((r) => ({ clave: r.clave, factorClima: n(r.factor_clima, 1), desfase: n(r.desfase) })),
    edades: snap.edades.map((r) => ({ n: n(r.n), factorLitros: n(r.factor_litros, 1), factorDias: n(r.factor_dias, 1) })),
    niveles: snap.niveles.map((r) => ({ nivel: n(r.nivel), factorRiego: n(r.factor_riego) })),
    especie: { mantencionL: n(f.mantencion_l ?? f.riego_mantencion_l), copaRefM: n(f.copa_ref_m, 2) },
  } as unknown as RiegoBasePayload;
};

const grupos = gruposPlantados(arboles, []);
const comuna = buscarComuna(COMUNA)!;
const meses = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => {
    const mes = i + 1;
    const sugerencias = armarSugerencias({
      grupos, mes, suelo: "M", comunaDe: () => comuna,
      zonasRiego: new Map([[comuna.comuna, ZONA_RIEGO]]),
      bases: new Map(grupos.map((g) => [g.especie, base(g.especie)])),
    });
    return [mes, {
      labores: laboresDeLaSemana(`2026-${String(mes).padStart(2, "0")}-15`, [], sugerencias),
      arboles: gruposDeArboles(arboles, [], sugerencias),
    }];
  }),
);

// Un pronóstico real de Pichilemu; la app corre las fechas para que empiece hoy.
const met = JSON.parse(readFileSync("tests/fixtures/met-norway-pichilemu.json", "utf8")) as RespuestaMet;
const clima = climaMovil(pronosticoDesdeMet(met, comuna.lat, comuna.lng, new Date("2026-12-14T18:30:00Z")), [], {
  texto: "MET Norway",
  url: "https://www.met.no/en/free-meteorological-data/Licensing-and-crediting",
});

writeFileSync("apps/movil/src/datos/ejemplo.json", JSON.stringify({ comuna: COMUNA, clima, meses }, null, 1) + "\n");
const enero = meses[1].labores;
console.log(enero.map((l) => `${l.tipo} ${l.especie}: ${l.detalle} ${JSON.stringify(l.riego)} ${JSON.stringify(l.guia)}`).join("\n"));
console.log("por mes:", Object.values(meses).map((m) => m.labores.length).join(" "));

const fichas = Object.fromEntries(arboles.map(({ especie }) => {
  const aptitud = evaluarEspecieEnZona(especie, COMUNA);
  return [especie, armarFicha({ especie, comuna: COMUNA, aptitud, region: ZONAS[aptitud.zonaId].region, zonaRiego: ZONA_RIEGO, suelo: null, base: base(especie), cerrada: null, mes: 1 })];
}));
writeFileSync("apps/movil/src/datos/ejemplo-fichas.json", JSON.stringify(fichas) + "\n");
console.log("fichas:", Object.entries(fichas).map(([e, f]) => `${e} ${f?.seDa} riego ${f?.cuidados?.riego ? "sí" : "NO"} abono ${f?.cuidados?.nutricion?.region ?? "NO"} etapas ${f?.cuidados?.etapas?.lista.length}`).join(" · "));
