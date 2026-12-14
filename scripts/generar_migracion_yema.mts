/**
 * Genera la migración que carga las lecciones de Yema en la base.
 *
 *   pnpm exec tsx scripts/generar_migracion_yema.mts <yema-tarjetas.html | datos.json> [--ensayo <salida.sql>]
 *
 * La fuente es el archivo que entrega el autor del contenido: `yema-tarjetas.html`
 * (trae los datos dentro, en `window.YEMA_DATA`) o el JSON ya extraído. El
 * contenido no se edita en la migración: se corrige en la fuente y se vuelve a
 * generar.
 *
 * Con `--ensayo` escribe además un archivo que aplica todo, muestra los
 * conteos y termina en `rollback`, para probar contra la base sin cambiarla.
 */
import { readFileSync, writeFileSync } from "node:fs";

import { ESCENAS, escenaPara } from "../lib/aprende/escenas-reglas";

type PreguntaFuente = [pregunta: string, opciones: string[], correcta: number, porQue: string, tarjeta: number];
type LeccionFuente = { id: string; t: string; m: string; s: string; cards: { tx: string[]; ic?: string }[]; qs: PreguntaFuente[] };
type GrupoFuente = { n?: number; mod: string; lessons: LeccionFuente[] };
type NivelFuente = { name: string; sub: string; weeks: GrupoFuente[]; prof?: GrupoFuente[] };

const NUMERO = "0066";
const ARCHIVO = `supabase/migrations/${NUMERO}_aprende_yema.sql`;

const [entrada, ...resto] = process.argv.slice(2);
if (!entrada) {
  console.error("Falta el archivo de origen (yema-tarjetas.html o el JSON de datos).");
  process.exit(1);
}
const ensayo = resto[0] === "--ensayo" ? resto[1] : null;

function leerFuente(ruta: string): { levels: NivelFuente[] } {
  const texto = readFileSync(ruta, "utf8");
  if (!ruta.endsWith(".html")) return JSON.parse(texto);
  const m = /window\.YEMA_DATA=([\s\S]*?)<\/script>/.exec(texto);
  if (!m) throw new Error("El HTML no trae window.YEMA_DATA");
  return JSON.parse(m[1].trim().replace(/;$/, ""));
}

const NIVELES: Record<string, { id: string; letra: string }> = {
  "Raíz": { id: "raiz", letra: "R" },
  "Hoja caduca": { id: "caduca", letra: "C" },
  "Hoja perenne": { id: "perenne", letra: "P" },
};

/**
 * Qué especies del catálogo (dim_especies.alias_riego) trata una lección. Se
 * mira primero el título de la lección; si no nombra ninguna, el del módulo.
 * Así «Cerezo» (módulo) cubre sus cuatro lecciones y «Arándano: suelo ácido»
 * no hereda la higuera del módulo «Higuera, kiwi, vid y berries».
 */
const CITRICOS = ["Limonero", "Naranjo", "Mandarino", "Pomelo"];
const BERRIES = ["Arandano", "Frambuesa", "Mora", "Frutilla"];
const ESPECIES: [RegExp, string[]][] = [
  [/cerez/i, ["Cerezo"]],
  [/durazn/i, ["Duraznero"]],
  [/nectar/i, ["Nectarino"]],
  [/ciruel/i, ["Ciruelo"]],
  [/damasc/i, ["Damasco"]],
  [/almendr/i, ["Almendro"]],
  [/manzan/i, ["Manzano"]],
  [/\bperal(es)?\b|\bperas?\b/i, ["Peral"]],
  [/membrill/i, ["Membrillo"]],
  [/nogal|nuez|nueces/i, ["Nogal"]],
  [/avellan/i, ["Avellano Europeo"]],
  [/higuer|breva|\bhigos?\b/i, ["Higuera"]],
  [/kiwi/i, ["Kiwi"]],
  [/\bvid(es)?\b|parrón|\buvas?\b/i, ["Vid"]],
  [/arándano/i, ["Arandano"]],
  [/frambues/i, ["Frambuesa"]],
  [/\bmoras?\b/i, ["Mora"]],
  [/frutilla/i, ["Frutilla"]],
  [/berries/i, BERRIES],
  [/cítric/i, CITRICOS],
  [/lim[oó]n/i, ["Limonero"]],
  [/naranj/i, ["Naranjo"]],
  [/mandarin/i, ["Mandarino"]],
  [/pomelo/i, ["Pomelo"]],
  [/palt[oa]/i, ["Palto"]],
  [/oliv|aceitun/i, ["Olivo"]],
  [/chirimoy/i, ["Chirimoya"]],
  [/níspero/i, ["Níspero Japonés"]],
  [/lúcum/i, ["Lúcuma"]],
  [/papay/i, ["Papayo Chileno"]],
  [/caqui/i, ["Caqui"]],
  [/granad[oa]/i, ["Granado"]],
];
/** Frutales que el catálogo no tiene: no heredan la especie del módulo. */
const FUERA_DEL_CATALOGO = /\btuna\b|castaño/i;

