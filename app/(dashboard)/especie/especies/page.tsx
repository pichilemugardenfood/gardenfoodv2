import Link from "next/link";
import { claseBajadaPagina, claseTituloPagina } from "@/components/layout/PageHeader";
import { leerCupoEspecies } from "@/lib/planes/lectura";
import { fichaAbierta } from "@/lib/planes/logica";
import { Badge } from "@/components/ui/badge";
import {
  ESPECIES,
  MESES,
  getZonaIdDeComuna,
} from "@/lib/agronomy";
import { getZonaDeComuna } from "@/lib/agronomy/catalogos";
import {
  fenologiaPorEspecie,
  regionGuiaDeRegion,
  tieneFertilizacion,
} from "@/lib/agronomy/fertilizacion";
import { IndiceEspecies } from "./IndiceEspecies";
import { createClient } from "@/lib/supabase/server";
import { getArboles, getPerfil } from "@/lib/huerto/data";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

export const dynamic = "force-dynamic";

/** Módulo Especies (Propuesta E): tarjetas de especie con el estado del
 *  mes por región y enlace a la ficha con el programa de fertilización. */
export default async function EspeciesIndex() {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const [perfil, arboles, cupo] = await Promise.all([
    getPerfil(user.id),
    getArboles(user.id),
    leerCupoEspecies(supabase),
  ]);
  // Con el cupo de especies completo, solo las suyas.
  const abierta = (dbKey: string) => !cupo || fichaAbierta(dbKey, cupo);
  const ocultas = ESPECIES.filter((e) => !abierta(e.dbKey)).length;

  const zonaId = getZonaIdDeComuna(perfil?.comuna ?? undefined);
  const region = zonaId != null ? (await getZonaDeComuna(perfil?.comuna))?.region ?? null : null;
  const regionGuia = regionGuiaDeRegion(region);
  const porEspecie = new Map<string, number>();
  for (const a of arboles) {
    porEspecie.set(a.especie, (porEspecie.get(a.especie) ?? 0) + a.cantidad);
  }

  const fichas = ESPECIES.filter((e) => abierta(e.dbKey) && tieneFertilizacion(e.dbKey));
  const otras = ESPECIES.filter((e) => abierta(e.dbKey) && !tieneFertilizacion(e.dbKey));
  const enUso = [...porEspecie.keys()];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h1 className={claseTituloPagina}>Cuidados por especie</h1>
        <p className={claseBajadaPagina}>
          La guía de fertilización casera del socio (base INIA, Boletín 426) adaptada a tu región:
          qué se aplica en cada estación, en cucharadas y tazas, según tu zona y método de riego.
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="rounded-full">
            {MESES[new Date().getMonth()]}
          </Badge>
          <Badge variant={regionGuia ? "secondary" : "outline"} className="rounded-full">
            {regionGuia ?? `Fuera de la cobertura regional${region ? ` (${region})` : ""}`}
          </Badge>
        </div>
      </div>

      <IndiceEspecies
        fichas={fichas.map((e) => {
          const estado = regionGuia
            ? fenologiaPorEspecie(e.dbKey).find((f) => f.region_guia === regionGuia)
            : undefined;
          return {
            especie: e,
            momentoActual: estado?.se_cultiva === false ? estado.nota ?? null : null,
            cantidad: porEspecie.get(e.dbKey) ?? 0,
          };
        })}
        otras={otras.map((e) => ({ especie: e, cantidad: porEspecie.get(e.dbKey) ?? 0 }))}
        enUso={enUso}
      />
      {ocultas > 0 ? (
        <p className="text-sm text-muted-foreground">
          {cupo?.soloFaciles && !(cupo.limite !== null && cupo.elegidas.length >= cupo.limite)
            ? `Ves los cuidados de las especies fáciles de tu plan. Las otras ${ocultas}, moderadas y avanzadas, se abren desde el plan Intermedio.`
            : `Ves los cuidados de tus ${cupo?.limite ?? ""} especies. Las otras ${ocultas} se abren con un plan mayor.`}{" "}
          <Link href="/pricing" className="font-medium text-primary underline-offset-4 hover:underline">
            Ver planes
          </Link>
        </p>
      ) : null}
    </div>
  );
}
