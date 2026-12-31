import { useQueryClient } from "@tanstack/react-query";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { HAY_CUENTAS, supabase } from "./supabase";

type Sesion =
  | { estado: "cargando" | "fuera" | "ejemplo"; userId: null; correo: null }
  | { estado: "cuenta"; userId: string; correo: string | null };

interface Contexto {
  sesion: Sesion;
  verEjemplo: () => void;
  salir: () => Promise<void>;
}

const Ctx = createContext<Contexto | null>(null);
const sin = (estado: "cargando" | "fuera" | "ejemplo"): Sesion => ({ estado, userId: null, correo: null });

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const cliente = useQueryClient();
  const [sesion, setSesion] = useState<Sesion>(sin(HAY_CUENTAS ? "cargando" : "fuera"));

  useEffect(() => {
    if (!HAY_CUENTAS) return;
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSesion((antes) => {
        if (s) return { estado: "cuenta", userId: s.user.id, correo: s.user.email ?? null };
        return antes.estado === "ejemplo" ? antes : sin("fuera");
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const salir = async () => {
    if (sesion.estado === "cuenta") await supabase.auth.signOut({ scope: "local" });
    // Nada de una cuenta queda en el teléfono para la siguiente.
    cliente.clear();
    setSesion(sin("fuera"));
  };

  return <Ctx value={{ sesion, verEjemplo: () => setSesion(sin("ejemplo")), salir }}>{children}</Ctx>;
}

export function useSesion(): Contexto {
  const c = use(Ctx);
  if (!c) throw new Error("Falta ProveedorSesion");
  return c;
}

export async function entrar(correo: string, clave: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
  if (!error) return null;
  if (error.code === "invalid_credentials") return "El correo o la contraseña no coinciden.";
  if (error.code === "email_not_confirmed") return "Falta confirmar tu correo. Busca nuestro mensaje y toca el enlace.";
  if (error.status === 429) return "Probaste muchas veces. Espera un minuto y vuelve a intentar.";
  if (!error.status) return "No hay conexión. Revisa tu internet y vuelve a intentar.";
  return "No pudimos entrar. Vuelve a intentar.";
}

/** El enlace del correo solo confirma la cuenta y dice «vuelve a la app». */
const VUELTA = "https://www.agrofrutal.cl/auth/confirm/app";

export type Registro = { estado: "revisa-correo" | "ya-existe" | "adentro" } | { estado: "error"; mensaje: string };

export async function crearCuenta(d: { nombre: string; comuna: string; correo: string; clave: string }): Promise<Registro> {
  const { data, error } = await supabase.auth.signUp({
    email: d.correo.trim(),
    password: d.clave,
    // La base crea el perfil con estos datos al crear la cuenta.
    options: { data: { nombre: d.nombre.trim(), comuna: d.comuna }, emailRedirectTo: VUELTA },
  });
  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") return { estado: "ya-existe" };
    if (error.code === "weak_password") return { estado: "error", mensaje: "La contraseña necesita al menos 8 letras o números." };
    if (error.code === "email_address_invalid") return { estado: "error", mensaje: "Ese correo no funciona. Revisa cómo lo escribiste." };
    if (error.status === 429) return { estado: "error", mensaje: "Hay muchas personas registrándose. Espera unos minutos y vuelve a intentar." };
    if (!error.status) return { estado: "error", mensaje: "No hay conexión. Revisa tu internet y vuelve a intentar." };
    return { estado: "error", mensaje: "No pudimos crear tu cuenta. Vuelve a intentar." };
  }
  if (data.session) return { estado: "adentro" };
  // Supabase no dice que el correo ya tenía cuenta: responde sin identidades y no manda nada.
  return { estado: data.user && !data.user.identities?.length ? "ya-existe" : "revisa-correo" };
}

export async function reenviarCorreo(correo: string): Promise<string | null> {
  const { error } = await supabase.auth.resend({ type: "signup", email: correo.trim(), options: { emailRedirectTo: VUELTA } });
  if (!error) return null;
  return error.status === 429 ? "Ya te mandamos varios. Espera unos minutos y mira en spam." : "No pudimos mandarlo. Vuelve a intentar en un rato.";
}

/** ¿Ya abrió el enlace? Si sí, entra de una vez. */
export async function yaConfirmo(correo: string, clave: string): Promise<boolean> {
  const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
  return !error;
}
