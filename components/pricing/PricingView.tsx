"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Clock, Minus, Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useConfirmar } from "@/components/ui/confirm-dialog";
import { PAGOS_HABILITADOS, type BillingInterval, type PlanAcceso } from "@/lib/payments/plans";
import { anotarseComoFundador, salirDeLaListaFundador } from "@/lib/planes/acciones";
import { DialogoFundador } from "@/components/planes/DialogoFundador";
import { SelloCampana, plazoDeCampana } from "@/components/planes/SelloCampana";
import { ahorroAnualPct, avisoDeCampana, cuposDe, esPlanDePago, mejorasDeCampana, diasQueQuedan, formatoCLP, precioDe, precioFundador, textoDescuento } from "@/lib/planes/logica";
import type { OrigenFundador } from "@/lib/planes/origenes";
import type { Campana, Fundador, Plan, PlanDePago } from "@/lib/planes/tipos";

interface Props {
  planes: Plan[];
  /** null sin sesión; si no, el plan del perfil. */
  planActual: PlanAcceso | null;
  /** La campaña vigente, si hay. */
  campana: Campana | null;
  /** Si la persona ya está en la lista fundador. */
  fundador: Fundador | null;
  /** AAAA-MM-DD en hora de Chile. */
  hoy: string;
  /** Llega desde otra pantalla con la intención de anotarse en este plan: abre el diálogo. */
  abrirFundador?: PlanDePago | null;
  /** Pantalla desde la que llegó; por defecto, Planes. */
  origenFundador?: OrigenFundador;
}

/**
 * Planes y precios, tal como están en la base. Mientras los pagos no abren y
 * hay una campaña vigente, cada plan pagado ofrece anotarse en la lista
 * fundador en vez de suscribirse.
 */
