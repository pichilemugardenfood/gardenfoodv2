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
