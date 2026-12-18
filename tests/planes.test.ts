import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ESPECIES } from "@/lib/agronomy/especies";
import { EDITORIAL } from "@/lib/agronomy/especies.editorial";
import { indiceAbierto, leccionAbierta, leccionesCerradas } from "@/lib/aprende/logica";
import type { Indice, LeccionResumen } from "@/lib/aprende/tipos";
import { logrosVisibles, type Logro } from "@/lib/cosechas/logros";
import {
  AVISO_ESTANDAR,
  VARIABLES_DEL_AVISO,
  ahorroAnualPct,
  avisoDeCampana,
  bloqueoDeEspecie,
  mejorasDeCampana,
  cabeOtro,
  cobroDe,
  sumarMesesAFecha,
  cuposDe,
  diaFueraDeAgenda,
  diasQueQuedan,
  esPlanDePago,
  especiesDelPlan,
  fichaAbierta,
  puedeElegirEspecie,
  formatoCLP,
  mesesQuePagaElAnual,
  precioAlMes,
  precioDe,
  precioFundador,
  textoDescuento,
  ultimoDiaDeAgenda,
} from "@/lib/planes/logica";
import { NOMBRE_ORIGEN, ORIGENES, esOrigen } from "@/lib/planes/origenes";
import type { Campana, Plan } from "@/lib/planes/tipos";

const plan = (p: Partial<Plan>): Plan => ({
  clave: "gratuito", orden: 1, nombre: "Gratis", paraQuien: "", dePago: false, precioMensual: 0, precioAnual: 0,
  limiteEspecies: 3, limiteHuertos: 1, especies: "todas", diasCalendario: 14, logrosLibres: 3,
  analitica: false, anuncios: true, yemaCompleto: false, clima: false, incluye: [], proximamente: [], ...p,
});
const campana = { especiesGratis: 5, yemaCompleto: false, descuentoPct: 15, descuentoMeses: 12 } as Campana;

describe("planes: precios", () => {
  it("solo los tres planes pagados son de pago", () => {
    expect(["basico", "intermedio", "full"].every(esPlanDePago)).toBe(true);
    expect(["gratuito", "admin", "huertero", "cosecha", null, undefined].some((p) => esPlanDePago(p))).toBe(false);
  });
  it("elige el precio del período y lo escribe en pesos", () => {
    const basico = plan({ precioMensual: 2990, precioAnual: 24990 });
    expect(precioDe(basico, "monthly")).toBe(2990);
    expect(precioDe(basico, "yearly")).toBe(24990);
    expect(formatoCLP(24990)).toBe("$24.990");
  });
  it("el precio fundador nunca supera el descuento prometido", () => {
    for (const precio of [2990, 5990, 10990, 24990, 47990, 87990]) {
      const f = precioFundador(precio, 15);
      expect(f).toBeLessThanOrEqual(precio * 0.85);
      expect(f % 10).toBe(0);
      expect(precio * 0.85 - f).toBeLessThan(10);
    }
    expect(precioFundador(2990, 0)).toBe(2990);
  });
  it("el anual equivale a unas 8 mensualidades", () => {
    expect(mesesQuePagaElAnual({ precioMensual: 2990, precioAnual: 24990 })).toBe(8);
    expect(mesesQuePagaElAnual({ precioMensual: 0, precioAnual: 0 })).toBe(12);
  });
  it("describe el descuento", () => {
    expect(textoDescuento(15, 12)).toBe("15% de descuento durante el primer año");
    expect(textoDescuento(15, 6)).toBe("15% de descuento durante los primeros 6 meses");
    expect(textoDescuento(15, null)).toBe("15% de descuento para siempre");
  });
  it("el precio al mes del anual es el total repartido en 12, a la decena", () => {
    const full = plan({ precioMensual: 10990, precioAnual: 87990 });
    expect(precioAlMes(full, "monthly")).toBe(10990);
    expect(precioAlMes(full, "yearly")).toBe(7330);
    expect(precioAlMes(plan({ precioMensual: 2990, precioAnual: 24990 }), "yearly")).toBe(2080);
    expect(precioAlMes(plan({}), "yearly")).toBe(0);
  });
});

