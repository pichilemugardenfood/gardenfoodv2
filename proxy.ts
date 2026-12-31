import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const RUTAS_PUBLICAS = [
  "/",
  "/explorar",
  "/especies",
  "/pricing",
  "/registro",
  "/login",
  "/api",
  "/auth",
  "/legal",
  "/recuperar",
  "/restablecer",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/manifest.webmanifest",
  "/offline.html",
  "/sw.js",
  "/og.png",
  "/icons",
  "/propuestas",
  // Marcador de consejos. Contenido que la aplicacion ya muestra al usuario.
  "/consejos",
  // Adonde vuelve quien pagó desde la app: en el navegador no tiene sesión.
  "/suscripcion/app",
];

/* Secciones que piden sesión. Toda página nueva debe quedar aquí o en
   RUTAS_PUBLICAS: `tests/rutas-proxy.test.ts` recorre `app/` y falla si alguna
   no está en ninguna de las dos listas. */
const RUTAS_PRIVADAS = [
  "/huerto",
  "/calendario",
  "/cosechas",
  "/especie",
  "/fenologia",
  "/aprende",
  "/perfil",
  "/recomendadas",
  "/suscripcion",
  "/calculadoras",
  "/admin",
  "/esquema",
];

const coincide = (rutas: string[], pathname: string) =>
  rutas.some((ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`));

export function esRutaPublica(pathname: string): boolean {
  return coincide(RUTAS_PUBLICAS, pathname);
}

/* Solo las secciones que existen mandan al registro. Una dirección que no
   existe sigue de largo y Next responde 404: antes cualquier URL inventada
   (o `/.well-known/...`) terminaba en /registro con código 200, y buscadores
   y agentes la leían como una página real. */
export function esRutaProtegida(pathname: string): boolean {
  return !esRutaPublica(pathname) && coincide(RUTAS_PRIVADAS, pathname);
}

function buildCsp(nonce: string): string {
  const dev = process.env.NODE_ENV !== "production";
  const scriptSrc = dev
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `'self' 'nonce-${nonce}' 'strict-dynamic'`;
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https://server.arcgisonline.com https://services.arcgisonline.com https://tiles.maps.eox.at https://*.tile.openstreetmap.org",
    "font-src 'self' data:",
    `connect-src 'self' ${dev ? "ws:" : ""} https://*.supabase.co wss://*.supabase.co https://server.arcgisonline.com https://services.arcgisonline.com https://tiles.maps.eox.at`,
    "frame-ancestors 'none'",
    "form-action 'self' https://www.mercadopago.com https://*.mercadopago.com",
    "base-uri 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
    // Los clips de la portada se bajan a memoria y se reproducen desde ahí.
    "media-src 'self' blob:",
  ];
  if (dev) {
    csp[5] =
      "connect-src 'self' ws: wss: https://*.supabase.co wss://*.supabase.co https://server.arcgisonline.com https://services.arcgisonline.com https://tiles.maps.eox.at";
  }
  return csp.join("; ");
}

export async function proxy(request: NextRequest) {
  // CSP con nonce por request (patrón Next): el layout lee el nonce del request
  // para los scripts inline propios; Next lo aplica automáticamente al resto.
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const cspValue = buildCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspValue);

  let supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } });
  supabaseResponse.headers.set("Content-Security-Policy", cspValue);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } });
          supabaseResponse.headers.set("Content-Security-Policy", cspValue);
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const esRutaAuth = pathname === "/login" || pathname === "/registro";

  if (!user && esRutaProtegida(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/registro";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && esRutaAuth) {
    const url = request.nextUrl.clone();
    url.pathname = "/huerto";
    return NextResponse.redirect(url);
  }

  // Solo admin: el panel y el diagrama de la base (/esquema es una herramienta
  // interna; antes lo veía cualquier cuenta con sesión).
  const soloAdmin = ["/admin", "/esquema"].some((r) => pathname === r || pathname.startsWith(`${r}/`));
  if (user && soloAdmin) {
    const { data: profile } = await supabase
      .from("perfiles")
      .select("plan")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.plan !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // /propuestas excluido del proxy: wireframes estáticos sin sesión ni CSP-nonce
    "/((?!_next/static|_next/image|favicon.ico|propuestas(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4)$).*)",
  ],
};