export function PricingView({ planes, planActual, campana, fundador, hoy, abrirFundador = null, origenFundador = "planes" }: Props) {
  const conSesion = planActual !== null;
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminosAceptados, setTerminosAceptados] = useState(false);
  const [planFundador, setPlanFundador] = useState<Plan | null>(
    () => (abrirFundador && planActual !== null && !fundador && campana && !PAGOS_HABILITADOS ? (planes.find((p) => p.clave === abrirFundador) ?? null) : null),
  );
  const [guardando, startTransition] = useTransition();
  const [confirmar, dialogoConfirmar] = useConfirmar();
  const router = useRouter();

  const listaAbierta = !PAGOS_HABILITADOS && campana !== null;
  const dePago = planes.filter((p) => p.dePago);
  const ahorroAnual = ahorroAnualPct(dePago);
  const quedan = campana ? diasQueQuedan(hoy, campana.hasta) : null;
  const nombreDe = (clave: string) => planes.find((p) => p.clave === clave)?.nombre ?? clave;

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

  function anotar(plan: Plan) {
    startTransition(async () => {
      const r = await anotarseComoFundador({ plan: plan.clave, aceptaAviso: true });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success(`Listo: te avisaremos cuando abra el plan ${plan.nombre}.`);
      router.refresh();
    });
  }

  async function salir() {
    const ok = await confirmar({
      titulo: "¿Salir de la lista fundador?",
      descripcion: "Dejarás de recibir el aviso y pierdes el descuento reservado. Si la campaña sigue abierta puedes volver a anotarte.",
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

  return (
    <div className="flex flex-col gap-10">
      {dialogoConfirmar}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">Planes</h1>
          <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-foreground/75">
            Empieza gratis. Pasa a un plan cuando tu huerto crezca. Cancela cuando quieras.
          </p>
        </div>
        <div role="group" aria-label="Frecuencia de cobro" className="inline-flex shrink-0 gap-1 self-start rounded-full border border-foreground/15 bg-muted p-1 sm:self-auto">
          <button
            type="button"
            onClick={() => setInterval("monthly")}
            aria-pressed={interval === "monthly"}
            className={`press h-10 rounded-full px-5 text-[14px] font-medium transition-colors ${interval === "monthly" ? "bg-ink text-ink-foreground" : "text-foreground hover:bg-foreground/5"}`}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setInterval("yearly")}
            aria-pressed={interval === "yearly"}
            className={`press inline-flex h-10 items-center gap-2 rounded-full pr-1.5 pl-5 text-[14px] font-medium transition-colors ${interval === "yearly" ? "bg-ink text-ink-foreground" : "text-foreground hover:bg-foreground/5"}`}
          >
            Anual
            {ahorroAnual > 0 ? (
              <span className="rounded-full bg-primary px-2.5 py-1.5 text-[13px] leading-none font-semibold text-primary-foreground">
                Ahorra {ahorroAnual}%
              </span>
            ) : (
              <span className="w-2" />
            )}
          </button>
        </div>
      </div>

      {fundador ? (
        <div role="status" className="flex flex-col gap-3 rounded-3xl border border-primary/35 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex flex-col gap-2.5">
            {campana ? <SelloCampana campana={campana} /> : null}
            <p className="text-[19px] leading-snug font-semibold">Estás en la lista fundador</p>
            <p className="max-w-[62ch] text-[15px] leading-relaxed text-foreground/80">
              {PAGOS_HABILITADOS
                ? `Tu descuento ya se aplica: ${textoDescuento(fundador.descuentoPct, fundador.descuentoMeses)} de suscripción, en el plan que elijas. Después pagas el precio normal.`
                : `Te escribiremos al correo de tu cuenta cuando abra el plan ${nombreDe(fundador.planInteres)}. Al suscribirte tendrás ${textoDescuento(fundador.descuentoPct, fundador.descuentoMeses)} y después el precio normal. No se te cobra nada ahora.`}
            </p>
          </div>
          <Button variant="outline" className="min-h-11 shrink-0 self-start sm:self-auto" disabled={guardando} onClick={salir}>
            Salir de la lista
          </Button>
        </div>
      ) : campana ? (
        <div role="status" className="flex flex-col gap-4 rounded-3xl border border-primary/35 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-7">
          <div className="flex flex-col gap-2.5">
          <SelloCampana campana={campana} />
          <p className="text-[19px] leading-snug font-semibold">
            {campana.nombre}
            {quedan !== null ? <span className="font-normal text-foreground/70"> · {quedan === 1 ? "último día" : `quedan ${quedan} días`}</span> : null}
          </p>
          <p className="max-w-[62ch] text-[15px] leading-relaxed text-foreground/80">
            {avisoDeCampana(campana, listaAbierta)}
          </p>
          </div>
          {/* La acción del aviso: anotarse aquí mismo, sin tener que buscar el botón en cada plan. */}
          {listaAbierta && dePago.length > 0 ? (
            conSesion ? (
              <Button size="lg" className="min-h-11 shrink-0 self-start sm:self-auto" onClick={() => setPlanFundador(dePago[0])}>
                Quiero ser fundador
              </Button>
            ) : (
              <Button
                size="lg"
                className="min-h-11 shrink-0 self-start sm:self-auto"
                render={<Link href={`/registro?next=${encodeURIComponent(`/pricing?fundador=${dePago[0].clave}`)}`} />}
              >
                Quiero ser fundador
              </Button>
            )
          ) : null}
        </div>
      ) : !PAGOS_HABILITADOS ? (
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
          const price = precioDe(plan, interval);
          const active = selectedTier === plan.clave;
          const esElActual = planActual === plan.clave;
          const esSuInteres = fundador?.planInteres === plan.clave;
          const descuento = fundador ?? (listaAbierta && campana ? { descuentoPct: campana.descuentoPct, descuentoMeses: campana.descuentoMeses } : null);
          const menos = [
            plan.logrosLibres !== null ? `Solo los ${plan.logrosLibres} primeros logros` : null,
            plan.dePago || plan.analitica ? null : "Sin analítica de cosechas",
            plan.anuncios ? "Con anuncios en Explorar" : null,
          ].filter((x): x is string => x !== null);
          return (
            <Card
              key={plan.clave}
              className={`flex flex-col rounded-3xl py-6 [--card-spacing:--spacing(6)] ${active || esElActual ? "ring-2 ring-primary" : "ring-border"}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{plan.nombre}</CardTitle>
                  {esElActual ? (
                    <Badge>Estás aquí</Badge>
                  ) : esSuInteres ? (
                    <Badge variant="secondary">En tu lista</Badge>
                  ) : plan.dePago && !PAGOS_HABILITADOS ? (
                    <Badge variant="secondary">Muy pronto</Badge>
                  ) : null}
                </div>
                <CardDescription>{plan.paraQuien}</CardDescription>
                <div className="mt-3">
                  <span className="font-heading text-4xl font-bold tracking-tight tabular-nums">{formatoCLP(price)}</span>
                  <span className="text-muted-foreground">{plan.dePago ? `/${interval === "yearly" ? "año" : "mes"}` : "/para siempre"}</span>
                </div>
                {plan.dePago && descuento ? (
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    Fundador: <span className="font-semibold text-foreground tabular-nums">{formatoCLP(precioFundador(price, descuento.descuentoPct))}</span>
                    {interval === "yearly" ? " el primer año" : ` al mes durante ${descuento.descuentoMeses} meses`}, después {formatoCLP(price)}
                  </p>
                ) : null}
              </CardHeader>
              <CardContent className="flex-1">
                {/* La lista es el plan tal como es siempre; lo que suma la campaña va aparte, abajo. */}
                <ul className="space-y-2.5 text-[14px]">
                  {[...cuposDe(plan, null), ...plan.incluye].map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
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
                  <div className="mt-4 border-t pt-4">
                    <p className="text-[13px] font-semibold text-muted-foreground">Próximamente</p>
                    <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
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
                  <ul className="mt-4 space-y-2 border-t pt-4 text-sm text-muted-foreground">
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
                    <Button variant="outline" className="w-full" render={<Link href="/registro?next=/huerto" />}>
                      Crear cuenta gratis
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full" disabled>
                      {esElActual ? "Tu plan actual" : "Incluido en tu plan"}
                    </Button>
                  )
                ) : esElActual ? (
                  <Button className="w-full" variant="outline" disabled>
                    Tu plan actual
                  </Button>
                ) : planActual === "admin" ? (
                  <Button className="w-full" variant="outline" disabled>
                    Incluido en tu cuenta de administrador
                  </Button>
                ) : !PAGOS_HABILITADOS ? (
                  esSuInteres ? (
                    <Button className="w-full" variant="outline" disabled>
                      Te avisaremos
                    </Button>
                  ) : !listaAbierta && !fundador ? (
                    <Button className="w-full" variant="secondary" disabled>
                      Muy pronto
                    </Button>
                  ) : !conSesion ? (
                    <Button className="w-full" variant="outline" render={<Link href="/registro?next=/pricing" />}>
                      Crear cuenta y anotarme
                    </Button>
                  ) : fundador ? (
                    listaAbierta ? (
                      <Button className="w-full" variant="outline" disabled={guardando} onClick={() => anotar(plan)}>
                        Prefiero este plan
                      </Button>
                    ) : (
                      <Button className="w-full" variant="secondary" disabled>
                        Muy pronto
                      </Button>
                    )
                  ) : (
                    <Button className="w-full" variant="outline" onClick={() => setPlanFundador(plan)}>
                      Quiero ser fundador
                    </Button>
                  )
                ) : (
                <>
                <Button
                  className="w-full"
                  disabled={submitting || !terminosAceptados}
                  title={terminosAceptados ? undefined : "Acepta los Términos y Condiciones para continuar"}
                  onClick={() => {
                    setSelectedTier(plan.clave);
                    subscribe(plan.clave);
                  }}
                >
                  {submitting && active
                    ? "Redirigiendo a Mercado Pago…"
                    : "Suscribirse"}
                </Button>
                {!terminosAceptados ? (
                  <a href="#terminos" className="text-center text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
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
        Precios en pesos chilenos, con IVA incluido. «Próximamente» son funciones anunciadas que todavía no están disponibles.
        {listaAbierta && campana
          ? ` El precio fundador es para quienes se anoten mientras dure la campaña y se aplica a los primeros ${campana.descuentoMeses} meses de suscripción.`
          : ""}
      </p>

      {campana && dePago.length > 0 ? (
        <DialogoFundador
          abierto={planFundador !== null}
          alCerrar={() => setPlanFundador(null)}
          planes={dePago.flatMap((p) => (esPlanDePago(p.clave) ? [{ clave: p.clave, nombre: p.nombre, precioMensual: p.precioMensual }] : []))}
          planInicial={planFundador && esPlanDePago(planFundador.clave) ? planFundador.clave : "basico"}
          campana={campana}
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