describe("planes: descuento fundador al contratar", () => {
  const fundador = { descuentoPct: 15, descuentoMeses: 12 };
  it("sin estar en la lista se cobra el precio de lista", () => {
    expect(cobroDe(5990, null, "2026-12-15")).toEqual({ monto: 5990, precioLista: 5990, descuentoPct: null, descuentoHasta: null });
  });
  it("en la lista se cobra con descuento y se guarda hasta cuándo rige", () => {
    expect(cobroDe(5990, fundador, "2026-12-15")).toEqual({ monto: 5090, precioLista: 5990, descuentoPct: 15, descuentoHasta: "2027-12-15" });
    expect(cobroDe(87990, fundador, "2026-12-15").monto).toBe(74790);
  });
  it("el descuento fundador sin plazo no vence", () => {
    expect(cobroDe(87990, { descuentoPct: 15, descuentoMeses: null }, "2026-12-16")).toEqual({
      monto: 74790,
      precioLista: 87990,
      descuentoPct: 15,
      descuentoHasta: null,
    });
  });
  it("suma meses sin saltarse el fin de mes", () => {
    expect(sumarMesesAFecha("2026-12-15", 12)).toBe("2027-12-15");
    expect(sumarMesesAFecha("2027-01-31", 1)).toBe("2027-02-28");
    expect(sumarMesesAFecha("2026-11-30", 3)).toBe("2027-02-28");
    expect(sumarMesesAFecha("2028-02-29", 12)).toBe("2029-02-28");
  });
  it("el ahorro anual que se anuncia es el menor de los planes", () => {
    expect(ahorroAnualPct([{ precioMensual: 2990, precioAnual: 24990 }, { precioMensual: 5990, precioAnual: 47990 }, { precioMensual: 10990, precioAnual: 87990 }])).toBe(30);
    expect(ahorroAnualPct([{ precioMensual: 0, precioAnual: 0 }])).toBe(0);
    expect(ahorroAnualPct([{ precioMensual: 1000, precioAnual: 12000 }])).toBe(0);
  });
});

describe("planes: cupos", () => {
  it("el cupo es de especies, sin tope de árboles; la campaña solo sube el gratuito", () => {
    expect(cuposDe(plan({}), null)[0]).toBe("3 especies a elección, sin tope de árboles");
    expect(cuposDe(plan({}), campana)[0]).toBe("5 especies a elección, sin tope de árboles");
    const basico = plan({ clave: "basico", dePago: true, limiteEspecies: 15 });
    expect(cuposDe(basico, campana)).toEqual(cuposDe(basico, null));
    expect(cuposDe(basico, null)[0]).toBe("Hasta 15 especies a elección, sin tope de árboles");
  });
  it("la campaña nunca baja el cupo", () => {
    expect(especiesDelPlan(plan({ limiteEspecies: 8 }), campana)).toBe(8);
    expect(especiesDelPlan(plan({}), campana)).toBe(5);
    expect(especiesDelPlan(plan({ clave: "full", limiteEspecies: null }), campana)).toBeNull();
  });
  it("sin límite", () => {
    expect(cuposDe(plan({ clave: "intermedio", dePago: true, limiteEspecies: null, limiteHuertos: 3 }), null)).toEqual([
      "Todas las especies, sin tope de árboles",
      "Hasta 3 huertos",
    ]);
    expect(cabeOtro(100, null)).toBe(true);
    expect(cabeOtro(2, 3)).toBe(true);
    expect(cabeOtro(3, 3)).toBe(false);
  });
});

