import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import type { Database } from "@/types/database.types";
import { tokenDeLaApp } from "./token-app";

/**
 * Cliente con la sesión de quien llama, y RLS siempre activo.
 *
 * - Web: la sesión viene en las cookies.
 * - App móvil: viene en `Authorization: Bearer`. Si está, manda sobre las
 *   cookies. Las consultas viajan con ese token, y `auth.getUser()` lo valida
 *   contra Supabase igual que a una cookie.
 */
export async function createClient() {
  const token = tokenDeLaApp((await headers()).get("authorization"));
  if (token) return clienteDeLaApp(token);

  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component: safe to ignore when middleware
            // is refreshing sessions.
          }
        },
      },
    },
  );
}

function clienteDeLaApp(token: string) {
  const cliente = createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    },
  );
  // Este cliente no guarda sesión, así que `getUser()` sin argumentos diría que
  // no hay nadie. Todas las rutas lo llaman así: se le pasa el token aquí.
  const getUser = cliente.auth.getUser.bind(cliente.auth);
  cliente.auth.getUser = (jwt?: string) => getUser(jwt ?? token);
  return cliente;
}
