import Link from "next/link";
import { claseTituloPagina } from "@/components/layout/PageHeader";
import { Sprout, AlertTriangle, MapPinned, ArrowRight, Sun, Compass } from "lucide-react";

import { NativeAdSlot } from "@/components/ads/NativeAdSlot";
import { SponsoredBanner } from "@/components/ads/SponsoredBanner";
import { WorkbenchModular } from "@/components/huerto/WorkbenchModular";
import { PlanoHuerto } from "@/components/huerto/PlanoHuerto";
import { TerrenoSection } from "@/components/mapa/TerrenoSection";
import { AsistenteFlotante } from "@/components/huerto/AsistenteFlotante";
import { pasosAsistente } from "@/components/huerto/pasosAsistente";
import { marcarAsistenteCompletado } from "@/lib/huerto/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getActiveSponsorships } from "@/lib/ads/sponsorships";
import { ESPECIES } from "@/lib/agronomy";
import { getArboles, getHuertos, getPerfil, getTareasDelDia } from "@/lib/huerto/data";
import { getZonaDeComuna } from "@/lib/agronomy/catalogos";
import { createClient } from "@/lib/supabase/server";
import { hoyLocal } from "@/lib/climate/alertas";
import { climaDePerfil } from "@/lib/climate/pronostico";
import { Bienvenida } from "@/components/huerto/Bienvenida";
import { EstadoDelPlan } from "@/components/planes/EstadoDelPlan";
import { leerAcceso, leerCampanaVigente, leerFundador } from "@/lib/planes/lectura";

/**
 * Fecha de hoy para consultar las tareas del día.
 *
 * Delega en `hoyLocal()`, que usa `Intl` con `timeZone: America/Santiago`. La
 * versión anterior armaba la fecha con `getMonth()`/`getDate()`, que dan la
 * hora del proceso: en local (TZ = America/Santiago) funcionaba, y en Vercel
 * (UTC) devolvía el día siguiente desde las 21:00 hora chilena. Con eso, las
 * tareas del "hoy" eran las de mañana.
 */
function hoyISO(): string {
  return hoyLocal();
}