describe("planes: especies elegidas", () => {
  const cupo = (elegidas: string[], limite: number | null, soloFaciles = false) => ({ elegidas, limite, soloFaciles });
  it("mientras queda cupo se puede elegir cualquiera y leer todas las fichas", () => {
    expect(puedeElegirEspecie("Damasco", cupo(["Ciruelo"], 3))).toBe(true);
    expect(fichaAbierta("Palto", cupo(["Ciruelo", "Duraznero"], 3))).toBe(true);
  });
  it("con el cupo completo solo las elegidas", () => {
    const elegidas = ["Ciruelo", "Duraznero", "Damasco"];
    expect(puedeElegirEspecie("Damasco", cupo(elegidas, 3))).toBe(true);
    expect(puedeElegirEspecie("Palto", cupo(elegidas, 3))).toBe(false);
    expect(fichaAbierta("Damasco", cupo(elegidas, 3))).toBe(true);
    expect(fichaAbierta("Palto", cupo(elegidas, 3))).toBe(false);
    expect(bloqueoDeEspecie("Palto", cupo(elegidas, 3))).toBe("cupo");
  });
  it("quien tiene más especies que su cupo las conserva, pero no suma otras", () => {
    const elegidas = ["Ciruelo", "Duraznero", "Damasco", "Peral"];
    expect(puedeElegirEspecie("Peral", cupo(elegidas, 3))).toBe(true);
    expect(puedeElegirEspecie("Palto", cupo(elegidas, 3))).toBe(false);
  });
  it("sin tope, todo abierto", () => {
    expect(puedeElegirEspecie("Palto", cupo(["a", "b", "c", "d"], null))).toBe(true);
    expect(fichaAbierta("Palto", cupo([], null))).toBe(true);
  });
  it("un plan de especies fáciles cierra las moderadas y avanzadas aunque quede cupo", () => {
    expect(bloqueoDeEspecie("Duraznero", cupo([], 15, true))).toBeNull();
    expect(bloqueoDeEspecie("Damasco", cupo([], 15, true))).toBe("dificultad");
    expect(bloqueoDeEspecie("Palto", cupo([], 15, true))).toBe("dificultad");
    expect(fichaAbierta("Cerezo", cupo([], 15, true))).toBe(false);
  });
  it("una especie no fácil ya elegida sigue abierta", () => {
    expect(puedeElegirEspecie("Damasco", cupo(["Damasco"], 15, true))).toBe(true);
  });
  it("las fáciles del catálogo existen y las moderadas no lo son", () => {
    const faciles = ESPECIES.filter((e) => e.dificultad === "Fácil");
    expect(faciles.length).toBeGreaterThan(0);
    expect(ESPECIES.find((e) => e.dbKey === "Cerezo")?.dificultad).not.toBe("Fácil");
  });
  it("el texto de cupos dice «fáciles» cuando el plan lo pide", () => {
    expect(cuposDe(plan({ clave: "basico", dePago: true, limiteEspecies: 15, especies: "faciles" }), null)[0]).toBe(
      "Hasta 15 especies fáciles a elección, sin tope de árboles",
    );
  });
});

describe("planes: agenda y campaña en el tiempo", () => {
  it("14 días cuentan desde hoy", () => {
    expect(ultimoDiaDeAgenda("2026-12-15", 14)).toBe("2026-12-28");
    expect(ultimoDiaDeAgenda("2026-12-25", 14)).toBe("2027-01-07");
    expect(ultimoDiaDeAgenda("2026-12-15", null)).toBeNull();
    expect(diaFueraDeAgenda("2026-12-28", "2026-12-28")).toBe(false);
    expect(diaFueraDeAgenda("2026-12-29", "2026-12-28")).toBe(true);
    expect(diaFueraDeAgenda("2030-01-01", null)).toBe(false);
  });
  it("días que quedan de campaña, con el último incluido", () => {
    expect(diasQueQuedan("2026-12-15", "2026-12-15")).toBe(1);
    expect(diasQueQuedan("2026-12-15", "2027-12-15")).toBe(366);
    expect(diasQueQuedan("2026-12-15", null)).toBeNull();
  });
});

