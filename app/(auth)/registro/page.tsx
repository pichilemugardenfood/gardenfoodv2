"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Mail, Lock, User, MapPinned } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxCollection,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";
import { ConsentModal } from "@/components/cmp/ConsentModal";
import { createClient } from "@/lib/supabase/client";
import { getDeviceId } from "@/lib/telemetry/device";
import { nextSeguro } from "@/lib/auth/next";
import { buscarComuna } from "@/lib/agronomy";
import { comunasCatalogo } from "@/lib/agronomy/base";
import { ordenRegion } from "@/lib/agronomy/comunas";

type GrupoComuna = {
  value: string;
  label: string;
  items: string[];
};

// Supabase responde en inglés; estos son los rechazos que puede ver quien se registra.
function mensajeRegistro(raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes("rate limit") || m.includes("security purposes")) {
    return "Hicimos demasiados envíos seguidos. Espera unos minutos y vuelve a intentarlo.";
  }
  if (m.includes("password")) return "La contraseña debe tener al menos 6 caracteres.";
  if (m.includes("email") && m.includes("invalid")) return "Ese correo no parece válido. Revisa la escritura.";
  if (m.includes("already registered")) return "Ese correo ya tiene una cuenta. Inicia sesión o recupera tu contraseña.";
  return "No se pudo completar el registro. Intenta de nuevo.";
}

