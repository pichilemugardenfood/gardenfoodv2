import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), payment=(self \"https://www.mercadopago.com\"), usb=(), magnetometer=(), gyroscope=(), accelerometer=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/webp"],
    unoptimized: false,
  },
  experimental: {
    // El CSS (Tailwind, unos 26 KB) viaja dentro del HTML: la primera pintura
    // no espera una segunda descarga. El HTML ya se genera por visita (CSP con
    // nonce), así que no se pierde caché de página.
    inlineCss: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      {
        // Clips y pósters de la portada: pesan decenas de MB y cambian poco.
        // Un día sin volver a preguntar y una semana sirviendo la copia
        // mientras se revalida; así la segunda visita no los vuelve a bajar.
        source: "/landing/paseo/:archivo*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        // Con versión en la dirección (`?v=`, ver MundoHuerto) el archivo no
        // cambia nunca bajo esa dirección: un año de caché sin revalidar.
        source: "/landing/paseo/:archivo*",
        has: [{ type: "query", key: "v" }],
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // CSP relajada solo para los wireframes estáticos de /propuestas
        source: "/propuestas/:path*",
        headers: [
          ...SECURITY_HEADERS,
          {
            key: "Content-Security-Policy",
            value:
              "script-src 'self' 'unsafe-inline' https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self' https://unpkg.com",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
