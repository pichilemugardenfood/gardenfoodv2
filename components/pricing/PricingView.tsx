"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Clock, Minus, Plus, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useConfirmar } from "@/components/ui/confirm-dialog";
import { PAGOS_HABILITADOS, type BillingInterval, type PlanAcceso } from "@/lib/payments/plans";
import { salirDeLaListaFundador } from "@/lib/planes/acciones";
import { ContadorFundador } from "@/components/planes/ContadorFundador";
import { DialogoFundador } from "@/components/planes/DialogoFundador";
import { SelloCampana, plazoDeCampana } from "@/components/planes/SelloCampana";
import {
  PLAN_FUNDADOR,
  ahorroAnualPct,
  avisoDeCampana,
  cuposDe,
  diasQueQuedan,
  esPlanDePago,
  formatoCLP,
  mejorasDeCampana,
  precioAlMes,
  precioFundador,
  textoDescuento,
} from "@/lib/planes/logica";
import type { OrigenFundador } from "@/lib/planes/origenes";
import type { Campana, CuposFundador, Fundador, Plan, PlanDePago } from "@/lib/planes/tipos";
import { toast } from "sonner";

interface Props {
  planes: Plan[];
  /** null sin sesión; si no, el plan del perfil. */
  planActual: PlanAcceso | null;
  /** La campaña vigente, si hay. */
  campana: Campana | null;
  /** Cupos fundador de la campaña vigente; null si no hay campaña o no se pudieron leer. */
  cupos: CuposFundador | null;
  /** Si la persona ya está en la lista fundador. */
  fundador: Fundador | null;
  /** AAAA-MM-DD en hora de Chile. */
  hoy: string;
  /** Llega desde otra pantalla con la intención de anotarse: abre el diálogo. */
  abrirFundador?: PlanDePago | null;
  /** Pantalla desde la que llegó; por defecto, Planes. */
  origenFundador?: OrigenFundador;
}

/**
 * Planes y precios, tal como están en la base. El precio se muestra «al mes»:
 * en anual, el total del año repartido en 12 (el total real se ve en el pago).
 * Mientras los pagos no abren y hay campaña, el plan Full ofrece reservar uno
 * de los cupos fundador, con su contador.
 */
