"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Clock, Minus } from "lucide-react";
import { PAGOS_HABILITADOS, PLANS, type BillingInterval, type PlanAcceso } from "@/lib/payments/plans";

function formatCLP(n: number): string {
  return `$${n.toLocaleString("es-CL")}`;
}

/**
 * `planActual`: null sin sesión; si no, el plan del perfil. Con sesión no se
 * ofrece «Crear cuenta gratis» y el plan que ya tiene se marca «Estás aquí».
 */
export function PricingView({ planActual }: { planActual: PlanAcceso | null }) {
  const conSesion = planActual !== null;
  const enGratis = planActual === "gratuito";
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminosAceptados, setTerminosAceptados] = useState(false);
  const router = useRouter();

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

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">Planes</h1>
          <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-foreground/75">
            Empieza gratis. Pasa a un plan cuando tu huerto crezca. Cancela cuando quieras.
          </p>
        </div>
        <div role="group" aria-label="Frecuencia de cobro" className="inline-flex shrink-0 gap-1 self-start rounded-full bg-muted p-1 sm:self-auto">
          <button
            type="button"
            onClick={() => setInterval("monthly")}
            aria-pressed={interval === "monthly"}
            className={`press h-10 rounded-full px-5 text-[14px] font-medium transition-colors ${interval === "monthly" ? "bg-ink text-ink-foreground" : "text-foreground/70 hover:text-foreground"}`}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setInterval("yearly")}
            aria-pressed={interval === "yearly"}
            className={`press h-10 rounded-full px-5 text-[14px] font-medium transition-colors ${interval === "yearly" ? "bg-ink text-ink-foreground" : "text-foreground/70 hover:text-foreground"}`}
          >
            Anual (2 meses gratis)
          </button>
        </div>
      </div>

      {!PAGOS_HABILITADOS ? (
        <div role="status" className="flex flex-col gap-1.5 rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-7">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Clock className="size-4" aria-hidden /> Muy pronto
          </p>
          <p className="max-w-[62ch] text-[15px] leading-relaxed">
            Estamos terminando de habilitar los pagos. Los planes Huertero, Cosecha y Full se podrán contratar muy
            pronto; mientras tanto, {conSesion ? "usa" : "crea tu cuenta gratis y usa"} todo lo del plan Gratis.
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className={`flex flex-col rounded-3xl py-6 [--card-spacing:--spacing(6)] ${enGratis ? "ring-2 ring-primary" : "ring-border"}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Gratis</CardTitle>
              {enGratis ? <Badge>Estás aquí</Badge> : <Badge variant="secondary">Para empezar</Badge>}
            </div>
            <CardDescription>Prueba el huerto sin pagar nada.</CardDescription>
            <div className="mt-3">
              <span className="font-heading text-4xl font-bold tracking-tight tabular-nums">$0</span>
              <span className="text-muted-foreground">/para siempre</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1">
            <ul className="space-y-2.5 text-[14px]">
              {[
                "Hasta 3 cultivos y 1 árbol",
                "Calendario y tareas",
                "Registro de cosechas",
                "Fichas técnicas completas",
                "Calculadoras y diagnóstico",
                "Con anuncios patrocinados",
              ].map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-4 space-y-2 border-t pt-4 text-sm text-muted-foreground">
              {["Sin logros", "Sin analítica de producción"].map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="border-0 bg-transparent pt-2">
            {!conSesion ? (
              <Button
                variant="outline"
                className="w-full"
                render={<Link href="/registro?next=/huerto" />}
              >
                Crear cuenta gratis
              </Button>
            ) : (
              <Button variant="outline" className="w-full" disabled>
                {enGratis ? "Tu plan actual" : "Incluido en tu plan"}
              </Button>
            )}
          </CardFooter>
        </Card>

        {PLANS.map((plan) => {
          const price = interval === "yearly" ? plan.yearly : plan.monthly;
          const active = selectedTier === plan.tier;
          const esElActual = planActual === plan.tier;
          return (
            <Card
              key={plan.tier}
              className={`flex flex-col rounded-3xl py-6 [--card-spacing:--spacing(6)] ${active || esElActual ? "ring-2 ring-primary" : "ring-border"}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {esElActual ? (
                    <Badge>Estás aquí</Badge>
                  ) : !PAGOS_HABILITADOS ? (
                    <Badge variant="secondary">Muy pronto</Badge>
                  ) : plan.tier === "full" ? (
                    <Badge>Equipo</Badge>
                  ) : null}
                </div>
                <CardDescription>{plan.tagline}</CardDescription>
                <div className="mt-3">
                  <span className="font-heading text-4xl font-bold tracking-tight tabular-nums">{formatCLP(price)}</span>
                  <span className="text-muted-foreground">/{interval === "yearly" ? "año" : "mes"}</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-2.5 text-[14px]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="flex-col gap-3 border-0 bg-transparent pt-2">
                {esElActual ? (
                  <Button className="w-full" variant="outline" disabled>
                    Tu plan actual
                  </Button>
                ) : planActual === "admin" ? (
                  <Button className="w-full" variant="outline" disabled>
                    Incluido en tu cuenta de administrador
                  </Button>
                ) : !PAGOS_HABILITADOS ? (
                  <Button className="w-full" variant="secondary" disabled>
                    Muy pronto
                  </Button>
                ) : (
                <>
                <Button
                  className="w-full"
                  disabled={submitting || !terminosAceptados}
                  title={terminosAceptados ? undefined : "Acepta los Términos y Condiciones para continuar"}
                  onClick={() => {
                    setSelectedTier(plan.tier);
                    subscribe(plan.tier);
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
