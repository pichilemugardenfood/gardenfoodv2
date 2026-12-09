import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { nextSeguro } from "@/lib/auth/next";

// El perfil no se crea aquí: lo crea la base al registrarse la cuenta (trigger
// crear_perfil_al_registrarse, migración 0063). Este canje (PKCE) solo funciona
// en el navegador donde la persona se registró; si el perfil dependiera de él,
// abrir el enlace en otro dispositivo dejaba la cuenta sin perfil.

async function continuar(request: NextRequest, destino: string): Promise<NextResponse | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return NextResponse.redirect(new URL(destino, request.url));
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const destino = nextSeguro(url.searchParams.get("next"));

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const siguiente = await continuar(request, destino);
        if (siguiente) return siguiente;
      }
    } catch {
      // cae al fallback de sesión previa / error
    }
  }

  // Idempotencia: link re-usado o confirmado en otra pestaña — con sesión activa seguimos al destino.
  const conSesion = await continuar(request, destino);
  if (conSesion) return conSesion;

  const errorUrl = new URL("/auth/confirm/error", request.url);
  if (destino !== "/huerto") {
    errorUrl.searchParams.set("next", destino);
  }
  return NextResponse.redirect(errorUrl);
}
