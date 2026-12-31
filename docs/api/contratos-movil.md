# Contratos API — App móvil (React Native / Expo)

La app nativa consume los mismos endpoints y schemas que la web. Fuente única de verdad: `lib/telemetry/schemas.ts` + `types/` (exportados como contratos compartidos). Ningún campo inventado: si no está acá, no existe.

## Identidad del dispositivo (nativa)

- Generar un **identificador de instalación estable** al primer arranque (recomendado `expo-install-id` / `expo-application.getIosIdForVendor` + fallback UUID persistido en SecureStore) y enviarlo como `deviceId` en cada evento y en el registro CMP.
- **Nativa sin id** (permisos restrictivos): omitir `deviceId` por completo; el servidor resuelve por escalera (cookie `gf_did` no aplica en nativo → genera uno nuevo por batch, sin persistencia). Preferible enviar siempre el install-id.
- Sesión nativa: login con `@supabase/supabase-js` en el cliente (storage: AsyncStorage). Cada llamada lleva `Authorization: Bearer <access_token>`; `lib/supabase/server.ts` lo valida contra Supabase y las consultas corren con RLS, igual que con las cookies de la web.

## 1. POST /api/v1/telemetry — Ingesta de eventos

Auth: opcional (con sesión asocia `user_id`; sin sesión, evento anónimo con `user_id null`).

```json
{
  "events": [
    {
      "sessionId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "deviceId": "install-uuid-o-null",
      "category": "PRODUCT_USAGE",
      "name": "VIEW_FICHA",
      "especieId": "duraznero",
      "dwellTimeMs": 42000,
      "scrollDepthPercent": 80,
      "payload": { "path": "/especies/duraznero" },
      "deviceMetadata": {
        "os": "iOS",
        "browser": "RN-Safari",
        "screenResolution": "390x844",
        "connectionType": "5g"
      },
      "clientTimestamp": "2026-09-09T14:30:00.000Z",
      "geo": { "comuna": "Pichilemu", "region": "O'Higgins", "zonaAgroclimatica": "5" }
    }
  ]
}
```

- `events`: 1–100 eventos por batch. Flush con `fetch keepalive` o al entrar en background.
- `deviceId`: **opcional**. Si la app no tiene id durable, omitirlo (no inventar ids desechables).
- `clientTimestamp`: ISO 8601 con offset (`new Date().toISOString()`).
- `geo`: la comuna/región/zona del perfil del usuario; `gpsLat/gpsLng` **solo con consentimiento `preciseGeo`**.

Respuesta: `200 {"ok":true,"ingested":N}` · `400` payload inválido (ver `issues`) · `500` error de DB (reintentar silenciosamente o descartar).

El servidor descarta los eventos de quien se opuso al interés legítimo (en el dispositivo o en su cuenta) o tiene un bloqueo de datos: responde `200` con `ingested` menor a lo enviado, incluso `0`. Si no puede comprobarlo responde `503` y no guarda nada; no hace falta reintentar.

## 2. POST /api/v1/cmp/consent — Elección de privacidad

Auth: opcional. Mismo schema que web (`lib/consent/schemas.ts`).

```json
{
  "deviceId": "install-uuid",
  "consentPersonalizedAds": false,
  "consentPreciseGeo": false,
  "consentThirdPartySharing": false,
  "consentDeviceLinking": false,
  "legitimateInterestOpposed": false,
  "consentString": null
}
```

- La pantalla CMP nativa usa **estos mismos 5 toggles** y la respuesta guarda `expiresAt` (390 días).
- "Rechazar todo" nativo = todos los flags `false` + `legitimateInterestOpposed: true`.

Respuesta: `200 {"consent": {"userId": ..., "consentString": ..., "expiresAt": "..."}}`.

## 3. POST /api/v1/payments/subscribe — Suscripción

Auth: **obligatoria** (Bearer del cliente supabase nativo).

```json
{ "tier": "basico", "interval": "monthly", "aceptoTerminos": true }
```

`aceptoTerminos` es obligatorio (Ley 19.496, art. 3 bis): sin `true` responde `400`.

Respuesta: `{"status":"pending","subscriptionId":"...","url":"https://www.mercadopago.cl/...","tier":"basico","interval":"monthly","amount":2990}`. `url` es el checkout alojado.

**Hoy la app no llama este endpoint.** En Chile, Apple y Google no permiten que una app lleve a pagar un plan digital por fuera de sus sistemas de compra. Para vender planes dentro de la app hay que integrar las compras de cada tienda.

## 4. POST /api/v1/payments/subscribe/status — Confirmación idempotente

Auth: obligatoria. Sin body: sincroniza el plan del usuario con Mercado Pago (poll tras volver del checkout).

## 5. GET /api/v1/semana — Mi semana

