# Product

<!-- impeccable:product-schema 1 -->

## Platform

web (mobile-first; PWA instalable)

## Users

Personas en Chile con un huerto frutal doméstico (patio, parcela, casa de campo), de Arica a Punta Arenas. No son agrónomos: quieren saber qué hacer esta semana con sus árboles. Mayoría entra desde el teléfono, muchas veces en el mismo patio o huerto, a pleno sol.

## Product Purpose

Decirle a cada persona cuándo podar, regar y fertilizar, comuna por comuna, según su zona agroclimática, suelo, lluvia y heladas. Éxito: que el usuario cree su huerto y vuelva cada semana a ver sus tareas.

## Positioning

Calendario vivo y localizado: 346 comunas oficiales (SUBDERE DPA), 20 zonas agroclimáticas, 30 especies frutales con ficha técnica, motor de riego calculado desde la base maestra agronómica y pronóstico real de 7 días (Open-Meteo). No es consejo genérico: "poda en la semana 31 para tu ciruelo en La Serena".

## Operating Context

- Funnel freemium en 3 capas: anónimo (landing, /explorar con solo el duraznero desbloqueado, pricing), registrado gratis (1 árbol de especie fácil, 1 huerto, agenda de 14 días, con anuncios en Explorar; una campaña de lanzamiento puede subirlo a 3 árboles), pago vía Mercado Pago (Básico, Intermedio, Full). Precio visible: desde $2.990/mes. Planes y campaña viven en la base (`gf_planes`, `gf_campanas`).
- Exploración libre sin cuenta para RM, Ñuble y O'Higgins.
- Superficies: landing, explorar, ficha de especie (tabs), pricing, auth, y app (huerto, calendario, cosechas, calculadoras, perfil, admin).
- Banner de consentimiento CMP (LPDP) en primera visita.

## Capabilities and Constraints

- Next.js 16 App Router, Tailwind v4, shadcn/ui sobre Base UI, Lucide, next-themes (claro/oscuro).
- CSP estricta con nonce: sin scripts inline; fuentes vía next/font.
- Producción: fork pichilemugardenfood/gardenfoodv2, deploy automático desde main (agrofrutal.cl). El repo upstream está pausado.

## Brand Commitments

- Nombre GardenFood, sufijo "Chile"; logo/marca en `public/logo-mark.png` y `components/layout/BrandMark.tsx`.
- Voz: español de Chile, directo, segunda persona, sin jerga agronómica cuando se puede evitar.
- Dirección visual elegida por el usuario (2026-12-07): estilo propio que combina Nike y Apple como referencias principales, complementado con Uber y Airbnb. El verde de marca es el único acento (CTAs y estados); la base es tinta + blanco/gris claro; el color lo aportan las fotos de frutas.

## Evidence on Hand

- 30 fotos de frutas en estudio: `public/frutas/*.webp` (atribución en `public/frutas/ATTRIBUTION.md`).
- Cifras reales: 346 comunas, 16 regiones, 20 zonas, 30 especies.
- Sin testimonios, clientes ni métricas de uso publicables: no inventarlos.

## Product Principles

1. Lo accionable primero: qué hacer esta semana, en tu comuna.
2. Probar antes de registrarse: el calendario y el duraznero se ven sin cuenta.
3. Precisión local sobre consejo genérico.
4. Lenguaje humano; la jerga se traduce o se esconde.

## Accessibility & Inclusion

Uso a pleno sol en exterior desde el teléfono: contraste alto (WCAG AA mínimo), objetivos táctiles ≥ 44 px, nada que dependa solo del hover.