export default function RegistroPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [comuna, setComuna] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [esperandoConfirmacion, setEsperandoConfirmacion] = useState(false);
  const [cuentaExistente, setCuentaExistente] = useState(false);
  const [reenvio, setReenvio] = useState<"idle" | "enviando" | "enviado" | "error">("idle");

  const grupos: GrupoComuna[] = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const c of comunasCatalogo()) {
      if (!map.has(c.region)) map.set(c.region, []);
      map.get(c.region)!.push(c.comuna);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => ordenRegion(a) - ordenRegion(b))
      .map(([region, comunas]) => ({
      value: region,
      label: region,
      items: comunas.sort((a, b) => a.localeCompare(b, "es-CL")),
    }));
  }, []);

  const comunaMeta = comuna ? buscarComuna(comuna) : null;

  function nextActual(): string {
    const raw = new URLSearchParams(window.location.search).get("next");
    return nextSeguro(raw);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!comuna) {
      setError("Elige una comuna del listado.");
      return;
    }
    const match = buscarComuna(comuna);
    if (!match) {
      setError("No encontramos tu comuna en el catálogo. Elige una del listado.");
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre,
            comuna: match.comuna,
          },
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(nextActual())}`,
        },
      });
      if (signUpError) {
        setError(mensajeRegistro(signUpError.message));
        return;
      }
      // Con la confirmación por correo activa, Supabase no dice si el correo ya
      // estaba registrado: responde igual que a un registro nuevo, pero sin
      // identidades y sin enviar ningún correo. Sin este aviso la persona
      // espera un enlace que nunca va a llegar.
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        setCuentaExistente(true);
        return;
      }
      if (!data.session) {
        // Confirmación por email activada: el perfil se crea server-side en /auth/confirm.
        setEsperandoConfirmacion(true);
        return;
      }
      if (data.user) {
        setUserId(data.user.id);
        await supabase.from("perfiles").insert({
          id: data.user.id,
          email,
          nombre,
          comuna: match.comuna,
        });
      }
      setShowConsent(true);
    } catch {
      setError("No se pudo completar el registro. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  async function reenviarConfirmacion() {
    setReenvio("enviando");
    const supabase = createClient();
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(nextActual())}`,
      },
    });
    setReenvio(resendError ? "error" : "enviado");
  }

  function handleConsentDone() {
    router.push(nextActual());
    router.refresh();
  }

  const hasError = !!error;

  return (
    <>
      <Card className="gap-6 overflow-visible rounded-none bg-transparent py-0 shadow-none ring-0 [--card-spacing:0px]">
        <CardHeader className="gap-3 pb-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-primary">Gratis · 2 minutos</span>
            <span className="text-[13px] text-muted-foreground">Paso 1 de 2</span>
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle className="display text-[2.6rem] sm:text-5xl">Crear cuenta</CardTitle>
            <CardDescription className="text-[13px] leading-relaxed">
              Tu huerto a la medida de tu comuna. Sin tarjeta, cancela cuando quieras.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {cuentaExistente ? (
            <>
              <Alert className="rounded-xl">
                <User className="size-4" aria-hidden />
                <AlertTitle>Ese correo ya tiene una cuenta</AlertTitle>
                <AlertDescription>
                  <strong>{email}</strong> ya está registrado, así que no enviamos un correo nuevo.
                  Inicia sesión con tu contraseña o pide una nueva si no la recuerdas.
                </AlertDescription>
              </Alert>
              <Button className="h-11 w-full rounded-full" render={<Link href="/login" />}>
                Iniciar sesión
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" className="h-11 w-full rounded-full" render={<Link href="/recuperar" />}>
                Recuperar contraseña
              </Button>
              <Button
                variant="ghost"
                className="h-11 w-full rounded-full"
                onClick={() => {
                  setCuentaExistente(false);
                  setEmail("");
                }}
              >
                Usar otro correo
              </Button>
            </>
          ) : esperandoConfirmacion ? (
            <>
              <Alert className="rounded-xl">
                <Mail className="size-4" aria-hidden />
                <AlertTitle>Revisa tu correo</AlertTitle>
                <AlertDescription>
                  Enviamos un enlace de confirmación a <strong>{email}</strong>. Ábrelo para activar tu
                  cuenta; si no aparece, revisa spam o promociones.
                </AlertDescription>
              </Alert>
              <Button variant="outline" className="h-11 w-full rounded-full" render={<Link href="/login" />}>
                Ya confirmé — iniciar sesión
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button
                variant="ghost"
                className="h-11 w-full rounded-full"
                disabled={reenvio === "enviando" || reenvio === "enviado"}
                onClick={reenviarConfirmacion}
              >
                {reenvio === "enviado"
                  ? "Correo reenviado"
                  : reenvio === "enviando"
                    ? "Reenviando…"
                    : "¿No llegó? Reenviar correo"}
              </Button>
              {reenvio === "error" ? (
                <p className="text-center text-[13px] text-destructive">
                  No pudimos reenviarlo ahora. Espera unos minutos y vuelve a intentarlo.
                </p>
              ) : null}
            </>
          ) : (
          <>
          {hasError ? (
            <Alert variant="destructive" className="rounded-xl">
              <AlertTitle>Revisa tus datos</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="nombre">Nombre</FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <User aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="nombre"
                    placeholder="Ej. Camila Rojas"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </InputGroup>
                <FieldDescription>Como aparecerá en tu huerto.</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Correo</FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <Mail aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    type="email"
                    placeholder="tu@correo.cl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </InputGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <Lock aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                    autoComplete="new-password"
                  />
                </InputGroup>
                <FieldDescription>Mínimo 8 caracteres. Usa una clave segura.</FieldDescription>
              </Field>

              <Field data-invalid={hasError && !comuna ? true : undefined}>
                <FieldLabel htmlFor="comuna">Comuna</FieldLabel>
                <Combobox items={grupos} value={comuna} onValueChange={(v) => setComuna(v as string | null)} autoHighlight>
                  <ComboboxInput id="comuna" placeholder="Busca tu comuna… ej. La Florida" aria-label="Comuna" />
                  <ComboboxContent>
                    <ComboboxEmpty>No se encontró. Prueba sin tilde.</ComboboxEmpty>
                    <ComboboxList>
                      {(group: GrupoComuna) => (
                        <ComboboxGroup key={group.value} items={group.items}>
                          <ComboboxLabel className="flex items-center gap-1.5">
                            <MapPinned className="size-3" /> {group.label}
                          </ComboboxLabel>
                          <ComboboxCollection>
                            {(item: string) => (
                              <ComboboxItem key={item} value={item}>
                                {item}
                              </ComboboxItem>
                            )}
                          </ComboboxCollection>
                        </ComboboxGroup>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                <FieldDescription className="text-xs">
                  346 comunas — escribe y elige. Región y zona se asignan solas.
                </FieldDescription>
                {comunaMeta ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <Badge variant="secondary" className="gap-1 rounded-full text-xs">
                      <MapPinned className="size-3" /> {comunaMeta.region}
                    </Badge>
                    <Badge variant="outline" className="rounded-full text-xs">
                      Zona {comunaMeta.zonaId}
                    </Badge>
                  </div>
                ) : null}
              </Field>

              {hasError ? <FieldError>{error}</FieldError> : null}
            </FieldGroup>

            <Button type="submit" className="h-11 w-full rounded-full text-[15px]" disabled={submitting}>
              {submitting ? (
                "Creando cuenta…"
              ) : (
                <>
                  Crear cuenta
                  <ArrowRight data-icon="inline-end" />
                </>
              )}
            </Button>

            <div className="flex items-start gap-2.5">
              <Checkbox id="edad-confirmada" required className="mt-0.5" />
              <label
                htmlFor="edad-confirmada"
                className="cursor-pointer text-xs leading-relaxed text-muted-foreground"
              >
                Declaro tener al menos <strong>14 años</strong>. Si tengo entre 14 y 16, cuento con
                la autorización de mis representantes legales. Al crear tu cuenta aceptas los{" "}
                <Link href="/legal/terminos" className="font-medium text-primary underline-offset-4 hover:underline">
                  términos
                </Link>{" "}
                y la{" "}
                <Link href="/legal/privacidad" className="font-medium text-primary underline-offset-4 hover:underline">
                  privacidad
                </Link>
                .
              </label>
            </div>
          </form>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Separator className="flex-1" />
              <span className="text-[13px] text-muted-foreground">¿ya tienes cuenta?</span>
              <Separator className="flex-1" />
            </div>
            <Button variant="outline" className="h-11 w-full rounded-full" render={<Link href="/login" />}>
              Iniciar sesión
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
          </>
          )}
        </CardContent>
      </Card>
      <ConsentModal open={showConsent} deviceId={getDeviceId()} userId={userId} onConsent={handleConsentDone} />
    </>
  );
}
