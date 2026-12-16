# GardenFood V2

Plataforma SaaS de agronomía doméstica para Chile: 346 comunas (fuente oficial SUBDERE DPA), 16 regiones y 20 zonas agroclimáticas, con catálogo de 30 especies frutales y 30 fichas técnicas. Ayuda a usuarios a saber **qué cultivar en su zona y cuándo podar, regar y qué fertilizante necesita su tierra**.

## Funnel freemium (3 capas)

| Capa | Acceso | Monetización |
|---|---|---|
| **Anónimo** | Landing, `/explorar` (30 especies visibles; solo `duraznero` desbloqueada como muestra, resto con candado + ficha bloqueada con SEO server-side), ficha del duraznero completa, pricing. `/calculadoras` y core → redirect a `/registro?next=` | Teaser → registro |
| **Registrado gratuito** | Core con límites que define `gf_planes`: 1 árbol de una especie fácil (3 mientras haya una campaña vigente), 1 huerto, agenda de 14 días, 3 logros, semana 1 de Yema, anuncios solo en Explorar, sin analítica | Audiencia ad-tech → suscripción |
| **Pagos (MP)** | Básico: 15 árboles fáciles, temporada completa, todos los logros · Intermedio: árboles ilimitados, 30 especies, 3 huertos, analítica, sin anuncios · Full: + Yema completo | Planes en `gf_planes`; qué puede hacer cada persona lo responde `gf_mi_acceso()` (plan + campaña) y lo hacen cumplir los triggers de la base |