export default async function HuertoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [tareas, perfil, arboles, huertos, sponsorships, acceso, campana, fundador] = await Promise.all([
    getTareasDelDia(user.id, hoyISO()),
    getPerfil(user.id),
    getArboles(user.id),
    getHuertos(user.id),
    getActiveSponsorships("huerto", user.id),
    leerAcceso(supabase),
    leerCampanaVigente(),
    leerFundador(supabase, user.id),
  ]);

  // Sin comuna no hay zona: getZonaDeComuna caería en la zona neutra (Santiago
  // norte) y la pantalla mostraría una ubicación que la persona nunca eligió.
  const zona = perfil?.comuna ? await getZonaDeComuna(perfil.comuna) : null;
  // Pronóstico real por la comuna del perfil, con el perfil de zona como
  // respaldo. `climaDePerfil` ya resuelve la cadena entera, así que esta
  // pantalla no necesita saber de respaldos.
  const clima = await climaDePerfil(perfil?.comuna);
  const alertas = clima?.alertas ?? [];

  // Segunda línea del card Cultivos: aporta valor sin repetir el conteo
  // del título (N especies · M árboles) ni el «en plano» ya eliminado.
  const superficieTotal = huertos.reduce((acc, h) => acc + (h.superficieM2 ?? 0), 0);
  // Vista única: el mapa es lo principal; el vacío se mide por árboles + huertos.
  const esHuertoVacio = arboles.length === 0 && huertos.length === 0;
  const nombre = (user.user_metadata as Record<string, unknown>)?.["nombre"] as string | undefined;
  const nombreCorto = nombre ? nombre.split(" ")[0] : null;

  // Vista única modular: el asistente vive como modal «Abrir asistente»
  // (guía opcional sin cambiar de vista). Retoma donde quedó pendiente.
  const asistentePendiente = !perfil?.asistenteCompletadoAt;
  const sinUbicar = arboles.filter((a) => a.posX === null || a.posY === null);
  const pasos = pasosAsistente({
    huertos,
    arboles,
    sinUbicar,
    // Se monta solo al abrir el asistente (Dialog) y reutiliza los datos del
    // server para no refetchear huertos+árboles ni recargar tiles de más.
    terrenoSlot: <TerrenoSection alto={300} huertosIniciales={huertos} arbolesIniciales={arboles} />,
    altaSlot: (
      <div className="flex flex-col gap-1.5 rounded-2xl border bg-card p-4">
        <p className="text-sm font-medium">Planta tocando tu terreno</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Cierra este asistente y en el tab Terreno (satélite) pulsa «Agregar árboles»:
          cada toque sobre tu terreno planta un árbol ya ubicado, sin formularios ni pasos extra.
        </p>
      </div>
    ),
    planoSlot: <PlanoHuerto huertos={huertos} arboles={arboles} especies={ESPECIES} />,
  });
  const pasoInicial =
    huertos.length === 0 ? 0 : arboles.length === 0 ? 1 : sinUbicar.length > 0 ? 2 : 3;

  return (
    <div className="flex flex-col gap-5">
      {perfil ? (
        <Bienvenida
          nombre={nombreCorto}
          comuna={perfil.comuna}
          zona={zona?.nombre ?? null}
          plan={perfil.plan}
          ocultaInicial={!!perfil.bienvenidaOcultaAt}
        />
      ) : null}
      <EstadoDelPlan acceso={acceso} arboles={arboles.length} campana={campana} fundador={fundador} />
      {/* Header + stats — zona se lee una sola vez arriba. Va después del lienzo
          porque el saludo no compite con el mapa: es contexto, no la acción. */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            {zona ? (
              <Badge
                variant="outline"
                className="w-fit gap-1.5 rounded-full bg-card"
                title={perfil?.comuna ? `${perfil.comuna} · editar comuna` : undefined}
                render={<Link href="/perfil" />}
              >
                <MapPinned className="size-3" />
                {zona.nombre}
              </Badge>
            ) : (
              <Badge variant="outline" className="w-fit rounded-full" render={<Link href="/perfil" />}>
                Configura tu comuna
              </Badge>
            )}
            <h1 className={claseTituloPagina}>
              {nombreCorto ? `Hola, ${nombreCorto} —` : "Mi huerto"}
              <span className="text-muted-foreground"> {esHuertoVacio ? "empieza aquí" : "al día"}</span>
            </h1>
            {/* El subtítulo desapareció cuando hay zona. «Calendario fenológico y
                alertas de tu zona» no le decía nada nuevo al usuario que ya
                ve el chip con su zona arriba y tiene el mapa en pantalla, y
                empujaba el mapa hacia abajo. El caso sin zona sí se mantiene,
                porque ahí es una instrucción accionable, no decoración. */}
            {!zona ? (
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Actualiza tu comuna en tu perfil para recomendaciones a la medida.
              </p>
            ) : null}
          </div>
        </div>

        {/* UN solo bento, con las tres cifras que importan.
            Eran tres cards: Cultivos, Hoy y (antes) una de tareas. Entotal
            mostraban cinco números antes de llegar al mapa, y dos de ellos
            decían lo mismo —«5 especies · 26 árboles» en Cultivos y «27 en el
            mapa» en el lienzo—, así que la pantalla arrancaba con un conteo
            repetido en vez de con algo accionable.

            Los tres datos que quedan son los que cambian una decisión hoy:
            cuántas tareas te tocan, si hay avisos de clima, y cuántos árboles
            tienes. Cultivos es además el enlace al índice de especies, que es
            el camino corto a los árboles (antes había que buscarlos dentro del
            mapa). El `render` del Card hace que toda la superficie sea el
            target, sin anidar un botón dentro de otro. */}
        <Card
          className="group cursor-pointer overflow-hidden rounded-2xl transition-colors hover:border-primary/40 focus-visible:border-ring"
          render={<Link href="/especie/especies" />}
          aria-label={`${tareas.length} tareas hoy, ${alertas.length} ${alertas.length === 1 ? "aviso" : "avisos"}, ${arboles.length} árboles. Ver todas las especies`}
        >
          <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-2xl font-semibold tabular-nums">{tareas.length}</span>
              <span className="text-sm text-muted-foreground">
                {tareas.length === 1 ? "tarea" : "tareas"} para hoy
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-heading text-2xl font-semibold tabular-nums">{alertas.length}</span>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                {alertas.length === 0 ? (
                  <Sun className="size-3.5" />
                ) : (
                  <AlertTriangle className="size-3.5 text-destructive" />
                )}
                {alertas.length === 0 ? "sin avisos de clima" : alertas.length === 1 ? "aviso de clima" : "avisos de clima"}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-heading text-2xl font-semibold tabular-nums">{arboles.length}</span>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Sprout className="size-3.5" />
                {arboles.length === 1 ? "árbol" : "árboles"}
              </span>
            </div>

            <span className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground">
              {huertos.length === 0
                ? "sin terreno dibujado"
                : `${huertos.length} ${huertos.length === 1 ? "huerto" : "huertos"} · ${Math.round(superficieTotal).toLocaleString("es-CL")} m²`}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </CardContent>
        </Card>
      </div>

      {/* LIENZO.
          Va después del saludo y del bento, no antes. La primera versión de
          este change lo puso arriba de todo, y el resultado era un mapa sin
          contexto: ni el nombre de la zona, ni un saludo, ni un «tienes 5 tareas
          hoy». El change pedía que el mapa dejara de estar escondido detrás de
          una tab, que era el problema real — no que fuera la primera cosa de la
          pantalla. */}
      <WorkbenchModular
        huertos={huertos}
        arboles={arboles}
        asistente={
          <AsistenteFlotante
            pasos={pasos}
            pasoInicial={pasoInicial}
            marcarCompletado={asistentePendiente}
            onCompletar={marcarAsistenteCompletado}
            skipCompletado={!asistentePendiente}
          />
        }
      />

      {/* Clima, tareas y «qué plantar» se fueron a sus secciones:
          Agenda › Clima del huerto, Agenda › Calendario y tareas y
          Aprende › Aptas para mi zona. Mi huerto queda con el terreno y lo que
          produce (Mapa · Bitácora · Logros). */}
      {sponsorships.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {sponsorships.slice(0, 2).map((s) => (
            <NativeAdSlot key={s.id} sponsorship={s} />
          ))}
        </div>
      ) : null}

      {/* Sponsorships secundarias */}
      {sponsorships.length > 2 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {sponsorships.slice(2).map((s) => (
            <SponsoredBanner key={s.id} sponsorship={s} />
          ))}
        </div>
      ) : null}

      {esHuertoVacio ? (
        <Alert className="rounded-2xl border-dashed bg-muted/20">
          <Compass aria-hidden />
          <AlertTitle>¿No sabes por dónde partir?</AlertTitle>
          <AlertDescription>
            Mira las{" "}
            <Link href="/recomendadas" className="font-medium text-primary underline-offset-4 hover:underline">
              especies recomendadas
            </Link>{" "}
            o explora el{" "}
            <Link href="/explorar" className="font-medium text-primary underline-offset-4 hover:underline">
              catálogo completo
            </Link>
            .
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
