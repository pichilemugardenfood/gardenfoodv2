import type { Sugerencia } from "@/components/calendario/CalendarioView";
import {
  getEspeciePorDbKey,
  getFenologia,
  getTareasDelMes as getTareasAgronomicasDelMes,
} from "@/lib/agronomy";
import { comunaDeUbicacion } from "@/lib/agronomy/aptitud";
import { buscarComuna } from "@/lib/agronomy/comunas";
import { construirLineaVida, esSiempreverde, etapaDelMes } from "@/lib/agronomy/lineaVida";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { dondeEsta, fraseRiego, gruposPlantados, origenDe, type RiegoArbol } from "@/lib/calendario/especies-plantadas";
import { MESES } from "@/lib/fechas";
import { getArboles, getHuertos, getPerfil } from "@/lib/huerto/data";
import { calcularRiego, type SueloId, type ZonaRiegoId } from "@/lib/riego";
import { getRiegoBase } from "@/lib/riego/actions";
import { createClient } from "@/lib/supabase/server";

/** Zona de riego de cada comuna (`dim_comunas.zona_riego_id`), solo las pedidas. */
async function zonasDeRiego(comunas: string[]): Promise<Map<string, ZonaRiegoId>> {
  const zonas = new Map<string, ZonaRiegoId>();
  if (comunas.length === 0) return zonas;
  const supabase = await createClient();
  const { data } = await supabase.from("dim_comunas").select("comuna, zona_riego_id").in("comuna", comunas);
  for (const fila of data ?? []) {
    if (fila.zona_riego_id) zonas.set(fila.comuna as string, fila.zona_riego_id as ZonaRiegoId);
  }
  return zonas;
}

/**
 * Tareas que tocan este mes para lo que el usuario tiene plantado, por huerto.
 *
 * Cruza, para cada grupo de árboles (huerto + especie):
 * - los árboles del mapa (`gf_arboles`): cuántos son, su copa, edad y riego;
 * - el lugar del huerto: su comuna da la zona de riego y la macrozona;
 * - la base agronómica: litros y frecuencia (`fact_riego_mes` y factores),
 *   etapa del mes en esa macrozona (fenología) y el calendario de nutrición
 *   y sanidad de la especie.
 *
 * El calendario de nutrición y sanidad es uno por especie para todo el país:
 * la base no lo separa por zona, así que esas dos no cambian con el lugar.
 *
 * `mes` es 1..12.
 */
export async function sugerenciasDelMes(userId: string, mes: number): Promise<Sugerencia[]> {
  await asegurarBaseAgro();
  const [arboles, huertos, perfil] = await Promise.all([getArboles(userId), getHuertos(userId), getPerfil(userId)]);
  const grupos = gruposPlantados(arboles, huertos);
  if (grupos.length === 0) return [];

  const centroDe = new Map(huertos.map((h) => [h.id, h.centro]));
  const comunaDe = (huertoId: string | null) => {
    const { comuna } = comunaDeUbicacion(huertoId ? centroDe.get(huertoId) : null, perfil?.comuna);
    return comuna ? (buscarComuna(comuna) ?? null) : null;
  };

  const comunas = [...new Set(grupos.map((g) => comunaDe(g.huertoId)?.comuna).filter((c): c is string => !!c))];
  const especies = [...new Set(grupos.map((g) => g.especie))];
  const [zonasRiego, bases] = await Promise.all([
    zonasDeRiego(comunas),
    Promise.all(especies.map(async (e) => [e, await getRiegoBase(e)] as const)).then((pares) => new Map(pares)),
  ]);

  const suelo = (perfil?.tipoSuelo as SueloId | null) ?? null;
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
      });
    }
  }
  return sugerencias;
}
