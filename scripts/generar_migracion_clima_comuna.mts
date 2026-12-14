/**
 * Convierte las dos planillas de clima por comuna en una migración.
 *
 *   pnpm exec tsx scripts/generar_migracion_clima_comuna.mts \
 *     <clima-por-comuna.csv> <recomendacion-especies-por-comuna.csv> <salida.sql> [--recarga]
 *
 * Sin --recarga escribe la migración completa (crea las tablas y las llena).
 * Con --recarga, para cuando llegue una planilla corregida, escribe solo el
 * reemplazo de los datos.
 *
 * Las filas cuya comuna no está en dim_comunas (localidades dentro de una
 * comuna, p. ej. «Cáhuil (Pichilemu)») se dejan fuera y se listan al final:
 * la app ubica un huerto por comuna, y sin coordenadas no puede saber que
 * está en esa localidad.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { BASE_GENERADA } from "../lib/agronomy/base.generado";
import { aptitudDesdeFilas } from "../lib/agronomy/aptitud-comuna-lectura";
import { textoAptitud } from "./lib/generados.mjs";

function csv(texto: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (comillas) {
      if (ch === '"') {
        if (texto[i + 1] === '"') { celda += '"'; i++; } else comillas = false;
      } else celda += ch;
    } else if (ch === '"') comillas = true;
    else if (ch === ",") { fila.push(celda); celda = ""; }
    else if (ch === "\n") { fila.push(celda); filas.push(fila); fila = []; celda = ""; }
    else if (ch !== "\r") celda += ch;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  return filas;
}

const leer = (ruta: string) => csv(readFileSync(ruta, "utf8").replace(/^\uFEFF/, ""));
const sql = (s: string) => `'${s.replace(/'/g, "''")}'`;

const [rutaClima, rutaAptitud, salida] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
// --copia: escribe además la copia de respaldo de la app, igual a la que
// después genera `pnpm datos:generar` desde la base.
const copia = process.argv.includes("--copia");
const recarga = process.argv.includes("--recarga");
if (!rutaClima || !rutaAptitud || !salida) throw new Error("Uso: <clima.csv> <recomendacion.csv> <salida.sql> [--recarga]");

const comunasBase = new Set(BASE_GENERADA.comunas.map((c) => c[0]));
const especies = Object.keys(BASE_GENERADA.viabilidad).sort((a, b) => a.localeCompare(b, "es"));

// --- Clima -----------------------------------------------------------------
const COLUMNAS = [
  "horas_frio_may_ago", "unidades_frio_utah", "grados_dia_sep_abr", "tmax_enero", "tmin_julio", "heladas_dias_ano",
  "heladas_sep_oct", "tmin_tipica_ano", "tmin_peor_10_anos", "dias_sobre_30", "altitud_m", "influencia_mar",
] as const;
const clima = leer(rutaClima);
const cabClima = clima.shift()!;
const col = (n: string) => {
  const i = cabClima.indexOf(n);
  if (i < 0) throw new Error(`clima: falta la columna ${n}`);
  return i;
};
const fuera = new Set<string>();
const filasClima: string[] = [];
for (const f of clima) {
  const comuna = f[col("comuna")].trim();
  if (!comuna) continue;
  if (!comunasBase.has(comuna)) { fuera.add(comuna); continue; }
  const numeros = COLUMNAS.map((c) => {
    const v = f[col(c)].trim();
    if (v === "" || !Number.isFinite(Number(v))) throw new Error(`clima: ${comuna}.${c} no es un número (${v})`);
    return v;
  });
  const nota = f[col("nota_precision")].trim();
  filasClima.push(`  (${sql(comuna)}, ${numeros.join(", ")}, ${nota ? sql(nota) : "null"})`);
}

// --- Aptitud ---------------------------------------------------------------
const apt = leer(rutaAptitud);
const cabApt = apt.shift()!;
const ia = (n: string) => {
  const i = cabApt.indexOf(n);
  if (i < 0) throw new Error(`recomendación: falta la columna ${n}`);
  return i;
};
const LETRA: Record<string, string> = { si: "s", riesgo: "r", no: "n" };
const porComuna = new Map<string, Map<string, [string, string]>>();
for (const f of apt) {
  const comuna = f[ia("comuna")]?.trim();
  if (!comuna) continue;
  if (!comunasBase.has(comuna)) { fuera.add(comuna); continue; }
  const especie = f[ia("especie")].trim();
  const letra = LETRA[f[ia("estado_nuevo")].trim()];
  const razon = f[ia("razon")].trim();
  if (!especies.includes(especie)) throw new Error(`recomendación: especie desconocida «${especie}»`);
  if (!letra || !razon) throw new Error(`recomendación: fila incompleta ${comuna}/${especie}`);
  if (!porComuna.has(comuna)) porComuna.set(comuna, new Map());
  if (porComuna.get(comuna)!.has(especie)) throw new Error(`recomendación: fila repetida ${comuna}/${especie}`);
  porComuna.get(comuna)!.set(especie, [letra, razon]);
}
const razones = new Map<string, number>();
const filasApt: string[] = [];
const comunas = [...porComuna.keys()].sort((a, b) => a.localeCompare(b, "es"));
for (const comuna of comunas) {
  const m = porComuna.get(comuna)!;
  if (m.size !== especies.length) throw new Error(`recomendación: ${comuna} trae ${m.size} especies, se esperaban ${especies.length}`);
  let letras = "";
  const ids: number[] = [];
  for (const e of especies) {
    const [letra, razon] = m.get(e)!;
    letras += letra;
    if (!razones.has(razon)) razones.set(razon, razones.size + 1);
    ids.push(razones.get(razon)!);
  }
  filasApt.push(`  (${sql(comuna)}, '${letras}', '{${ids.join(",")}}')`);
}
if (filasClima.length !== comunas.length) throw new Error(`Las planillas no traen las mismas comunas (${filasClima.length} vs ${comunas.length})`);

const total = comunas.length * especies.length;
const tablas = `
-- 1. Clima medido de cada comuna.
create table public.fact_clima_comuna (
  comuna_id text primary key references public.dim_comunas (comuna_id) on update cascade on delete cascade,
  horas_frio_may_ago integer not null check (horas_frio_may_ago >= 0),
  unidades_frio_utah integer not null,
  grados_dia_sep_abr integer not null check (grados_dia_sep_abr >= 0),
  tmax_enero numeric(4,1) not null,
  tmin_julio numeric(4,1) not null,
  heladas_dias_ano numeric(5,1) not null check (heladas_dias_ano >= 0),
  heladas_sep_oct numeric(5,1) not null check (heladas_sep_oct >= 0),
  tmin_tipica_ano numeric(4,1) not null,
  tmin_peor_10_anos numeric(4,1) not null,
  dias_sobre_30 numeric(5,1) not null check (dias_sobre_30 >= 0),
  altitud_m integer not null,
  influencia_mar numeric(3,2) not null check (influencia_mar between 0 and 1),
  nota_precision text
);
comment on table public.fact_clima_comuna is
  'Clima de cada comuna para decidir qué se da: horas frío (may-ago), unidades Utah, grados día (sep-abr), heladas y extremos. Fuente: planilla clima-por-comuna.';
comment on column public.fact_clima_comuna.grados_dia_sep_abr is 'Grados día acumulados de septiembre a abril: el calor disponible para madurar la fruta.';
comment on column public.fact_clima_comuna.influencia_mar is '0 = sin influencia del mar, 1 = borde costero.';
comment on column public.fact_clima_comuna.nota_precision is 'Aviso cuando el dato es menos confiable (borde costero, punto en altura).';

-- 2. Veredicto de cada especie en cada comuna, con su razón.
create table public.fact_aptitud_comuna (
  comuna_id text not null references public.dim_comunas (comuna_id) on update cascade on delete cascade,
  especie_id text not null references public.dim_especies (especie_id) on update cascade on delete cascade,
  aptitud text not null check (aptitud in ('SÍ', 'RIESGO', 'NO')),
  razon text not null,
  primary key (comuna_id, especie_id)
);
create index fact_aptitud_comuna_especie_idx on public.fact_aptitud_comuna (especie_id);
comment on table public.fact_aptitud_comuna is
  'Si una especie se da en una comuna (SÍ, RIESGO, NO) y por qué, calculado con el clima de la comuna. Manda sobre fact_viabilidad_zona, que queda para las comunas sin dato.';

alter table public.fact_clima_comuna enable row level security;
alter table public.fact_aptitud_comuna enable row level security;
create policy fact_clima_comuna_lectura_publica on public.fact_clima_comuna for select to anon, authenticated using (true);
create policy fact_aptitud_comuna_lectura_publica on public.fact_aptitud_comuna for select to anon, authenticated using (true);
grant select on public.fact_clima_comuna, public.fact_aptitud_comuna to anon, authenticated;

-- 3. Lectura por nombre de comuna y clave de especie de la app.
create view public.v_aptitud_comuna with (security_invoker = true) as
select c.comuna, e.alias_riego as especie, a.aptitud, a.razon
from public.fact_aptitud_comuna a
join public.dim_comunas c on c.comuna_id = a.comuna_id
join public.dim_especies e on e.especie_id = a.especie_id;
grant select on public.v_aptitud_comuna to anon, authenticated;

create view public.v_clima_comuna with (security_invoker = true) as
select c.comuna, k.horas_frio_may_ago, k.unidades_frio_utah, k.grados_dia_sep_abr, k.tmax_enero, k.tmin_julio,
       k.heladas_dias_ano, k.heladas_sep_oct, k.tmin_tipica_ano, k.tmin_peor_10_anos, k.dias_sobre_30, k.altitud_m,
       k.influencia_mar, k.nota_precision
from public.fact_clima_comuna k
join public.dim_comunas c on c.comuna_id = k.comuna_id;
grant select on public.v_clima_comuna to anon, authenticated;

-- Una fila por comuna con todos sus veredictos (s, r, n): la app lee la
-- matriz completa en una sola consulta en vez de 10 mil filas.
create view public.v_aptitud_comuna_resumen with (security_invoker = true) as
select c.comuna,
       array_agg(e.alias_riego order by e.especie_id) as especies,
       string_agg(case a.aptitud when 'SÍ' then 's' when 'RIESGO' then 'r' else 'n' end, '' order by e.especie_id) as veredictos
from public.fact_aptitud_comuna a
join public.dim_comunas c on c.comuna_id = a.comuna_id
join public.dim_especies e on e.especie_id = a.especie_id
group by c.comuna;
grant select on public.v_aptitud_comuna_resumen to anon, authenticated;
`;

const datos = `
-- Datos. Van compactos para que el archivo no pese 1 MB: una fila por comuna
-- con sus ${especies.length} veredictos (s = SÍ, r = RIESGO, n = NO, en el orden de la lista de
-- especies de más abajo) y el número de la razón de cada uno.
create temp table _clima (
  comuna text primary key, ${COLUMNAS.map((c) => `${c} numeric`).join(", ")}, nota_precision text
) on commit drop;
insert into _clima values
${filasClima.join(",\n")};

create temp table _razon (i integer primary key, t text not null) on commit drop;
insert into _razon values
${[...razones.entries()].map(([t, i]) => `  (${i}, ${sql(t)})`).join(",\n")};

create temp table _aptitud (comuna text primary key, veredictos text not null, razones integer[] not null) on commit drop;
insert into _aptitud values
${filasApt.join(",\n")};

insert into public.fact_clima_comuna
select c.comuna_id, ${COLUMNAS.map((c) => `k.${c}`).join(", ")}, k.nota_precision
from _clima k join public.dim_comunas c on c.comuna = k.comuna;

insert into public.fact_aptitud_comuna (comuna_id, especie_id, aptitud, razon)
select c.comuna_id, e.especie_id,
       case substr(a.veredictos, l.n::integer, 1) when 's' then 'SÍ' when 'r' then 'RIESGO' else 'NO' end,
       r.t
from _aptitud a
join public.dim_comunas c on c.comuna = a.comuna
cross join unnest(array[${especies.map(sql).join(", ")}]) with ordinality as l(especie, n)
join public.dim_especies e on e.alias_riego = l.especie
join _razon r on r.i = a.razones[l.n::integer];

-- Si alguna comuna o especie no calzó con los catálogos, no se aplica nada.
do $$
declare n_clima integer; n_apt integer;
begin
  select count(*) into n_clima from public.fact_clima_comuna;
  select count(*) into n_apt from public.fact_aptitud_comuna;
  if n_clima <> ${comunas.length} or n_apt <> ${total} then
    raise exception 'Carga incompleta: clima % de ${comunas.length}, aptitud % de ${total}', n_clima, n_apt;
  end if;
end $$;
`;

const cabecera = recarga
  ? `-- Reemplaza los datos de clima y aptitud por comuna con una planilla nueva.
-- Generado por scripts/generar_migracion_clima_comuna.mts --recarga.

begin;
delete from public.fact_aptitud_comuna;
delete from public.fact_clima_comuna;
`
  : `-- 0065: clima y aptitud de cada especie por comuna.
--
-- Hasta ahora la app decidía qué se da en un lugar con 20 zonas
-- agroclimáticas (fact_viabilidad_zona): todas las comunas de una zona
-- recibían el mismo veredicto. Esta migración carga el clima de cada comuna
-- (horas frío, grados día, heladas, extremos) y el veredicto de cada especie
-- en cada comuna con su razón: ${comunas.length} comunas × ${especies.length} especies = ${total} filas.
--
-- La app usa el veredicto de la comuna; fact_viabilidad_zona queda para las
-- comunas sin dato (las que no vienen en la planilla).
--
-- Generado por scripts/generar_migracion_clima_comuna.mts desde las planillas
-- clima-por-comuna.csv y recomendacion-especies-por-comuna.csv. No editar los
-- datos a mano: se corrige la planilla y se vuelve a generar.

begin;
${tablas}`;

writeFileSync(salida, `${cabecera}${datos}\ncommit;\n`);
console.log(`${salida}: ${comunas.length} comunas, ${total} veredictos, ${razones.size} razones distintas.`);
if (copia) {
  const VEREDICTO = { s: "si", r: "riesgo", n: "no" } as const;
  const filas = comunas.flatMap((c) => especies.map((e) => ({ comuna: c, especie: e, veredicto: VEREDICTO[porComuna.get(c)!.get(e)![0] as "s" | "r" | "n"] })));
  writeFileSync("lib/agronomy/aptitud-comuna.generado.ts", textoAptitud(aptitudDesdeFilas(filas)));
}
if (fuera.size) console.log(`Fuera (no están en dim_comunas): ${[...fuera].join("; ")}`);
const sinDato = [...comunasBase].filter((c) => !porComuna.has(c));
if (sinDato.length) console.log(`Comunas del catálogo sin dato (siguen con la zona): ${sinDato.join("; ")}`);
