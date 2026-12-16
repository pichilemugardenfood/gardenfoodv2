"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, LogIn, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";
import { nextSeguro } from "@/lib/auth/next";
import { ESPERA_REENVIO_S, mensajeReenvio } from "@/lib/auth/errores";

const ERRORES: Record<string, string> = {
  "Invalid login credentials": "Correo o contraseña incorrectos.",
  "Email not confirmed": "Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.",
  "Invalid email": "El formato del correo no es válido.",
  "Password should be at least 8 characters": "La contraseña debe tener al menos 8 caracteres.",
};

function mensajeError(raw: string): string {
  return ERRORES[raw] ?? "No pudimos iniciar sesión. Intenta de nuevo.";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Cuenta creada pero sin confirmar: sin esto la persona solo lee «confirma
  // tu correo» y no tiene cómo pedir otro enlace.
  const [sinConfirmar, setSinConfirmar] = useState(false);
  const [reenvio, setReenvio] = useState<"idle" | "enviando" | "enviado" | "error">("idle");
  const [errorReenvio, setErrorReenvio] = useState<string | null>(null);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  async function reenviarConfirmacion() {
    setReenvio("enviando");
    const supabase = createClient();
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(nextSeguro(searchParams.get("next")))}`,
      },
    });
    setReenvio(resendError ? "error" : "enviado");
    setErrorReenvio(resendError ? mensajeReenvio(resendError) : null);
    setEspera(ESPERA_REENVIO_S);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSinConfirmar(false);
    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setSinConfirmar(signInError.code === "email_not_confirmed" || signInError.message === "Email not confirmed");
        setError(mensajeError(signInError.message));
        return;
      }
      router.push(nextSeguro(searchParams.get("next")));
      router.refresh();
    } catch {
      setError("No pudimos iniciar sesión. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  const hasError = !!error;

  return (
    <Card className="gap-6 overflow-visible rounded-none bg-transparent py-0 shadow-none ring-0 [--card-spacing:0px]">
      <CardHeader className="gap-2">
        <div className="flex flex-col gap-1">
            <CardTitle className="display text-[2.6rem] sm:text-5xl">Iniciar sesión</CardTitle>
            <CardDescription className="text-[13px] leading-relaxed">
              Entra a tu huerto para ver tus tareas y alertas de hoy.
            </CardDescription>
          </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {hasError ? (
          <Alert variant="destructive" className="rounded-xl">
            <AlertTitle>Revisa tus datos</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <FieldGroup>
            <Field data-invalid={hasError || undefined}>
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
                  aria-invalid={hasError}
                />
              </InputGroup>
              <FieldDescription>Usaremos el mismo correo de tu registro.</FieldDescription>
            </Field>

            <Field data-invalid={hasError || undefined}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                <Link href="/recuperar" className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
                  ¿Olvidaste tu clave?
                </Link>
              </div>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Lock aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  aria-invalid={hasError}
                />
              </InputGroup>
              <FieldError>{hasError ? error : null}</FieldError>
            </Field>
          </FieldGroup>

          {sinConfirmar ? (
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full rounded-full"
                disabled={reenvio === "enviando" || espera > 0}
                onClick={reenviarConfirmacion}
              >
                <Mail data-icon="inline-start" />
                {reenvio === "enviando"
                  ? "Reenviando…"
                  : espera > 0
                    ? `${reenvio === "enviado" ? "Correo reenviado · " : ""}Puedes reenviar en ${espera} s`
                    : "Reenviar correo de confirmación"}
              </Button>
              {reenvio === "error" && errorReenvio ? (
                <p className="text-center text-[13px] text-destructive" role="alert">
                  {errorReenvio}
                </p>
              ) : null}
            </div>
          ) : null}

          <Button type="submit" className="h-11 w-full rounded-full text-[15px]" disabled={submitting}>
            {submitting ? (
              "Ingresando…"
            ) : (
              <>
                <LogIn data-icon="inline-start" />
                Iniciar sesión
              </>
            )}
          </Button>

          <FieldDescription className="text-center">
            ¿No tienes cuenta?{" "}
            <Link href="/registro" className="font-medium text-primary underline-offset-4 hover:underline">
              Crea tu huerto gratis
            </Link>
          </FieldDescription>
        </form>

      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card className="rounded-[1.25rem]">
          <CardHeader>
            <CardTitle>Iniciar sesión</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5" aria-busy="true" aria-label="Cargando formulario">
            {[0, 1].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full rounded-[var(--radius-xl)]" />
              </div>
            ))}
            <Skeleton className="h-12 w-full rounded-full" />
          </CardContent>
        </Card>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