describe("planes: logros y Yema", () => {
  const logros = Array.from({ length: 6 }, (_, i) => ({ id: String(i) }) as Logro);
  it("el plan muestra los primeros logros o todos", () => {
    expect(logrosVisibles(logros, 3).map((l) => l.id)).toEqual(["0", "1", "2"]);
    expect(logrosVisibles(logros, null)).toHaveLength(6);
  });

  const res = (id: string): LeccionResumen => ({ id, titulo: id, ilustracion: "arbol", tarjetas: 2, preguntas: 5, especies: [] });
  const indice: Indice = [
    { id: "raiz", nombre: "Raíz", bajada: "", modulos: [
      { id: "R-S01", titulo: "Uno", tipo: "semana", semana: 1, libre: true, lecciones: [res("R1.1"), res("R1.2")] },
      { id: "R-S02", titulo: "Dos", tipo: "semana", semana: 2, libre: false, lecciones: [res("R2.1")] },
    ] },
    { id: "caduca", nombre: "Hoja caduca", bajada: "", modulos: [
      { id: "C-S06", titulo: "Seis", tipo: "semana", semana: 6, libre: false, lecciones: [res("C6.1"), res("C6.2")] },
    ] },
  ];
  it("sin Yema completo solo queda el módulo libre", () => {
    const abierto = indiceAbierto(indice, false);
    expect(abierto.map((n) => n.id)).toEqual(["raiz"]);
    expect(abierto[0].modulos.map((m) => m.id)).toEqual(["R-S01"]);
    expect(leccionesCerradas(indice, false)).toEqual([{ nivel: "Raíz", lecciones: 1 }, { nivel: "Hoja caduca", lecciones: 2 }]);
    expect(leccionAbierta(indice, "R1.2", false)).toBe(true);
    expect(leccionAbierta(indice, "C6.1", false)).toBe(false);
    expect(leccionAbierta(indice, "no-existe", false)).toBe(false);
  });
  it("con Yema completo se abre todo", () => {
    expect(indiceAbierto(indice, true)).toBe(indice);
    expect(leccionesCerradas(indice, true)).toEqual([]);
    expect(leccionAbierta(indice, "C6.1", true)).toBe(true);
  });
});

describe("migración 0068: la dificultad de la base es la del catálogo", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0068_planes_y_campana.sql"), "utf8");
  const enSql = new Map([...sql.matchAll(/^\s*\('([^']+)', '(Fácil|Moderado|Avanzado)'\),?$/gm)].map((m) => [m[1], m[2]]));
  it("las 30 especies, con la misma dificultad", () => {
    const delCatalogo = Object.values(EDITORIAL).filter((e) => e.dbKey);
    expect(delCatalogo).toHaveLength(30);
    expect(enSql.size).toBe(30);
    for (const e of delCatalogo) expect([e.dbKey, enSql.get(e.dbKey!)]).toEqual([e.dbKey, e.dificultad]);
  });
});

describe("migración 0074: los orígenes de la lista fundador", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0074_cupo_de_especies.sql"), "utf8");
  it("la base acepta exactamente los orígenes que usa la app", () => {
    const enSql = [...(sql.match(/origen in \(([^)]+)\)/)?.[1] ?? "").matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    expect(enSql.sort()).toEqual([...ORIGENES].sort());
    expect(Object.keys(NOMBRE_ORIGEN).sort()).toEqual([...ORIGENES].sort());
  });
  it("un origen desconocido no pasa", () => {
    expect(esOrigen("yema")).toBe(true);
    expect(esOrigen("otro")).toBe(false);
    expect(esOrigen(undefined)).toBe(false);
  });
});

describe('aviso de campaña', () => {
  const c = { ...campana, hasta: '2027-01-31', aviso: null } as Campana;
  it('sin texto propio usa el estándar, con los datos vigentes', () => {
    const t = avisoDeCampana(c, true);
    expect(t).toContain('sube a 5 especies');
    expect(t).toContain('15% de descuento durante el primer año');
    expect(t).not.toMatch(/[{}]/);
    expect(avisoDeCampana(c, false)).not.toContain('lista fundador');
  });
  it('el texto del admin reemplaza al estándar y sus claves siguen a la campaña', () => {
    const propio = { ...c, aviso: 'Lanzamiento: {especies} especies {hasta}. Fundadores: {descuento}.' };
    expect(avisoDeCampana({ ...c, aviso: 'Quedan {cupos} cupos' , cuposFundador: 50 }, true)).toBe('Quedan 50 cupos');
    expect(avisoDeCampana(propio, true)).toBe('Lanzamiento: 5 especies hasta el 31 de enero de 2027. Fundadores: 15% de descuento durante el primer año.');
    expect(avisoDeCampana({ ...propio, especiesGratis: 7, hasta: null }, true)).toContain('7 especies por tiempo limitado');
  });
  it('un texto en blanco cuenta como sin texto', () => {
    expect(avisoDeCampana({ ...c, aviso: '   ' }, false)).toBe(AVISO_ESTANDAR.replace('{especies}', '5'));
  });
  it('todas las claves anunciadas se reemplazan', () => {
    const todas = VARIABLES_DEL_AVISO.map((v) => v.clave).join(' ');
    expect(avisoDeCampana({ ...c, aviso: todas }, true)).not.toMatch(/[{}]/);
  });
});

