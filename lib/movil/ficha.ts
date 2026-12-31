import { getConsejos, getEspeciePorDbKey, getFenologia, getFicha, getMacrozona } from "@/lib/agronomy";
import type { AptitudEspecie } from "@/lib/agronomy/aptitud";
import { factoresEdad, guiaRegional, medidaCasera, METODOS_GUIA, regionDeZona, textoGramos } from "@/lib/agronomy/fertilizacion";
import type { RangoEdad } from "@/lib/agronomy/fertilizacion-tipos";
import { construirLineaVida, esSiempreverde } from "@/lib/agronomy/lineaVida";
import { tiraDeEspecie } from "@/lib/landing/tira";
import { calcularRiego } from "@/lib/riego/calc";
import type { RiegoBasePayload } from "@/lib/riego/actions";
import type { SueloId, ZonaRiegoId } from "@/lib/riego/datos";
import type { CuidadosMovil, DatoFicha, FichaMovil } from "./contrato";

const TAMANO: Record<"chico" | "mediano" | "grande", RangoEdad> = { chico: "recien", mediano: "formacion", grande: "adulto" };

const datos = (d: Record<string, string>, sin: string[] = []): DatoFicha[] =>
  Object.entries(d).flatMap(([nombre, valor]) => (valor && !sin.includes(nombre) ? [{ nombre, valor }] : []));

/** Los 12 meses de riego para cada tamaño: el mismo cálculo de la ficha web. */
function riego(especie: string, base: RiegoBasePayload | null, suelo: SueloId | null, zona: ZonaRiegoId): CuidadosMovil["riego"] {
  const tierra = base?.suelos.find((s) => s.clave === (suelo ?? "M"));
  if (!base || !tierra) return null;
  const porEdad = base.edades.map((e) => ({
    edadN: e.n,
    meses: base.mensual.flatMap((m) => {
      const r = calcularRiego({ dbKey: especie, mes: m.mes, zonaRiego: zona, suelo: tierra.clave as SueloId, edadN: e.n, copaM: base.especie?.copaRefM ?? 2, humedad: 2 }, base);
      return r ? [{ mes: m.mes, etapa: r.etapa, litros: r.litros, litrosMin: r.litrosMin, litrosMax: r.litrosMax, cadaDias: r.cadaDias, reposo: m.reposo === 1 }] : [];
    }),
  }));
  return porEdad.length > 0 && porEdad.every((e) => e.meses.length === 12) ? { suelo: tierra.clave as SueloId, sueloElegido: suelo !== null, porEdad } : null;
}

/** La guía de abonos de su región. Si no la cubre, no se muestra la de otra. */
function nutricion(especie: string, regionDeSuZona: string | null): CuidadosMovil["nutricion"] {
  const region = regionDeZona(especie, regionDeSuZona);
  if (!region) return null;
  const factor = factoresEdad();
  const guias = METODOS_GUIA.flatMap((m) => guiaRegional(especie, region, m.id) ?? []);
  if (guias.length === 0) return null;
  return {
    region,
    nota: guias[0].nota,
    programas: guias.map((g) => ({
      metodo: g.metodo,
      momentos: g.momentos.map((m) => ({
        meses: m.meses,
        veces: m.veces,
        cadaDias: m.cadaDias,
        productos: m.productos.map((p) => {
          const dosis = (t: keyof typeof TAMANO) => {
            const g = p.gramos * factor[TAMANO[t]];
            return { gramos: textoGramos(g), medida: medidaCasera(g, p.producto).texto };
          };
          const nombre = p.producto ?? p.nutriente;
          return {
            nombre,
            // «Urea» no dice que es nitrógeno; «Nitrato de calcio» sí dice calcio.
            aporta: nombre.toLowerCase().includes(p.nutriente.toLowerCase()) ? null : p.nutriente,
            dosis: { chico: dosis("chico"), mediano: dosis("mediano"), grande: dosis("grande") },
          };
        }),
      })),
    })),
  };
}

/**
 * La ficha de una especie en un lugar, con lo mismo que muestra la web. `null`
 * si la especie no existe. Con `cerrada`, solo la portada: los cuidados no
 * salen del servidor.
 */
export function armarFicha(d: {
  especie: string;
  comuna: string | null;
  aptitud: AptitudEspecie;
  /** Región de su zona agroclimática (`dim_zonas_agro`), o null si no se sabe. */
  region: string | null;
  zonaRiego: ZonaRiegoId;
  suelo: SueloId | null;
  base: RiegoBasePayload | null;
  cerrada: FichaMovil["cerrada"];
  /** 1 a 12. */
  mes: number;
}): FichaMovil | null {
  const especie = getEspeciePorDbKey(d.especie);
  const ficha = getFicha(d.especie);
  if (!especie || !ficha) return null;
  const { zonaId, esDefault } = d.aptitud;

  const cuidados = (): CuidadosMovil => {
    const fechas = getFenologia(d.especie, zonaId);
    const linea = fechas ? construirLineaVida(fechas, { siempreverde: esSiempreverde(especie.grupo) }) : null;
    return {
      calendario: ficha.cal.map((c, i) => ({ mes: i + 1, etapa: c.etapa, riego: c.riego, nutricion: c.nutr, sanidad: c.san, atencion: c.alerta })),
      riego: riego(d.especie, d.base, d.suelo, d.zonaRiego),
      nutricion: esDefault ? null : nutricion(d.especie, d.region),
      sanidad: ficha.san.map((s) => ({ nombre: s.nombre, mira: s.sintoma, epoca: s.epoca, organico: s.org, quimico: s.quim, porque: s.fisiologia })),
      poda: ficha.poda.map((p) => ({ tipo: p.tipo, cuando: p.cuando, que: p.que, herramientas: p.herr, porque: p.porque, error: p.error })),
      cosecha: datos(ficha.cos),
      etapas: linea
        ? {
            lista: linea.etapas.map((e) => ({ nombre: e.nombre, rango: e.rango, meses: e.meses.map((m) => m + 1), ver: e.ver, hacer: e.hacer, dato: e.dato })),
            nota: [linea.nota, fechas?.notas].filter(Boolean).join(" ") || null,
          }
        : null,
      consejos: getConsejos(d.especie),
      // Las zonas van con número («3-5 SÍ»): en la app eso lo dice `seDa` para su comuna.
      datos: datos(ficha.desc, ["Zonas recomendadas"]),
    };
  };

  return {
    especie: especie.dbKey,
    especieNombre: especie.nombre,
    cientifico: ficha.nc,
    grupo: especie.grupo,
    dificultad: especie.dificultad,
    descripcion: especie.descripcion || null,
    comuna: d.comuna,
    seDa: d.aptitud.estado,
    razon: d.aptitud.estado === "si" ? null : d.aptitud.razon,
    mes: d.mes,
    ano: tiraDeEspecie(d.especie, esDefault ? undefined : getMacrozona(zonaId)).meses,
    resumen: [
      ["Suelo", "Suelo"],
      ["Agua", "Requerimiento hídrico"],
      ["Sol", "Exposición solar"],
      ["Da fruta en", "Tiempo hasta producción"],
    ].flatMap(([nombre, campo]) => (ficha.desc[campo] ? [{ nombre, valor: ficha.desc[campo] }] : [])),
    cerrada: d.cerrada,
    cuidados: d.cerrada ? null : cuidados(),
  };
}