Auth: **obligatoria**. Sin parámetros. Devuelve lo que dibuja la app: labores (agendadas y sugeridas), clima de la comuna y árboles por huerto. El contrato es `SemanaMovil` en `lib/movil/contrato.ts`; la app importa ese tipo, así que un cambio incompatible rompe su `typecheck`.

- `401` sin sesión válida · `503` si no se pudieron leer las tareas (la app sigue con su última copia).
- `clima: null` si la persona no tiene comuna o el servicio del clima no respondió. Hay que mostrar `clima.credito` (licencia CC BY 4.0).
- Los teléfonos conservan versiones viejas de la app: se agregan campos, no se quitan.

## 6. GET /api/v1/plantar — Qué se puede plantar

Auth: **obligatoria**. `?huerto=<uuid>` opcional: evalúa las especies en la comuna de ese huerto; sin él, en la del perfil. Contrato: `PlantarMovil` en `lib/movil/contrato.ts`.

En los planes con cupo, la especie elegida **queda fija** aunque después se borre el árbol. La app debe avisarlo antes de plantar una especie nueva (`tuya: false` con `cupo.limite` distinto de null).

También trae el clima medido de la comuna (`clima`, null si no lo tenemos): con esto la app arma «¿Qué más se da aquí?», su versión de «Aptas para mi zona».

## 6a. GET /api/v1/ficha — La ficha de una especie

Auth: **obligatoria**. `?especie=<clave>` y `?huerto=<uuid>` opcional: se evalúa en la comuna de ese huerto; sin él, en la del perfil. Contrato: `FichaMovil`. Es la misma ficha de la web, con los mismos motores (`calcularRiego`, `guiaRegional`, `construirLineaVida`), ya calculada para los 4 tamaños de árbol y el suelo del perfil.

- `cerrada` distinto de null: su plan no la abre. Llega solo la portada; `cuidados` es null y no sale del servidor. La de un árbol que ya tiene siempre está abierta, como en el mapa de la web.
- `cuidados.riego`, `nutricion` o `etapas` en null: falta el dato para esa zona. Se dice; no se muestra el de otra.
- `400` huerto inválido · `401` sin sesión · `404` especie desconocida.

## 6b. Cambiar de plan

| Paso | Llamada |
|---|---|
| Precios y suscripción actual | `GET /api/v1/planes` → `PlanesMovil`. Los montos ya traen el descuento de esa persona. `alMes` es para comparar, como en la página de planes; lo que se cobra es `monto` |
| Preparar el cobro | `POST /api/v1/payments/subscribe` con `{ tier, interval, aceptoTerminos: true, desde: "app" }` → `{ url, amount }`. Si `amount` no es lo que mostró la pantalla, no se abre `url` |
| Volver | Mercado Pago lleva a `/suscripcion/app` y esa página abre `agrofrutal://pago` |
| ¿Resultó? | `POST /api/v1/payments/subscribe/status` → `{ grantsAccess, plan }`. Preguntar varias veces: el aviso puede tardar |
| Cancelar | `POST /api/v1/payments/subscribe/cancel` → `{ hasta }` |

**Una persona paga una sola suscripción.** Al activarse la nueva, el servidor cancela la anterior en Mercado Pago. Un pago dejado a medias no toca el plan que ya tiene. Lo ya pagado del plan anterior no se devuelve ni se suma: hay que decirlo antes de pagar.

## 7. Registro desde la app

`supabase.auth.signUp` con `data: { nombre, comuna }` (la base crea el perfil) y `emailRedirectTo: https://www.agrofrutal.cl/auth/confirm/app`. Esa página solo dice que vuelva a la app: la sesión se inicia ahí, con el correo y la clave.

## 8. Escrituras directas a Supabase

La app escribe con la sesión de la persona en `gf_tareas` (tomar, terminar, mover o borrar una labor), en `gf_arboles` (plantar y deshacer) y en `perfiles` (`comuna` y `tipo_suelo`, con `suelo_origen: "manual"` y `suelo_at`). RLS limita cada fila a su dueño y los triggers hacen cumplir los planes:

| Código | Significa |
|---|---|
| `GF001` | cupo de huertos |
| `GF002` | cupo de especies |
| `GF005` | especie de cuidado mayor al que cubre el plan |
| `GF006` | fecha posterior a la que permite el plan (migración 0078) |
| `GF007` | la especie no se da en esa comuna (migración 0078) |

## Reglas transversales

1. **No se agrega ningún campo fuera del schema compartido** — actualizar `lib/telemetry/schemas.ts`/`types/` primero, luego la app.
2. Errores de red en telemetría: fire-and-forget (nunca UI).
3. El consentimiento nativo respeta la misma arquitectura LPDP: telemetría de producto bajo interés legítimo con oposición; consents granulares opt-in.