describe('qué suma la campaña al plan Gratis', () => {
  it('solo lo que de verdad cambia, y nada a los planes pagados', () => {
    expect(mejorasDeCampana(plan({}), campana)).toEqual(['5 especies en vez de 3']);
    expect(mejorasDeCampana(plan({}), null)).toEqual([]);
    expect(mejorasDeCampana(plan({ clave: 'basico', dePago: true, limiteEspecies: 15 }), campana)).toEqual([]);
    expect(mejorasDeCampana(plan({}), { ...campana, yemaCompleto: true })).toHaveLength(2);
    expect(mejorasDeCampana(plan({}), { ...campana, especiesGratis: 3 })).toEqual([]);
  });
  it('la lista del plan no cambia con la campaña', () => {
    expect(cuposDe(plan({}), null)[0]).toBe('3 especies a elección, sin tope de árboles');
  });
});

describe("migración 0074: cupo de especies", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0074_cupo_de_especies.sql"), "utf8");
  it("Gratis 3, Básico 15, el resto sin tope; Gratis sin clima", () => {
    expect(sql).toMatch(/set limite_especies = 3, clima = false where clave = 'gratuito'/);
    expect(sql).toMatch(/set limite_especies = 15 where clave = 'basico'/);
    expect(sql).toMatch(/set limite_especies = null where clave in \('intermedio', 'full', 'admin'\)/);
  });
  it("los árboles ya no tienen tope ni regla de dificultad", () => {
    expect(sql).toMatch(/drop trigger gf_arboles_verificar_capacidad/);
    expect(sql).toMatch(/drop trigger gf_arboles_verificar_especie/);
    expect(sql).toMatch(/alter table public\.gf_planes drop column especies/);
  });
  it("la especie nueva ocupa cupo, con el mismo bloqueo que el plano y el error que traduce la app", () => {
    expect(sql).toMatch(/hashtextextended\('gf_capacidad_huerto:' \|\| new\.user_id::text, 0\)/);
    expect(sql).toMatch(/errcode = 'GF002'/);
    expect(sql).toMatch(/insert into public\.gf_especies_elegidas \(user_id, especie, created_at\)\s+select user_id, especie, min\(created_at\)/);
  });
});

describe("migración 0072: fundador solo Full, 50 cupos y para siempre", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0072_fundador_full_50_permanente.sql"), "utf8");
  it("el cupo por defecto es 50 y el descuento queda sin plazo", () => {
    expect(sql).toMatch(/cupos_fundador smallint not null default 50/);
    expect(sql).toMatch(/update public\.gf_campanas set descuento_meses = null/);
  });
  it("la lista solo admite Full y la base frena al llenarse", () => {
    expect(sql).toMatch(/check \(plan_interes = 'full'\)/);
    expect(sql).toMatch(/new\.plan_interes := 'full'/);
    expect(sql).toMatch(/errcode = 'GF004'/);
    expect(sql).toMatch(/pg_advisory_xact_lock/);
  });
  it("el contador es público y la vista incluye el cupo", () => {
    expect(sql).toMatch(/grant execute on function public\.gf_cupos_fundador\(\) to anon, authenticated/);
    expect(sql).toMatch(/create or replace view public\.v_campana_vigente/);
  });
});

describe("migración 0075: Gratis y Básico, solo especies fáciles", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0075_especies_faciles_hasta_basico.sql"), "utf8");
  it("marca Gratis y Básico como de especies fáciles", () => {
    expect(sql).toMatch(/set especies = 'faciles' where clave in \('gratuito', 'basico'\)/);
  });
  it("la base rechaza una especie nueva que no es fácil, antes de mirar el cupo", () => {
    expect(sql.indexOf("errcode = 'GF005'")).toBeGreaterThan(0);
    expect(sql.indexOf("errcode = 'GF005'")).toBeLessThan(sql.indexOf("errcode = 'GF002'"));
    expect(sql).toMatch(/d\.dificultad <> 'Fácil'/);
  });
  it("una especie ya elegida no se vuelve a revisar", () => {
    expect(sql.indexOf("from public.gf_especies_elegidas e where e.user_id = new.user_id and e.especie = new.especie")).toBeLessThan(
      sql.indexOf("errcode = 'GF005'"),
    );
  });
});