El detalle de qué ve cada rol y dónde se aplica cada regla está en [Roles y vistas](#roles-y-vistas).

## Roles y vistas

Cada cuenta tiene un rol en `perfiles.plan`: `gratuito`, `basico`, `intermedio`, `full` o `admin` (claves de `gf_planes`). Sin sesión, la persona es **anónima**. Solo el servidor puede cambiar el plan: el trigger `guarda_columnas_plan_perfiles` rechaza cualquier cambio que venga del navegador. Una campaña (`gf_campanas`, se prende y apaga en Panel admin › Campaña) puede subir temporalmente el cupo del plan gratuito y abrir la lista fundador.

**Leyenda:** ✓ acceso completo · ◐ con límites · ✗ sin acceso (el mensaje entre paréntesis es lo que aparece en su lugar) · → redirige.

| Vista | Ruta | Anónimo | Gratis | Básico | Intermedio | Full | Admin |
|---|---|---|---|---|---|---|---|
| Inicio y widget de zona | `/` | ◐ 3 regiones | ✓ | ✓ | ✓ | ✓ | ✓ |
| Biblioteca de especies | `/explorar` | ✓ con anuncios | ✓ con anuncios | ✓ con anuncios | ✓ | ✓ | ✓ con anuncios |
| Ficha de especie | `/especies/[slug]` | ◐ solo duraznero | ✓ | ✓ | ✓ | ✓ | ✓ |
| Planes | `/pricing` | ✓ | ✓ «Estás aquí» en Gratis | ✓ «Estás aquí» | ✓ «Estás aquí» | ✓ «Estás aquí» | ✓ |
| Calculadoras | `/calculadoras` | → `/registro` | ✓ | ✓ | ✓ | ✓ | ✓ |
| Mi huerto › Mapa | `/huerto` | → `/registro` | ◐ 1 huerto, 1 árbol fácil (3 en campaña) | ◐ 1 huerto, 15 árboles fáciles | ◐ 3 huertos | ✓ | ✓ |
| Mi huerto › Bitácora de cosechas | `/cosechas` | → `/registro` | ◐ registro sin analítica | ◐ registro sin analítica | ✓ con analítica | ✓ con analítica | ✓ |
| Mi huerto › Logros | `/cosechas/logros` | → `/registro` | ◐ los 3 primeros | ✓ | ✓ | ✓ | ✓ |
| Agenda: calendario, tareas, clima | `/calendario/*` | → `/registro` | ◐ 14 días | ✓ | ✓ | ✓ | ✓ |
| Aprende: aptas para mi zona, fenología | `/recomendadas`, `/fenologia` | → `/registro` | ✓ | ✓ | ✓ | ✓ | ✓ |
| Perfil | `/perfil` | → `/registro` | ✓ | ✓ | ✓ | ✓ | ✓ |
| Panel de administración | `/admin/*` | → `/registro` | → `/` | → `/` | → `/` | → `/` | ✓ |
| Diagrama de la base | `/esquema` | → `/registro` | → `/` | → `/` | → `/` | → `/` | ✓ |

**Dónde se aplica cada regla:**

| Regla | Dónde | Cómo |
|---|---|---|
| Rutas que piden sesión y rutas solo para admin | `proxy.ts` | `RUTAS_PUBLICAS`; `/admin` y `/esquema` exigen `plan = 'admin'` |
| Límites de huertos, cultivos y árboles | `lib/huerto/actions.ts`, `lib/huerto/huertos.ts` | Server actions con `puedeAgregar*` y `FREE_LIMITS` (`lib/payments/plans.ts`); la interfaz solo muestra el contador |
| Sin anuncios en los planes pagados | `lib/ads/sponsorships.ts` | `getActiveSponsorships` devuelve vacío si el plan es pagado; cada página le pasa el usuario |
| Logros | `app/(dashboard)/cosechas/logros/page.tsx` y la bitácora | Planes pagados y admin; en Gratis tampoco aparece el contador |
| Analítica de producción | `app/(dashboard)/cosechas/page.tsx` | `cosecha`, `full` y `admin` |
| APIs de administración | `app/api/v1/admin/*` | `isAdmin` (`lib/auth/admin.ts`) en cada handler |
| Cambio de plan | Trigger `guarda_columnas_plan_perfiles` | Solo el webhook y las rutas de pago (con la llave de servicio) escriben `plan` |

**Prometido en `/pricing` pero todavía sin construir** (los pagos están apagados, `NEXT_PUBLIC_PAGOS_HABILITADOS`, así que nadie puede contratarlos aún):
- **Cosecha:** comparativas de temporadas y exportación de registros. Hoy la analítica muestra los kg de los últimos 6 meses y la distribución por especie.
- **Full:** usuarios del equipo (hasta 5), soporte prioritario y reportes para socios. En la práctica, Full hoy equivale a Cosecha.

Antes de encender los pagos hay que construir esas funciones o quitarlas de `PLANS` en `lib/payments/plans.ts`.

**Primera vez en la app:** al entrar a Mi huerto se abre una guía de bienvenida que recorre las tres secciones y termina invitando a dibujar el terreno con el asistente. Sigue apareciendo en cada sesión nueva hasta que la persona marca «No volver a mostrar» (`perfiles.bienvenida_oculta_at`). Desde Perfil se puede volver a abrir (`/huerto?bienvenida=1`).

## Modelo de negocio híbrido

1. **Suscripciones recurrentes** — **Mercado Pago** único proveedor (hosted `init_point` via `POST /preapproval` plan-less, `frequency:1|12 months`, trial 14d). Flow/PayPal descartados. Ver `lib/payments/mercadopago.ts:55` y `app/api/v1/payments/subscribe`.
2. **Motor de datos Ad-Tech & Data Brokerage B2B** — inspirado en Fastic: ingesta de micro-eventos, dwell time, geolocalización híbrida y plataforma de consentimiento CMP estilo IAB TCF (vigencia 390 días). Perfilado automático de audiencias comerciales para venta a marcas.
3. **Consumo Multi-Cliente** — Supabase desacoplado y Route Handlers `/api/v1/...` preparados para Web y futura app React Native / Expo.

> Nota de paridad legacy: vista `resultados.html` (recomendadas por zona si/riesgo/no) restaurada en `/recomendadas`; fichas con 9 tabs (incluye Fenología/Consejos/Info + imagen `/frutas/*.webp` local sin Wikimedia 429); `gf_economia` eliminado intencionalmente (0 registros históricos, planificador financiero no portado); `fichas.ts` monolítico pendiente de split por especie.

## Stack

- **Core**: Next.js 16 (App Router, Server Components, Route Handlers, Turbopack)
- **Lenguaje**: TypeScript estricto (`strict: true`), cero `any`
- **UI/UX**: Tailwind CSS v4, shadcn/ui (Base UI), Lucide Icons — mobile-first
- **Base de datos & Auth**: Supabase PostgreSQL con RLS, Supabase Auth
- **Validación**: Zod v4 (esquemas estrictos)
- **Gestor de paquetes**: pnpm
- **Tests**: Vitest

## Estructura

```
├── app/
│   ├── (auth)/            # login, registro (flujo con modal CMP)
│   ├── (dashboard)/       # huerto, calendario, cosechas, calculadoras, perfil, admin/
│   ├── (public)/          # landing, explorar, especies/[slug], planes
│   └── api/v1/            # telemetry, cmp/consent, admin/*
├── components/
│   ├── cmp/               # ConsentModal, ConsentPreferences
│   ├── ads/               # NativeAdSlot, SponsoredBanner
│   ├── analytics/         # TelemetryProvider
│   └── ui/                # shadcn/ui
├── lib/
│   ├── telemetry/         # tracker, device, geo, audiences, refresh
│   ├── consent/           # token local, schemas
│   ├── supabase/          # client, server, admin
│   └── ads/               # sponsorships
├── hooks/                 # useDwellTime, useScrollDepth, useTrackedView, useAdTracking
├── supabase/migrations/   # esquema + RLS + pg_cron
├── types/                 # contratos compartidos (Web + App Móvil)
└── tests/                 # unit tests (Vitest)
```

## Empezar

```bash
pnpm install
pnpm dev
```

Configura las variables en `.env` (ver `.env.example`):

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=            # opcional: secreto para el cron de audiencias
IPGEO_URL=              # opcional: servicio de geolocalización por IP
MP_ACCESS_TOKEN=        # TEST-... en sandbox, APP_USR-... en prod (Mercado Pago)
MP_WEBHOOK_SECRET=      # OBLIGATORIO en producción: sin él el webhook rechaza con 500 (x-signature HMAC)
MP_COLLECTOR_EMAIL=     # opcional: guard collector==payer en TEST
NEXT_PUBLIC_SITE_URL=   # https://gardenfoodv2.vercel.app
```

Usa un email de prueba `test_user_...@testuser.com` distinto al collector de tu cuenta MP. Flow/PayPal no se usan.

### Auth — confirmación de email y recuperación

El registro y el reset de contraseña usan un callback PKCE server-side en `/auth/confirm` (intercambia `code` por sesión con cookies httpOnly, crea el `perfil` desde metadata si falta y redirige al `next` validado anti open-redirect). `signUp` y `resetPasswordForEmail` envían `emailRedirectTo` con el origin actual, así que el mismo código sirve en localhost y producción.

**Paso bloqueante post-deploy — Supabase Dashboard → Authentication → URL Configuration:**

1. **Site URL** = dominio de producción (p. ej. `https://gardenfoodv2.vercel.app`). Si queda en `http://localhost:3000`, los emails mandan al usuario a localhost (bug original del funnel).
2. **Redirect URLs** (allowlist): `https://<prod>/auth/confirm/**` y `http://localhost:3000/auth/confirm/**`. Sin el origin en la allowlist, Supabase **ignora** el `redirect_to` del email y cae al Site URL.
3. Si activas "Confirm email" (recomendado), el registro muestra "Revisa tu correo" y el perfil se crea al confirmar el enlace.

**Correos de auth (Resend):** Supabase envía por SMTP de Resend (`smtp.resend.com:465`, usuario `resend`, clave de Resend con permiso solo de envío y limitada al dominio `agrofrutal.cl`), remitente `AgroFrutal <hugo@agrofrutal.cl>`. Sin SMTP propio, Supabase manda a lo más 2 correos por hora y solo a miembros del equipo: los registros fallan con 429 o el correo nunca llega. El límite de envío quedó en 30/h (Authentication → Rate Limits). Los registros DNS de Resend (`resend._domainkey`, `send`, `rsend` sin proxy) están en Cloudflare y no tocan los de Zoho.

Las plantillas (confirmación, recuperación, enlace mágico, cambio de correo, invitación, código) se generan con `node scripts/correos-auth.mjs` en `supabase/templates/` (asuntos en `asuntos.json`) y se suben a Authentication → Emails.

### Mercado Pago — flujo hosteado (sin Bricks/CSP)

- `POST /api/v1/payments/subscribe {tier,interval}` crea draft `gf_subscriptions` + `POST /preapproval` con `auto_recurring` inline y devuelve `init_point` para `window.location.href`.
- El usuario paga allí (tarjeta TEST `5031755736641680` `123` `11/30`); MP llama `POST /api/v1/payments/webhook` con `x-signature` (`ts`/`v1` sobre `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`) y el server hace `GET /preapproval/{id}` → `perfiles.plan`.
- Si el webhook demora, `/suscripcion/confirmar` hace `POST /api/v1/payments/subscribe/status` (poll idempotente). **No uses Bricks** (`sdk.mercadopago.com`/`secure-fields`) — da `fontSize string / No length` + CSP `nonce strict-dynamic` y 404 `Card token service`.
- Imágenes de frutas ahora en `public/frutas/*.webp` (ver `ATTRIBUTION.md`), `next.config.ts` `images.formats webp`.

### Base de datos

Supabase (PostgreSQL) es la **única fuente** de los datos agronómicos y de usuario. Las migraciones viven en `supabase/migrations/`. Los cambios en producción se ensayan antes con `rollback` y después se aplican con `supabase db query --remote -f <archivo>`.

La base tiene tres zonas, más el esquema `archivo`, que guarda lo importado que la app no usa. Ese esquema no se expone por la API.

Para ver el esquema completo e interactivo, abre `/esquema` en la app. Se regenera con `pnpm datos:esquema`.

| Zona | Tablas | Quién escribe |
| --- | --- | --- |
| **Catálogo** (`dim_*`, `cat_*`) | Regiones, comunas, zonas, macrozonas, especies, meses, suelos, edades, fertilizantes… Cada una tiene una llave y nada más se repite. | Migraciones |
| **Hechos agronómicos** (`fact_*`, `especies_*`) | Datos de cada especie, cruzados con una dimensión: por zona, macrozona, mes, etapa o posición (`n`). | Migraciones |
| **Usuarios** (`perfiles`, `gf_*`) | Huertos, árboles, tareas, suscripciones, consentimiento y telemetría. | La app (con RLS) |

#### 1. Geografía y clima

La ubicación de un usuario es **solo su comuna**. La región, la zona agroclimática y la zona de riego se derivan de `dim_comunas`, y la macrozona de su región (`dim_regiones`). Nada de eso se guarda en los perfiles ni en los huertos.

```mermaid
erDiagram
    dim_regiones ||--o{ dim_comunas : "region"
    dim_regiones ||--o{ dim_zonas_agro : "region"
    dim_macrozonas ||--o{ dim_regiones : "macrozona_id"
    dim_zonas_agro ||--o{ dim_comunas : "zona_agro_id"
    dim_zonas_riego ||--o{ dim_comunas : "zona_riego_id"
    dim_zonas_agro ||--|| fact_clima_zona : "zona_agro_id"

    dim_comunas {
        text comuna_id PK
        text comuna UK "nombre oficial; lo referencian perfiles y huertos"
        text region FK
        int zona_agro_id FK
        text zona_riego_id FK
        float lat
        float lng
    }
    dim_regiones {
        text region PK "nombre oficial"
        text nombre_corto "el que se muestra"
        int orden "de norte a sur"
        text macrozona_id FK "todas sus comunas comparten macrozona"
    }
    dim_macrozonas {
        text macrozona_id PK "NOR VAL RM CSU TRA SUR"
        text macrozona
        int orden
        numeric factor_n "factores de fertilización"
    }
    dim_zonas_agro {
        int zona_agro_id PK "1 a 20"
        text zona_agro
        text region FK "región principal de la zona"
        text tipo_clima
    }
    dim_zonas_riego {
        text zona_riego_id PK
        numeric factor_clima
        int desfase_meses
    }
    fact_clima_zona {
        int zona_agro_id PK, FK
        int t_min_absoluta_c
        int horas_frio_min
        int heladas_dias_max
    }
```

#### 2. Especies: ficha, fenología y viabilidad

`dim_especies` es el centro. Las tablas `especies_*` tienen una fila por especie (relación 1:1). Las demás tablas `fact_*` cruzan la especie con otra dimensión. Las secciones de la ficha son listas ordenadas por `n`.

```mermaid
erDiagram
    dim_especies ||--|| especies_bc : "especie_id"
    dim_especies ||--o| especies_ficha_bd20 : "especie_id"
    dim_especies ||--o{ fact_viabilidad_zona : "especie_id"
    dim_zonas_agro ||--o{ fact_viabilidad_zona : "zona_agro_id"
    dim_especies ||--o{ fact_fenologia : "especie_id"
    dim_macrozonas ||--o{ fact_fenologia : "macrozona_id"
    dim_especies ||--o{ fact_tareas_mes : "especie_id"
    dim_meses ||--o{ fact_tareas_mes : "mes_n"
    dim_especies ||--o{ fact_ficha_riego : "especie_id"
    dim_especies ||--o{ fact_ficha_fertilizacion : "especie_id"
    dim_especies ||--o{ fact_sanidad : "especie_id"
    dim_especies ||--o{ fact_poda : "especie_id"
    dim_especies ||--o{ fact_consejos : "especie_id"

    dim_especies {
        text especie_id PK "duraznero, palto..."
        text alias_riego UK "dbKey de la app; lo referencian las tablas gf_*"
        text especie
        text nombre_cientifico
        text grupo
    }
    especies_bc {
        text especie_id PK, FK
        text dificultad
        text horas_frio
        text grupo_plantacion
        text ficha_cosecha_cuando "descripción y cosecha de la ficha"
    }
    especies_ficha_bd20 {
        text especie_id PK, FK
        text clima_ideal
        text variedades
        text polinizacion
    }
    fact_viabilidad_zona {
        text especie_id FK "una fila por especie y zona: 600"
        int zona_agro_id FK
        text viabilidad
        text razon
    }
    fact_fenologia {
        text especie_id FK "una fila por especie y macrozona: 180"
        text macrozona_id FK
        text brotacion
        text floracion
        text cosecha_inicio
    }
    fact_tareas_mes {
        text especie_id FK "calendario: 30 especies x 12 meses"
        int mes_n FK
        text etapa
        text riego
        text alerta_tarea
    }
    fact_ficha_riego {
        text especie_id PK, FK
        int n PK
        text etapa
        text frecuencia
    }
    fact_ficha_fertilizacion {
        text especie_id PK, FK
        int n PK
        text producto
        text dosis
    }
    fact_sanidad {
        text especie_id PK, FK
        int n PK
        text problema
        bool en_ficha "true = se muestra"
    }
    fact_poda {
        text especie_id PK, FK
        int n PK
        text tipo_poda
        bool en_ficha
    }
    fact_consejos {
        text especie_id PK, FK
        int n PK
        text consejo
        bool en_ficha
    }
```

#### 3. Guía de fertilización

Programas de abono por especie, macrozona y método (al suelo o por goteo), en tres momentos del año. La dosis es para un árbol adulto y se ajusta por edad (`dim_edad_nutricion`) y por la cosecha del usuario respecto de la típica (`dim_especies.rendimiento_ref_kg_pl`). Las cucharadas se calculan con el peso de cada fertilizante (`cat_fert_casero`).

```mermaid
erDiagram
    dim_especies ||--o{ fact_fert_programa : "especie_id"
    dim_macrozonas ||--o{ fact_fert_programa : "macrozona_id"
    dim_especies ||--o{ fact_fenologia : "especie_id"
    dim_macrozonas ||--o{ fact_fenologia : "macrozona_id"

    fact_fert_programa {
        text especie_id FK
        text macrozona_id FK
        text sistema "SUELO o GOTEO"
        int periodo_n "1 a 3"
        text meses
        int cada_dias
        text n_producto "y gramos por nutriente: Ca Mg K P N"
    }
    fact_fenologia {
        text especie_id FK
        text macrozona_id FK
        text meses_despierta
        int veces_ano_suelo
        text nota_fertilizacion
    }
    cat_fert_casero {
        text producto PK
        int g_por_cucharada
    }
    dim_edad_nutricion {
        text edad_nutricion_id PK "PLA FOR ADU"
        numeric factor_nutricion
    }
    dim_especies {
        text especie_id PK
        numeric rendimiento_ref_kg_pl "cosecha típica"
    }
```

#### 4. Calculadora de riego

Los litros y la frecuencia salen de cruzar la especie (por mes o por etapa) con factores de catálogo: suelo, zona de riego, edad del árbol y humedad.

```mermaid
erDiagram
    dim_especies ||--o{ fact_riego_mes : "especie_id"
    dim_meses ||--o{ fact_riego_mes : "mes_n"
    dim_especies ||--o{ fact_riego_etapa : "especie_id"
    dim_etapas ||--o{ fact_riego_etapa : "codigo_etapa"

    fact_riego_mes {
        text especie_id FK
        int mes_n FK
        int dias_min
        int litros_max
        bool reposo
    }
    fact_riego_etapa {
        text especie_id FK
        text codigo_etapa FK
        int litros_max
    }
    dim_suelos {
        text suelo_id PK
        numeric factor_suelo
    }
    dim_edad {
        int edad_n PK
        numeric factor_litros
    }
    dim_humedad {
        int humedad_n PK
        numeric factor_riego
    }
    dim_zonas_riego {
        text zona_riego_id PK
        numeric factor_clima
    }
```

#### 5. Usuarios

Todo cuelga de `auth.users`, y al borrar el usuario se borra en cascada. Las especies se referencian por `dim_especies.alias_riego` y las comunas por `dim_comunas.comuna`, siempre con llave foránea.

**El perfil lo crea la base, no la app.** El trigger `crear_perfil_al_registrarse` (migración 0063) crea la fila de `perfiles` en el mismo momento en que se crea la cuenta en `auth.users`, con el nombre y la comuna del formulario de registro. Ninguna pantalla debe insertar perfiles por su cuenta: antes se creaban al confirmar el correo, y quien abría el enlace en otro dispositivo quedaba sin perfil. La única excepción es `actualizarUbicacion`, que crea el perfil si la cuenta no tiene uno (por ejemplo, si se registró sin una comuna válida).

```mermaid
erDiagram
    auth_users ||--|| perfiles : "id"
    auth_users ||--o{ gf_huertos : "user_id"
    gf_huertos ||--o{ gf_arboles : "huerto_id"
    gf_arboles ||--o{ gf_aplicaciones : "arbol_id"
    gf_huertos ||--o{ gf_aplicaciones : "territorio_huerto_id"
    auth_users ||--o{ gf_tareas : "user_id"
    auth_users ||--o{ gf_registro : "user_id"
    auth_users ||--o{ gf_cultivos : "user_id"
    auth_users ||--o{ gf_subscriptions : "user_id"
    auth_users ||--o{ gf_user_consents : "user_id"
    auth_users ||--o{ gf_analytics_events : "user_id"
    perfiles ||--o| gf_user_audiences : "user_id"
    dim_comunas ||--o{ perfiles : "comuna"
    dim_comunas ||--o{ gf_huertos : "comuna"
    dim_especies ||--o{ gf_arboles : "especie = alias_riego"
    dim_edad ||--o{ gf_arboles : "edad_n"

    perfiles {
        uuid id PK, FK
        text comuna FK "única fuente de la ubicación"
        text plan "copia de la suscripción vigente"
        text tipo_suelo
        numeric superficie_m2 "suma de sus huertos"
    }
    gf_huertos {
        uuid id PK
        uuid user_id FK
        text comuna FK
        jsonb terreno_geojson
        numeric superficie_m2
    }
    gf_arboles {
        uuid id PK
        uuid huerto_id FK
        text especie FK
        int edad_n FK
        text metodo_riego
    }
    gf_aplicaciones {
        uuid id PK
        uuid arbol_id FK "o bien territorio_huerto_id"
        uuid territorio_huerto_id FK
        text producto
        numeric gramos
    }
    gf_tareas {
        uuid id PK
        date fecha
        text especie FK
        text estado
    }
    gf_subscriptions {
        uuid id PK
        uuid user_id FK
        text plan
        text status
    }
    gf_analytics_events {
        uuid id PK
        text comuna "foto del momento del evento"
        jsonb payload
    }
```

Fuera de los diagramas quedan tres tablas sueltas, sin relaciones: `gf_sponsorships` (avisos), `gf_subscription_plans` y `gf_cron_config`.

#### Cómo llegan los datos a la app

```mermaid
flowchart LR
    BD[(Supabase)] -- "lectura con caché de 1 h<br/>etiqueta base-agro" --> SRV[Servidor Next]
    SRV -- "solo lo que difiere<br/>de la copia" --> NAV[Navegador]
    BD -- "pnpm datos:generar" --> GEN["*.generado.ts<br/>copia de respaldo"]
    GEN -. "si la base no responde" .-> SRV
    BD -- "pnpm datos:comprobar<br/>y auditoría (CI diario)" --> CI{¿Coinciden?}
```

- **Lectura:** `lib/agronomy/base-lectura.ts` (viabilidad, comunas y regiones), `contenido-lectura.ts` (fichas, fenología y consejos), `fertilizacion-lectura.ts` (guía de fertilización) y `especies-lectura.ts` (catálogo). Las usan tanto el servidor como el generador, así que la app y la copia de respaldo no pueden divergir.
- **Copias de respaldo:** `base.generado.ts`, `contenido.generado.ts`, `especies.generado.ts` y `fertilizacion.generado.ts`. No se editan a mano. Solo se cargan en las páginas que las usan: el proveedor del layout raíz guarda lo que llega del servidor en `vigente.ts`, que no las importa.
- **CI:** el job `datos` falla si una copia no coincide con la base, o si la auditoría encuentra una especie viable en una zona donde el clima la descarta.

#### Reglas para no volver a desnormalizar

1. **Un dato vive en un solo lugar.** Antes de agregar una columna o una tabla, busca si el dato ya existe: revisa estos diagramas y `types/database.types.ts`. Si existe, se referencia con una llave foránea; no se copia.
2. **No se guarda lo que se puede derivar.** Ejemplos: la región o la zona de un usuario (salen de su comuna), el nombre de un mes junto a `mes_n`, el nombre de una macrozona junto a `macrozona_id`. Si hace falta mostrarlo, se hace un join.
3. **Los datos agronómicos no van en el código.** Nada de arrays de especies, zonas o fichas en TypeScript: se leen de la base con las funciones de `lib/agronomy`. Si cambia el contenido, se cambia la base y se corre `pnpm datos:generar`.
4. **Toda tabla nueva lleva:**
   - llave primaria;
   - llaves foráneas a las dimensiones: `ON DELETE RESTRICT` hacia el catálogo y `ON DELETE CASCADE` desde `auth.users`;
   - RLS activado.
5. **Toda corrección de datos pasa por una migración.** Primero se ensaya con `rollback`, después se aplica. Luego se corren `pnpm datos:generar` y `pnpm datos:tipos`, y se hace commit de lo que cambie. Los CSV de `tests/fixtures/` son fotos fijas para los tests, no la fuente.

Excepciones deliberadas, que no deben multiplicarse:

| Columna | Por qué está repetida |
| --- | --- |
| `perfiles.superficie_m2` | Es la suma de los huertos del usuario y se recalcula al guardar un huerto (`lib/huerto/huertos.ts`). |
| `perfiles.plan`, `subscription_status` | Copian la suscripción vigente para decidir el acceso sin un join. Las escribe solo el webhook de pagos. |
| `gf_analytics_events.comuna`, `region` | Son una foto del momento del evento: si el usuario se muda, el evento antiguo no debe cambiar. |

#### Pendientes conocidos

Lo que la app lee está normalizado y el CI lo comprueba. Quedan estos pendientes:

- **Viabilidad en dos niveles:** `fact_fenologia.viable` (macrozona) y `fact_viabilidad_zona` (zona). La auditoría vigila que sean coherentes.
- **Zona → macrozona en el código:** `MACROZONA_MAP`, que usa la fenología de la ficha cuando solo se conoce la zona. La zona 12 abarca comunas de dos macrozonas, así que no se puede derivar de la zona sola.
- **Llaves `clave` de texto concatenado** (por ejemplo `especie_id|mes_n`) en algunas tablas `fact_*`, en vez de una llave compuesta. Hoy son coherentes en todas las filas.

## Scripts

| Comando           | Descripción                              |
| ----------------- | ---------------------------------------- |
| `pnpm dev`        | Servidor de desarrollo (Turbopack)       |
| `pnpm build`      | Build de producción                      |
| `pnpm lint`       | ESLint                                   |
| `pnpm typecheck`  | TypeScript estricto (`tsc --noEmit`)     |
| `pnpm test`       | Tests unitarios (Vitest)                 |
| `pnpm datos:generar`   | Regenera las copias de respaldo desde la base |
| `pnpm datos:comprobar` | Falla si una copia difiere de la base (CI)    |
| `pnpm datos:auditar`   | Busca incoherencias entre viabilidad y clima  |
| `pnpm datos:tipos`     | Regenera `types/database.types.ts` desde la base |
| `pnpm datos:esquema`   | Regenera el diagrama interactivo de `/esquema` |

## Privacidad y consentimiento

La telemetría solo se captura con consentimiento válido (390 días, renovable desde "Ajustes de privacidad"). El consentimiento es granular: publicidad personalizada, geolocalización precisa, compartición con terceros y vinculación de dispositivos, más oposición al interés legítimo. La ingesta es no bloqueante (`sendBeacon` / `fetch keepalive`) y las lecturas quedan restringidas a administradores vía RLS.