export function PricingView({ planes, planActual, campana, cupos, fundador, hoy, abrirFundador = null, origenFundador = "planes" }: Props) {
  const conSesion = planActual !== null;
  const [interval, setInterval] = useState<BillingInterval>("yearly");
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminosAceptados, setTerminosAceptados] = useState(false);
  // La lista fundador sigue abierta mientras haya campaña, aunque los pagos estén abiertos.
  const listaAbierta = campana !== null;
  const hayCupos = cupos === null || cupos.quedan > 0;
  const [dialogoFundador, setDialogoFundador] = useState(() => !PAGOS_HABILITADOS && !!abrirFundador && conSesion && !fundador && listaAbierta && hayCupos);
  const [guardando, startTransition] = useTransition();
  const [confirmar, dialogoConfirmar] = useConfirmar();
  const router = useRouter();

  const dePago = planes.filter((p) => p.dePago);
  const full = planes.find((p) => p.clave === PLAN_FUNDADOR && p.dePago) ?? null;
  const ahorroAnual = ahorroAnualPct(dePago);
  const quedan = campana ? diasQueQuedan(hoy, campana.hasta) : null;
  // El descuento que se muestra en Full: el de la persona si ya es fundadora; si
  // no, el de la campaña mientras la lista esté abierta y queden cupos.
  const descuento = fundador ?? (listaAbierta && campana && hayCupos ? { descuentoPct: campana.descuentoPct, descuentoMeses: campana.descuentoMeses } : null);
  const ofertaFundador = full && descuento && descuento.descuentoPct > 0 ? descuento : null;
  const linkRegistroFundador = `/registro?next=${encodeURIComponent(`/pricing?fundador=${PLAN_FUNDADOR}&origen=${origenFundador}`)}`;

  async function subscribe(tier: string) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/payments/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, interval, aceptoTerminos: terminosAceptados }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push(`/login?next=/pricing`);
        return;
      }
      if (!res.ok || data.error || !data.url) {
        setError(data.error ?? "No se pudo iniciar la suscripción");
        setSubmitting(false);
        return;
      }
      // Redirect to Mercado Pago's hosted checkout where the card is entered.
      // eslint-disable-next-line react-hooks/immutability -- external redirect to Mercado Pago
      window.location.href = data.url;
    } catch {
      setError("Error de red. Intenta nuevamente.");
      setSubmitting(false);
    }
  }

  async function salir() {
    const ok = await confirmar({
      titulo: "¿Salir de la lista fundador?",
      descripcion: "Liberas tu cupo y pierdes el precio fundador. Si alguien lo toma, no podrás recuperarlo.",
      confirmar: "Salir de la lista",
      destructiva: true,
    });
    if (!ok) return;
    startTransition(async () => {
      const r = await salirDeLaListaFundador();
      if (!r.ok) toast.error(r.error);
      else router.refresh();
    });
  }

  /** Con pagos abiertos: suscribirse a Full con el precio fundador (pide aceptar las condiciones antes). */
  function suscribirFundador() {
    if (!conSesion) {
      router.push(`/registro?next=${encodeURIComponent("/pricing")}`);
      return;
    }
    if (!terminosAceptados) {
      document.getElementById("terminos")?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.info("Acepta las condiciones para suscribirte.");
      return;
    }
    setSelectedTier(PLAN_FUNDADOR);
    void subscribe(PLAN_FUNDADOR);
  }

  /** El botón «Quiero ser fundador», según haya sesión o no. */
  function botonFundador(className: string, texto = "Quiero ser fundador") {
    if (PAGOS_HABILITADOS) {
      return (
        <Button size="lg" className={className} disabled={submitting} onClick={suscribirFundador}>
          {submitting && selectedTier === PLAN_FUNDADOR ? "Redirigiendo a Mercado Pago…" : "Suscribirme como fundador"}
        </Button>
      );
    }
    return conSesion ? (
      <Button size="lg" className={className} onClick={() => setDialogoFundador(true)}>
        {texto}
      </Button>
    ) : (
      <Button size="lg" className={className} render={<Link href={linkRegistroFundador} />}>
        {texto}
      </Button>
    );
  }

  const botonDamasco = "min-h-12 bg-damasco px-6 text-[15px] font-semibold text-damasco-tinta hover:bg-damasco/90 dark:text-[#2a1606]";

  return (
    <div className="flex flex-col gap-10">
      {dialogoConfirmar}

      {/* ── Portada: título, frecuencia y la oferta fundador con su contador ── */}
      <section className="relative overflow-hidden rounded-[2rem] bg-bosque px-5 py-8 text-bosque-foreground sm:px-10 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
          <div className="flex flex-col gap-6">
            <div>
              <h1 className="display text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">Planes</h1>
              <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-bosque-foreground/80">
                Empieza gratis. Pasa a un plan cuando tu huerto crezca. Cancela cuando quieras.
              </p>
            </div>
            <div
              role="group"
              aria-label="Frecuencia de cobro"
              className="inline-flex shrink-0 gap-1 self-start rounded-full bg-bosque-foreground/10 p-1 ring-1 ring-bosque-foreground/20"
            >
              <button
                type="button"
                onClick={() => setInterval("monthly")}
                aria-pressed={interval === "monthly"}
                className={`press h-11 rounded-full px-5 text-[14px] font-medium transition-colors ${interval === "monthly" ? "bg-bosque-foreground text-bosque" : "text-bosque-foreground hover:bg-bosque-foreground/10"}`}
              >
                Mensual
              </button>
              <button
                type="button"
                onClick={() => setInterval("yearly")}
                aria-pressed={interval === "yearly"}
                className={`press inline-flex h-11 items-center gap-2 rounded-full pr-1.5 pl-5 text-[14px] font-medium transition-colors ${interval === "yearly" ? "bg-bosque-foreground text-bosque" : "text-bosque-foreground hover:bg-bosque-foreground/10"}`}
              >
                Anual
                {ahorroAnual > 0 ? (
                  <span className="rounded-full bg-damasco px-2.5 py-1.5 text-[13px] leading-none font-semibold text-damasco-tinta dark:text-[#2a1606]">
                    −{ahorroAnual}%
                  </span>
                ) : (
                  <span className="w-2" />
                )}
              </button>
            </div>
          </div>

          {full && campana && (listaAbierta || fundador) && ofertaFundador ? (
            <div className="flex flex-col gap-4 rounded-3xl bg-bosque-foreground/[0.07] p-5 ring-1 ring-damasco/60 sm:p-6">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-damasco px-3 py-1.5 text-[13px] leading-none font-semibold text-damasco-tinta dark:text-[#2a1606]">
                <Sparkles className="size-3.5" aria-hidden />
                {fundador ? "Eres fundador" : cupos ? `Solo ${cupos.total} cupos` : "Cupos limitados"}
              </span>
              <div>
                <p className="text-[15px] text-bosque-foreground/80">Plan {full.nombre} a precio fundador</p>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-heading text-5xl font-bold tracking-tight tabular-nums">
                    {formatoCLP(precioFundador(precioAlMes(full, interval), ofertaFundador.descuentoPct))}
                  </span>
                  <span className="text-bosque-foreground/80">/mes</span>
                  <span className="text-[15px] tabular-nums text-bosque-foreground/60 line-through">{formatoCLP(precioAlMes(full, "monthly"))}</span>
                </p>
                <p className="mt-1 text-[14px] font-semibold text-damasco">{textoDescuento(ofertaFundador.descuentoPct, ofertaFundador.descuentoMeses)}</p>
              </div>
              {cupos && !fundador ? <ContadorFundador cupos={cupos} /> : null}
              {fundador ? (
                <p className="text-[14px] leading-relaxed text-bosque-foreground/80">
                  {PAGOS_HABILITADOS
                    ? "Tu precio fundador ya se aplica al suscribirte al plan Full."
                    : "Tu cupo está reservado. Te escribiremos al correo de tu cuenta cuando abra el plan Full. No se te cobra nada ahora."}
                </p>
              ) : listaAbierta && hayCupos && planActual !== PLAN_FUNDADOR ? (
                <div className="flex flex-col gap-2">
                  {botonFundador(`${botonDamasco} w-full`, "Reservar mi cupo fundador")}
                  <p className="text-center text-[13px] text-bosque-foreground/70">
                    {PAGOS_HABILITADOS ? "El precio fundador queda fijo mientras mantengas tu suscripción." : "Gratis. No se te cobra nada hasta que abra el plan."}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {fundador ? (
        <div role="status" className="flex flex-col gap-3 rounded-3xl bg-damasco-suave p-5 text-damasco-tinta sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex flex-col gap-1.5">
            <p className="text-[19px] leading-snug font-semibold">Estás en la lista fundador</p>
            <p className="max-w-[62ch] text-[15px] leading-relaxed">
              Te anotaste el {new Date(`${fundador.desde}T12:00:00Z`).toLocaleDateString("es-CL", { day: "numeric", month: "long", timeZone: "UTC" })}.
              Tendrás el plan Full con {textoDescuento(fundador.descuentoPct, fundador.descuentoMeses)}.
            </p>
          </div>
          <Button variant="outline" className="min-h-11 shrink-0 self-start bg-transparent sm:self-auto" disabled={guardando} onClick={salir}>
            Salir de la lista
          </Button>
        </div>
      ) : null}

      {campana && mejorasDeCampana(planes.find((p) => p.clave === "gratuito") ?? planes[0], campana).length > 0 ? (
        <div role="status" className="flex flex-col gap-2.5 rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-7">
          <SelloCampana campana={campana} />
          <p className="text-[19px] leading-snug font-semibold">
            {campana.nombre}
            {quedan !== null ? <span className="font-normal text-foreground/70"> · {quedan === 1 ? "último día" : `quedan ${quedan} días`}</span> : null}
          </p>
          <p className="max-w-[62ch] text-[15px] leading-relaxed text-foreground/80">{avisoDeCampana(campana, listaAbierta && hayCupos && !PAGOS_HABILITADOS)}</p>
        </div>
      ) : !campana && !PAGOS_HABILITADOS ? (
        <div role="status" className="flex flex-col gap-1.5 rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-7">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Clock className="size-4" aria-hidden /> Muy pronto
          </p>
          <p className="max-w-[62ch] text-[15px] leading-relaxed">
            Estamos terminando de habilitar los pagos. Los planes {dePago.map((p) => p.nombre).join(", ").replace(/, ([^,]*)$/, " y $1")} se podrán
            contratar muy pronto; mientras tanto, {conSesion ? "usa" : "crea tu cuenta gratis y usa"} todo lo del plan Gratis.
          </p>
        </div>
      ) : null}

      {/* Aviso Ley del Consumidor: retracto, débito automático, cancelación.
          Solo cuando se puede contratar: sin pagos no hay nada que aceptar. */}
      {PAGOS_HABILITADOS ? (
      <div id="terminos" className="scroll-mt-24 rounded-3xl bg-stage p-5 sm:p-7">
        <h2 className="mb-2 text-sm font-semibold">Condiciones de la contratación electrónica</h2>
        <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
          Al suscribirte contratas un servicio digital con <strong>débito automático
          recurrente</strong> vía Mercado Pago, con el monto e intervalo del plan elegido. Tienes{" "}
          <strong>derecho de retracto dentro de los 10 días corridos</strong> siguientes a la
          contratación (art. 3 bis, Ley 19.496): escríbenos a{" "}
          <a className="underline" href="mailto:pichilemugardenfood@gmail.com">pichilemugardenfood@gmail.com</a>{" "}
          para ejercerlo. Además puedes <strong>cancelar la suscripción cuando quieras</strong>{" "}
          desde tu perfil. Revisa los{" "}
          <Link className="underline" href="/legal/terminos">Términos y Condiciones</Link> y la{" "}
          <Link className="underline" href="/legal/privacidad">Política de privacidad</Link>.
        </p>
        <label className="mt-3 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={terminosAceptados}
            onChange={(e) => setTerminosAceptados(e.target.checked)}
            className="mt-0.5 size-4 shrink-0"
          />
          <span>
            He leído y acepto los{" "}
            <Link className="underline" href="/legal/terminos">Términos y Condiciones</Link> y la{" "}
            <Link className="underline" href="/legal/privacidad">Política de privacidad</Link>.
          </span>
        </label>
      </div>
      ) : null}

      {planes.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-[15px] text-muted-foreground">
          No pudimos cargar los planes. Revisa tu conexión y vuelve a entrar en unos minutos.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {planes.map((plan) => {
          const alMes = precioAlMes(plan, interval);
          const alMesSinAnual = precioAlMes(plan, "monthly");
          const active = selectedTier === plan.clave;
          const esElActual = planActual === plan.clave;
          const esFull = plan.clave === PLAN_FUNDADOR;
          const conFundador = esFull && ofertaFundador !== null;
          const precioVisible = conFundador ? precioFundador(alMes, ofertaFundador.descuentoPct) : alMes;
          const tachado = plan.dePago && precioVisible < alMesSinAnual ? alMesSinAnual : null;
          const menos = [
            plan.logrosLibres !== null ? `Solo los ${plan.logrosLibres} primeros logros` : null,
            plan.dePago || plan.analitica ? null : "Sin analítica de cosechas",
            plan.anuncios ? "Con anuncios en Explorar" : null,
          ].filter((x): x is string => x !== null);
          const destacado = esFull;
          const tenue = destacado ? "text-bosque-foreground/70" : "text-muted-foreground";
          const icono = destacado ? "text-damasco" : "text-primary";
          return (
            <Card
              key={plan.clave}
              className={`relative flex flex-col rounded-3xl py-6 [--card-spacing:--spacing(6)] ${
                destacado
                  ? "bg-bosque text-bosque-foreground ring-2 ring-damasco"
                  : plan.dePago
                    ? `bg-card ${active || esElActual ? "ring-2 ring-primary" : "ring-primary/25"}`
                    : `bg-stage ${esElActual ? "ring-2 ring-primary" : "ring-border"}`
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-[17px]">{plan.nombre}</CardTitle>
                  {esElActual ? (
                    <Badge>Estás aquí</Badge>
                  ) : destacado && conFundador ? (
                    <Badge className="bg-damasco text-damasco-tinta dark:text-[#2a1606]">{fundador ? "Tu precio fundador" : "Fundador"}</Badge>
                  ) : plan.dePago && !PAGOS_HABILITADOS ? (
                    <Badge variant="secondary">Muy pronto</Badge>
                  ) : null}
                </div>
                <CardDescription className={tenue}>{plan.paraQuien}</CardDescription>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-heading text-[2.6rem] leading-none font-bold tracking-tight tabular-nums">{formatoCLP(precioVisible)}</span>
                  <span className={tenue}>{plan.dePago ? "/mes" : "/para siempre"}</span>
                  {tachado !== null ? <span className={`text-[15px] tabular-nums line-through ${tenue}`}>{formatoCLP(tachado)}</span> : null}
                </div>
                {plan.dePago ? (
                  <p className={`mt-1.5 text-[13px] ${tenue}`}>
                    {conFundador ? (
                      <span className={`font-semibold ${destacado ? "text-damasco" : "text-foreground"}`}>
                        {textoDescuento(ofertaFundador.descuentoPct, ofertaFundador.descuentoMeses)}
                        {" · "}
                      </span>
                    ) : null}
                    {interval === "yearly" ? "Facturado anualmente" : "Facturado cada mes"}
                  </p>
                ) : null}
              </CardHeader>
              <CardContent className="flex-1">
                {/* La lista es el plan tal como es siempre; lo que suma la campaña va aparte, abajo. */}
                <ul className="space-y-2.5 text-[14px]">
                  {[...cuposDe(plan, null), ...plan.incluye].map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <Check className={`mt-0.5 size-4 shrink-0 ${icono}`} aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {campana && mejorasDeCampana(plan, campana).length > 0 ? (
                  <div className="mt-4 flex flex-col gap-2 border-t pt-4">
                    <p className="text-[13px] font-semibold">Además, por la campaña ({plazoDeCampana(campana)})</p>
                    <ul className="space-y-2 text-[14px]">
                      {mejorasDeCampana(plan, campana).map((m) => (
                        <li key={m} className="flex gap-2.5">
                          <Plus className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[13px] leading-snug text-muted-foreground">Lo demás del plan Gratis no cambia con la campaña.</p>
                  </div>
                ) : null}
                {plan.proximamente.length > 0 ? (
                  <div className={`mt-4 border-t pt-4 ${destacado ? "border-bosque-foreground/15" : ""}`}>
                    <p className={`text-[13px] font-semibold ${tenue}`}>Próximamente</p>
                    <ul className={`mt-2 space-y-2 text-sm ${tenue}`}>
                      {plan.proximamente.map((f) => (
                        <li key={f} className="flex gap-2.5">
                          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {menos.length > 0 ? (
                  <ul className={`mt-4 space-y-2 border-t pt-4 text-sm ${tenue}`}>
                    {menos.map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </CardContent>
              <CardFooter className="flex-col gap-3 border-0 bg-transparent pt-2">
                {!plan.dePago ? (
                  !conSesion ? (
                    <Button variant="outline" className="min-h-11 w-full" render={<Link href="/registro?next=/huerto" />}>
                      Crear cuenta gratis
                    </Button>
                  ) : (
                    <Button variant="outline" className="min-h-11 w-full" disabled>
                      {esElActual ? "Tu plan actual" : "Incluido en tu plan"}
                    </Button>
                  )
                ) : esElActual ? (
                  <Button className="min-h-11 w-full" variant="outline" disabled>
                    Tu plan actual
                  </Button>
                ) : planActual === "admin" ? (
                  <Button className="min-h-11 w-full" variant="outline" disabled>
                    Incluido en tu cuenta de administrador
                  </Button>
                ) : !PAGOS_HABILITADOS ? (
                  esFull && fundador ? (
                    <Button className="min-h-11 w-full" variant="outline" disabled>
                      Cupo reservado
                    </Button>
                  ) : esFull && listaAbierta && hayCupos ? (
                    botonFundador(`${botonDamasco} w-full`)
                  ) : (
                    <Button className="min-h-11 w-full" variant="secondary" disabled>
                      Muy pronto
                    </Button>
                  )
                ) : (
                <>
                <Button
                  className={`min-h-11 w-full ${destacado ? botonDamasco : ""}`}
                  disabled={submitting || !terminosAceptados}
                  title={terminosAceptados ? undefined : "Acepta los Términos y Condiciones para continuar"}
                  onClick={() => {
                    setSelectedTier(plan.clave);
                    subscribe(plan.clave);
                  }}
                >
                  {submitting && active ? "Redirigiendo a Mercado Pago…" : "Suscribirse"}
                </Button>
                {!terminosAceptados ? (
                  <a href="#terminos" className={`text-center text-[13px] underline-offset-4 hover:underline ${tenue}`}>
                    Acepta las condiciones de arriba para suscribirte
                  </a>
                ) : null}
                {error && active && (
                  <p className="text-sm text-destructive">{error}</p>
                )}
                </>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <p className="max-w-[70ch] text-[13px] leading-relaxed text-muted-foreground">
        Precios en pesos chilenos, con IVA incluido. En el plan anual, el precio al mes es el total del año dividido en 12: se cobra el total al
        suscribirte y se renueva cada año. El resumen de lo que pagas, sin descuentos que no te correspondan, lo ves en Mercado Pago antes de confirmar.
        «Próximamente» son funciones anunciadas que todavía no están disponibles.
        {listaAbierta && campana && cupos
          ? ` El precio fundador es solo para el plan Full y para las primeras ${cupos.total} personas que se anoten, y se mantiene mientras sigan suscritas.`
          : ""}
      </p>

      {campana && full ? (
        <DialogoFundador
          abierto={dialogoFundador}
          alCerrar={() => setDialogoFundador(false)}
          planes={dePago.flatMap((p) => (esPlanDePago(p.clave) ? [{ clave: p.clave, nombre: p.nombre, precioMensual: p.precioMensual, precioAnual: p.precioAnual }] : []))}
          campana={campana}
          cupos={cupos}
          periodo={interval}
          origen={origenFundador}
        />
      ) : null}

      {/* Ayuda de sandbox: solo en desarrollo local. En producción (y en los
          previews de Vercel) no se renderiza: expone datos de prueba. */}
      {process.env.NODE_ENV !== "production" ? (
      <details className="order-last rounded-2xl border border-border p-4 text-sm">
        <summary className="cursor-pointer font-medium">¿Cómo probar en sandbox? (solo TEST)</summary>
        <div className="mt-3 flex flex-col gap-2 text-muted-foreground">
          <p>En el checkout de Mercado Pago usa <b>exactamente</b>:</p>
          <ul className="list-disc pl-5">
            <li>Tarjeta crédito <b>Mastercard 5416 7526 0258 2580</b> — CVV 123 — Vence 11/30</li>
            <li>Nombre titular: <b>APRO</b> Apellido: <b>APRO</b> (mayúsculas)</li>
            <li>Documento: Tipo <b>Otro</b> · Número <b>123456789</b></li>
            <li>Email distinto al vendedor (`johangutierrez@outlook.cl` es el collector — no lo uses como payer)</li>
          </ul>
          <p>Desactiva AdBlock/Brave Shield y permite cookies de terceros para `mercadopago.cl` y `gstatic.com/recaptcha`, o el `matt.mercadopago.cl` y `api.mercadolibre.com/tracks` bloqueados (`ERR_BLOCKED_BY_CLIENT`) harán que el pago aparezca como <i>Tu pago fue rechazado → Pagar con otro medio</i> aunque la tarjeta sea correcta.</p>
          <p>Si ves <code>preference-id</code> y `rejected` en la URL, es que el titular no fue `APRO` o usaste débito (`4023...4373` es débito — suscripciones requieren crédito).</p>
          <p className="text-xs">Prueba directa (sin pasar por tu app): <a className="underline" href="https://www.mercadopago.cl/subscriptions/checkout?preapproval_id=8ba5e1478a934b21983797727d4cf3bc&activation=true" target="_blank" rel="noopener">init_point de prueba huertero 9990</a> (payer `gardenfood.tester.1787264643@example.com`).</p>
        </div>
      </details>
      ) : null}
    </div>
  );
}
