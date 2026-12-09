import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Archivo, Geist_Mono } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ConsentBanner } from "@/components/cmp/ConsentBanner";
import { ThemeProvider } from "@/components/theme-provider";
import { BaseAgro } from "@/components/BaseAgro";
import { baseParaNavegador } from "@/lib/agronomy/base-servidor";
import { FIRMA_GENERADA } from "@/lib/agronomy/base";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Archivo variable con eje de ancho: la misma familia da los títulos de la app
// (ancho normal) y la voz display condensada en mayúsculas de las páginas
// públicas (font-stretch 68%, ver @utility display en globals.css).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Las variables de entorno de Vercel llegan con comillas literales cuando se
// guardan así en el dashboard; `new URL('"https://..."')` lanza Invalid URL y
// tumba el build entero en "Collecting page data". Se normalizan comillas y
// espacios antes de construir la URL.
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gardenfoodv2.vercel.app";
const SITE_URL = rawSiteUrl.trim().replace(/^["']|["']$/g, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "AgroFrutal",
  title: {
    default: "AgroFrutal — tu huerto frutal, por comuna",
    template: "%s · AgroFrutal",
  },
  description:
    "Cuándo podar, regar y qué fertilizante necesita tu tierra: consejos agronómicos por comuna para Chile.",
  keywords: [
    "huerto",
    "frutales",
    "agronomía",
    " Chile",
    "comuna",
    "podar",
    "regar",
    "fertilizante",
  ],
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: "/",
    siteName: "AgroFrutal",
    title: "AgroFrutal — tu huerto frutal, por comuna",
    description:
      "Consejos agronómicos por comuna para tu huerto frutal en Chile.",
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "AgroFrutal" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AgroFrutal — tu huerto frutal, por comuna",
    description:
      "Consejos agronómicos por comuna para tu huerto frutal en Chile.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  appleWebApp: {
    capable: true,
    title: "AgroFrutal",
    statusBarStyle: "default",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "AgroFrutal",
  url: SITE_URL,
  description:
    "Consejos agronómicos por comuna para tu huerto frutal en Chile.",
  publisher: {
    "@type": "Organization",
    name: "GardenFood",
    logo: `${SITE_URL}/icon.png`,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // CSP: el nonce viene del middleware (proxy.ts). Leer headers() fuerza render
  // dinámico — trade-off documentado en el design del change add-lpdp-compliance.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // Viabilidad, comunas y fichas desde la base. Al navegador solo viaja lo que
  // difiere de las copias generadas que ya trae el bundle.
  const vigente = await baseParaNavegador(FIRMA_GENERADA);
  return (
    // suppressHydrationWarning: next-themes inyecta un script que fija la
    // clase `dark` en <html> ANTES de hidratar, así que el servidor y el
    // cliente nunca coinciden en ese atributo. Es el patrón documentado.
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistMono.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
          // El script anti-parpadeo de next-themes es inline y la CSP de
          // proxy.ts no tiene 'unsafe-inline' (solo nonce + strict-dynamic),
          // así que sin esto el navegador lo bloquea: el tema se aplicaba
          // recién después de hidratar y quien tuviera oscuro veía un fogonazo
          // de claro en cada carga.
          nonce={nonce}
        >
          <BaseAgro datos={vigente.base?.datos ?? null} firma={vigente.base?.firma ?? null} contenido={vigente.contenido} fertilizacion={vigente.fertilizacion}>
            {children}
          </BaseAgro>
        </ThemeProvider>
        <ConsentBanner />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
