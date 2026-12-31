import type { Sugerencia } from "@/components/calendario/CalendarioView";
import {
  getEspeciePorDbKey,
  getFenologia,
  getTareasDelMes as getTareasAgronomicasDelMes,
  type ComunaEntry,
} from "@/lib/agronomy";
import { construirLineaVida, esSiempreverde, etapaDelMes } from "@/lib/agronomy/lineaVida";
import { dondeEsta, fraseRiego, origenDe, resumenRiego, type GrupoPlantado, type RiegoArbol } from "@/lib/calendario/especies-plantadas";
import { MESES } from "@/lib/fechas";
import { calcularRiego, type SueloId, type ZonaRiegoId } from "@/lib/riego";
import type { RiegoBasePayload } from "@/lib/riego/actions";

/**
 * Tareas que tocan en un mes para cada grupo de árboles (huerto + especie).
 *
 * Parte pura de `sugerenciasDelMes`: recibe todo ya leído. La usan la agenda
 * de la web, la app móvil (`/api/v1/semana`) y el huerto de ejemplo de la app
 * (`scripts/generar_ejemplo_movil.mts`), para que las tres digan lo mismo.
 *
 * `mes` es 1..12.
 */
export function armarSugerencias({
  grupos,
  mes,
  suelo,
  comunaDe,
  zonasRiego,
  bases,
}: {
  grupos: GrupoPlantado[];
  mes: number;
  suelo: SueloId | null;
  comunaDe: (huertoId: string | null) => ComunaEntry | null;
  /** Zona de riego por nombre de comuna. */
  zonasRiego: Map<string, ZonaRiegoId>;
  /** Base de riego por especie. */
  bases: Map<string, RiegoBasePayload | null>;
}): Sugerencia[] {
  const nombreMes = MESES[mes - 1];
  const sugerencias: Sugerencia[] = [];

  for (const g of grupos) {
    const especie = getEspeciePorDbKey(g.especie);
    if (!especie) continue;
    const comuna = comunaDe(g.huertoId);

    // Etapa del mes en la macrozona del huerto.
    const fenologia = comuna ? getFenologia(especie.dbKey, comuna.zonaId) : null;
    const linea = fenologia ? construirLineaVida(fenologia, { siempreverde: esSiempreverde(especie.grupo) }) : null;
    const etapa = linea ? (etapaDelMes(linea, mes - 1)?.nombre ?? null) : null;

    // Riego calculado para cada árbol del grupo, en la zona de riego del huerto.
    const zonaRiego = comuna ? zonasRiego.get(comuna.comuna) : undefined;
    const base = bases.get(g.especie);
    const riegos: RiegoArbol[] = [];
    if (zonaRiego && base) {
      for (const a of g.arboles) {
        const r = calcularRiego(
          { dbKey: especie.dbKey, mes, zonaRiego, suelo, edadN: a.edadN, copaM: a.copaM, caudalLH: a.caudalLH },
          base,
        );
        if (r) riegos.push(r);
      }
    }
    const metodos = new Set(g.arboles.map((a) => a.metodoRiego ?? null));
    const riegoCalculado = fraseRiego(riegos, { metodo: metodos.size === 1 ? [...metodos][0] : null });
    const riego = riegoCalculado ? resumenRiego(riegos) : null;
    // Sin copa o edad registradas el cálculo usa un árbol adulto de copa media.
    const medidos = g.arboles.every((a) => a.copaM != null && a.edadN != null);

    const comun = {
      dbKey: especie.dbKey,
      mes: nombreMes,
      donde: dondeEsta(g),
      huerto: g.huerto,
      arboles: g.total,
      lugar: comuna?.comuna ?? null,
      etapa,
      estimado: false,
    };
    const delMes = getTareasAgronomicasDelMes(especie.dbKey, nombreMes);
    let hayRiego = false;
    for (const t of delMes) {
      const esRiego = t.tipo === "riego";
      hayRiego ||= esRiego;
      sugerencias.push({
        ...comun,
        tipo: t.tipo,
        descripcion: esRiego && riegoCalculado ? riegoCalculado : t.descripcion,
        estimado: esRiego && !!riegoCalculado && !medidos,
        origenId: origenDe(g, t.tipo),
        ...(esRiego && riego ? { riego } : {}),
      });
    }
    // El calendario general puede no pedir riego este mes y la zona del huerto sí.
    if (!hayRiego && riegoCalculado) {
      sugerencias.push({
        ...comun,
        tipo: "riego",
        descripcion: riegoCalculado,
        estimado: !medidos,
        origenId: origenDe(g, "riego"),
        ...(riego ? { riego } : {}),
      });
    }
  }
  return sugerencias;
}
