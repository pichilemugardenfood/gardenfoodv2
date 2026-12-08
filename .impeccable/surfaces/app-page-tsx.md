---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/(public)/explorar/page.tsx","app/(public)/especies/[slug]/page.tsx","app/(public)/pricing/page.tsx"]
---

Scope: sistema visual completo + superficies públicas (landing, explorar, ficha de especie, pricing, auth, navegación). Landing en modo Persuade; explorar/ficha en Read; auth/pricing en Persuade ligero.
Audiencia: dueños de huerto frutal doméstico en Chile, mayoría en teléfono, a pleno sol. Acción: elegir región y comuna y ver qué hacer esta semana; luego "Crear mi huerto gratis".
Proof: 346 comunas, 20 zonas, 30 especies, fotos de estudio reales, calendario vivo. Sin testimonios inventados.
Constraints: CSP con nonce (sin scripts inline), next/font, shadcn/Base UI, modo oscuro existente, banner CMP.

## Direction contract
THESIS: Cada especie es un sobre de semillas: foto de estudio al frente, su calendario de 12 meses al reverso, calculado para tu comuna. Rechaza el "split hero + tres tarjetas de beneficios" sobre papel crema.
OWN-WORLD: Tinta #111 sobre blanco, escenario de foto gris #f5f5f5, un solo verde de marca para acción y mes activo; píldoras negras/verdes (Uber/Nike), sin sombras en tarjetas, hairlines 1px; display grotesca condensada en mayúsculas (Nike) + cuerpo sans neutro 17px con tracking negativo en titulares (Apple). La tira de 12 meses es la banda estructural repetida con la misma medida; meses pasados en gris, mes activo en verde. Raises: hiladas de medida fija (torre de arcilla); ticket de origen zona/comuna por especie (bazar); valor + tendencia en clima (six-pack); activo toma el acento, gastado retrocede (noir); catálogo numerado 01–30 (atelier).
STORY: El visitante entiende que GardenFood le dice qué hacer con sus frutales esta semana en su comuna, lo comprueba en vivo sin cuenta, y crea su huerto gratis.
FIRST VIEWPORT: Izquierda: titular gigante en mayúsculas "QUÉ HACER ESTA SEMANA EN TU HUERTO" y debajo el buscador segmentado Región · Comuna (píldora estilo Airbnb, botón verde) como acción principal. Derecha (abajo en móvil): el sobre del duraznero, foto sobre gris, número 01, ticket de zona y la tira de 12 meses con el mes actual en verde. CTA secundaria "Crear mi huerto gratis" píldora negra.
FORM: El Sobre de Semillas, candidato 7 de 7 de la lista propia. seed:158db74d59e0407a
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