function especiesEn(texto: string): string[] {
  const out = new Set<string>();
  for (const [re, nombres] of ESPECIES) if (re.test(texto)) for (const n of nombres) out.add(n);
  return [...out];
}

function especiesDeLeccion(titulo: string, modulo: string): string[] {
  const propias = especiesEn(titulo);
  if (propias.length || FUERA_DEL_CATALOGO.test(titulo)) return propias;
  return especiesEn(modulo);
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const arr = (xs: string[]) => `array[${xs.map(q).join(", ")}]`;

const datos = leerFuente(entrada);
const filas = {
  niveles: [] as string[],
  modulos: [] as string[],
  lecciones: [] as string[],
  tarjetas: [] as string[],
  preguntas: [] as string[],
  especies: [] as string[],
};
const ids = new Set<string>();

datos.levels.forEach((nivel, i) => {
  const n = NIVELES[nivel.name];
  if (!n) throw new Error(`Nivel desconocido: ${nivel.name}`);
  filas.niveles.push(`(${q(n.id)}, ${i + 1}, ${q(nivel.name)}, ${q(nivel.sub)})`);

  const grupos = [
    ...nivel.weeks.map((g) => ({ ...g, tipo: "semana" as const })),
    ...(nivel.prof ?? []).map((g) => ({ ...g, tipo: "profundizar" as const })),
  ];
  let extra = 0;
  grupos.forEach((g, j) => {
    const semana = g.tipo === "semana" ? g.n! : null;
    const moduloId = semana != null ? `${n.letra}-S${String(semana).padStart(2, "0")}` : `${n.letra}-X${String(++extra).padStart(2, "0")}`;
    filas.modulos.push(`(${q(moduloId)}, ${q(n.id)}, ${j + 1}, ${q(g.tipo)}, ${semana ?? "null"}, ${q(g.mod)})`);

    g.lessons.forEach((l, k) => {
      if (ids.has(l.id)) throw new Error(`Lección repetida: ${l.id}`);
      ids.add(l.id);
      if (!l.cards.length || !l.qs.length) throw new Error(`${l.id}: sin tarjetas o sin preguntas`);
      const escenaLeccion = escenaPara(l.t, escenaPara(l.cards[0].tx.join(" ")));
      filas.lecciones.push(`(${q(l.id)}, ${q(moduloId)}, ${k + 1}, ${q(l.t)}, ${q(l.m)}, ${q(l.s)}, ${q(escenaLeccion)})`);

      l.cards.forEach((c, t) => {
        const escena = c.ic && ESCENAS.includes(c.ic as never) ? c.ic : escenaPara(c.tx.join(" "), escenaPara(l.t));
        filas.tarjetas.push(`(${q(l.id)}, ${t + 1}, ${arr(c.tx)}, ${q(escena)})`);
      });

      // Las preguntas van en el orden en que aparecen al estudiar: tras su tarjeta.
      const enOrden = l.qs.map((p, orden) => ({ p, orden })).sort((a, b) => a.p[4] - b.p[4] || a.orden - b.orden);
      enOrden.forEach(({ p }, m) => {
        const [pregunta, opciones, correcta, porQue, tarjeta] = p;
        if (opciones.length !== 3 || correcta < 0 || correcta > 2) throw new Error(`${l.id}: pregunta mal formada`);
        if (tarjeta < 0 || tarjeta >= l.cards.length) throw new Error(`${l.id}: pregunta sin tarjeta`);
        // En SQL los arreglos parten en 1: `opciones[correcta]` es la respuesta.
        filas.preguntas.push(`(${q(l.id)}, ${m + 1}, ${tarjeta + 1}, ${q(pregunta)}, ${arr(opciones)}, ${correcta + 1}, ${q(porQue)})`);
      });

      for (const e of especiesDeLeccion(l.t, g.mod)) filas.especies.push(`(${q(l.id)}, ${q(e)})`);
    });
  });
});

const total = {
  niveles: filas.niveles.length,
  modulos: filas.modulos.length,
  lecciones: filas.lecciones.length,
  tarjetas: filas.tarjetas.length,
  preguntas: filas.preguntas.length,
};

const cabecera = `-- ${NUMERO}: lecciones de Yema (Aprende) y avance de cada persona.
--
-- Yema enseña a cuidar frutales en lecciones cortas: unas tarjetas con una idea
-- cada una, preguntas de situaciones reales tras cada idea y una misión para
-- mirar en el árbol. Reemplaza la pestaña «Fenología y quiz».
--
-- Contenido (lectura pública, lo edita el autor y se vuelve a generar):
--   aprende_niveles          ${total.niveles} niveles (Raíz, Hoja caduca, Hoja perenne)
--   aprende_modulos          ${total.modulos} módulos (semanas y «Para profundizar»)
--   aprende_lecciones        ${total.lecciones} lecciones
--   aprende_tarjetas         ${total.tarjetas} tarjetas
--   aprende_preguntas        ${total.preguntas} preguntas, cada una atada a su tarjeta
--   aprende_leccion_especie  qué especies del catálogo trata cada lección
-- Avance (privado de cada persona):
--   gf_aprende_progreso      una fila por lección terminada
--
-- Generado por scripts/generar_migracion_yema.mts desde yema-tarjetas.html.
-- No editar los datos a mano.`;

const ddl = `
create table public.aprende_niveles (
  nivel_id text primary key,
  orden smallint not null unique,
  nombre text not null unique,
  bajada text not null
);
comment on table public.aprende_niveles is 'Niveles de Yema, de lo general (Raíz) a los frutales de hoja caduca y de hoja perenne.';

create table public.aprende_modulos (
  modulo_id text primary key,
  nivel_id text not null references public.aprende_niveles (nivel_id) on update cascade on delete cascade,
  orden smallint not null,
  tipo text not null check (tipo in ('semana', 'profundizar')),
  semana smallint,
  titulo text not null,
  unique (nivel_id, orden),
  check ((tipo = 'semana') = (semana is not null))
);
comment on table public.aprende_modulos is 'Módulos de un nivel: las semanas del plan y los bloques «Para profundizar».';
comment on column public.aprende_modulos.semana is 'Número de semana dentro del nivel; null en «Para profundizar».';

create table public.aprende_lecciones (
  leccion_id text primary key,
  modulo_id text not null references public.aprende_modulos (modulo_id) on update cascade on delete cascade,
  orden smallint not null,
  titulo text not null,
  mision text not null,
  fuente text not null,
  ilustracion text not null check (ilustracion in (${ESCENAS.map(q).join(", ")})),
  unique (modulo_id, orden)
);
comment on table public.aprende_lecciones is 'Lecciones de Yema. leccion_id es el código del autor (R1.1, C6.2, PP2.14).';
comment on column public.aprende_lecciones.mision is 'Misión de campo: qué mirar en el árbol al terminar.';
comment on column public.aprende_lecciones.ilustracion is 'Dibujo que acompaña a la lección; la app tiene uno por cada valor.';

create table public.aprende_tarjetas (
  leccion_id text not null references public.aprende_lecciones (leccion_id) on update cascade on delete cascade,
  n smallint not null check (n >= 1),
  parrafos text[] not null check (cardinality(parrafos) >= 1),
  ilustracion text not null check (ilustracion in (${ESCENAS.map(q).join(", ")})),
  primary key (leccion_id, n)
);
comment on table public.aprende_tarjetas is 'Tarjetas de una lección: una idea por tarjeta, en frases cortas (la primera es la principal).';

create table public.aprende_preguntas (
  leccion_id text not null,
  n smallint not null check (n >= 1),
  tarjeta_n smallint not null,
  pregunta text not null,
  opciones text[] not null check (cardinality(opciones) = 3),
  correcta smallint not null check (correcta between 1 and 3),
  por_que text not null,
  primary key (leccion_id, n),
  foreign key (leccion_id, tarjeta_n) references public.aprende_tarjetas (leccion_id, n) on update cascade on delete cascade
);
comment on table public.aprende_preguntas is 'Preguntas de una lección, en el orden en que aparecen. Cada una se hace después de la tarjeta que la explica.';
comment on column public.aprende_preguntas.correcta is 'Posición de la respuesta correcta: opciones[correcta].';

create table public.aprende_leccion_especie (
  leccion_id text not null references public.aprende_lecciones (leccion_id) on update cascade on delete cascade,
  especie_id text not null references public.dim_especies (especie_id) on update cascade on delete cascade,
  primary key (leccion_id, especie_id)
);
create index aprende_leccion_especie_especie_idx on public.aprende_leccion_especie (especie_id);
comment on table public.aprende_leccion_especie is 'Especies del catálogo que trata una lección, para ofrecerle a cada persona las de sus árboles.';

create table public.gf_aprende_progreso (
  user_id uuid not null references auth.users (id) on delete cascade,
  leccion_id text not null references public.aprende_lecciones (leccion_id) on update cascade on delete cascade,
  aciertos smallint not null check (aciertos >= 0),
  semillas smallint generated always as (5 + 2 * aciertos) stored,
  completada_at timestamptz not null default now(),
  primary key (user_id, leccion_id)
);
create index gf_aprende_progreso_leccion_idx on public.gf_aprende_progreso (leccion_id);
comment on table public.gf_aprende_progreso is 'Lecciones de Yema que terminó cada persona. Repetir una lección conserva el mejor resultado.';
comment on column public.gf_aprende_progreso.aciertos is 'Preguntas respondidas bien al primer intento.';
comment on column public.gf_aprende_progreso.semillas is 'Semillas que da la lección: 5 por terminarla y 2 por cada acierto al primer intento.';

alter table public.aprende_niveles enable row level security;
alter table public.aprende_modulos enable row level security;
alter table public.aprende_lecciones enable row level security;
alter table public.aprende_tarjetas enable row level security;
alter table public.aprende_preguntas enable row level security;
alter table public.aprende_leccion_especie enable row level security;
alter table public.gf_aprende_progreso enable row level security;

create policy aprende_niveles_lectura_publica on public.aprende_niveles for select to anon, authenticated using (true);
create policy aprende_modulos_lectura_publica on public.aprende_modulos for select to anon, authenticated using (true);
create policy aprende_lecciones_lectura_publica on public.aprende_lecciones for select to anon, authenticated using (true);
create policy aprende_tarjetas_lectura_publica on public.aprende_tarjetas for select to anon, authenticated using (true);
create policy aprende_preguntas_lectura_publica on public.aprende_preguntas for select to anon, authenticated using (true);
create policy aprende_leccion_especie_lectura_publica on public.aprende_leccion_especie for select to anon, authenticated using (true);
create policy gf_aprende_progreso_propio on public.gf_aprende_progreso
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select on public.aprende_niveles, public.aprende_modulos, public.aprende_lecciones,
  public.aprende_tarjetas, public.aprende_preguntas, public.aprende_leccion_especie to anon, authenticated;
grant select, insert, update, delete on public.gf_aprende_progreso to authenticated;

-- El índice de Yema en una sola lectura: cada lección con su módulo, su nivel,
-- cuántas tarjetas y preguntas tiene y las especies que trata.
create view public.v_aprende_lecciones with (security_invoker = true) as
select
  l.leccion_id, l.titulo, l.ilustracion, l.orden as orden_leccion,
  m.modulo_id, m.titulo as modulo, m.tipo, m.semana, m.orden as orden_modulo,
  n.nivel_id, n.nombre as nivel, n.bajada as nivel_bajada, n.orden as orden_nivel,
  (select count(*)::smallint from public.aprende_tarjetas t where t.leccion_id = l.leccion_id) as tarjetas,
  (select count(*)::smallint from public.aprende_preguntas p where p.leccion_id = l.leccion_id) as preguntas,
  coalesce(
    (select array_agg(e.alias_riego order by e.alias_riego)
       from public.aprende_leccion_especie le
       join public.dim_especies e on e.especie_id = le.especie_id
      where le.leccion_id = l.leccion_id),
    '{}'::text[]
  ) as especies
from public.aprende_lecciones l
join public.aprende_modulos m on m.modulo_id = l.modulo_id
join public.aprende_niveles n on n.nivel_id = m.nivel_id;
comment on view public.v_aprende_lecciones is 'Índice de Yema: lecciones con su módulo, nivel, tamaño y especies (alias_riego).';
grant select on public.v_aprende_lecciones to anon, authenticated;
`;

/** Un insert por tandas, para que ninguna sentencia quede enorme. */
function insertar(tabla: string, columnas: string, valores: string[], tanda = 200): string {
  const out: string[] = [];
  for (let i = 0; i < valores.length; i += tanda) {
    out.push(`insert into public.${tabla} (${columnas}) values\n${valores.slice(i, i + tanda).join(",\n")};`);
  }
  return out.join("\n");
}

const carga = `
${insertar("aprende_niveles", "nivel_id, orden, nombre, bajada", filas.niveles)}

${insertar("aprende_modulos", "modulo_id, nivel_id, orden, tipo, semana, titulo", filas.modulos)}

${insertar("aprende_lecciones", "leccion_id, modulo_id, orden, titulo, mision, fuente, ilustracion", filas.lecciones)}

${insertar("aprende_tarjetas", "leccion_id, n, parrafos, ilustracion", filas.tarjetas)}

${insertar("aprende_preguntas", "leccion_id, n, tarjeta_n, pregunta, opciones, correcta, por_que", filas.preguntas)}

-- Las especies se enlazan por su nombre en el catálogo (dim_especies.alias_riego).
insert into public.aprende_leccion_especie (leccion_id, especie_id)
select v.leccion_id, e.especie_id
from (values
${filas.especies.join(",\n")}
) as v(leccion_id, especie)
join public.dim_especies e on e.alias_riego = v.especie;

-- Si algo no calzó, no se aplica nada.
do $$
declare n_lec integer; n_tar integer; n_pre integer; n_esp integer; sin_pregunta integer;
begin
  select count(*) into n_lec from public.aprende_lecciones;
  select count(*) into n_tar from public.aprende_tarjetas;
  select count(*) into n_pre from public.aprende_preguntas;
  select count(*) into n_esp from public.aprende_leccion_especie;
  select count(*) into sin_pregunta from public.aprende_lecciones l
   where not exists (select 1 from public.aprende_preguntas p where p.leccion_id = l.leccion_id);
  if n_lec <> ${total.lecciones} or n_tar <> ${total.tarjetas} or n_pre <> ${total.preguntas} or sin_pregunta <> 0 then
    raise exception 'Carga incompleta: % lecciones, % tarjetas, % preguntas, % lecciones sin pregunta', n_lec, n_tar, n_pre, sin_pregunta;
  end if;
  if n_esp <> ${filas.especies.length} then
    raise exception 'Especies sin calzar con dim_especies: % enlaces de ${filas.especies.length}', n_esp;
  end if;
end $$;
`;

writeFileSync(ARCHIVO, `${cabecera}\n\nbegin;\n${ddl}${carga}\ncommit;\n`);
console.log(`${ARCHIVO}: ${JSON.stringify(total)}, ${filas.especies.length} enlaces lección–especie`);

if (ensayo) {
  const resumen = `
select
  (select count(*) from public.aprende_niveles) as niveles,
  (select count(*) from public.aprende_modulos) as modulos,
  (select count(*) from public.aprende_lecciones) as lecciones,
  (select count(*) from public.aprende_tarjetas) as tarjetas,
  (select count(*) from public.aprende_preguntas) as preguntas,
  (select count(*) from public.aprende_leccion_especie) as enlaces_especie,
  (select count(distinct especie_id) from public.aprende_leccion_especie) as especies_con_leccion,
  (select string_agg(leccion_id, ', ' order by leccion_id) from public.v_aprende_lecciones where 'Cerezo' = any(especies)) as lecciones_de_cerezo,
  (select opciones[correcta] from public.aprende_preguntas where leccion_id = 'R1.1' and n = 1) as respuesta_r1_1,
  (select count(*) from public.gf_aprende_progreso) as avances;
`;
  writeFileSync(ensayo, `-- Ensayo de ${NUMERO}: aplica todo, muestra el resultado y deshace. No cambia nada.\nbegin;\n${ddl}${carga}${resumen}\nrollback;\n`);
  console.log(`${ensayo}: ensayo con rollback`);
}
