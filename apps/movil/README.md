# AgroFrutal by GardenFood · app móvil

App para Android y iPhone, un solo código (Expo SDK 58, React Native). Es un
proyecto aparte de la web: tiene su propio `package.json` y su propio lockfile.

## Verla en tu teléfono

1. Instala **Expo Go** en el teléfono, desde la tienda.
2. En el computador, en la misma red wifi:

   ```bash
   cd apps/movil
   pnpm install
   pnpm start
   ```

3. Escanea el código QR (Android: desde Expo Go; iPhone: con la cámara).
4. Toca «Ver un huerto de ejemplo». Funciona sin cuenta.

**Con tu cuenta** la app necesita `GET /api/v1/semana`. Mientras ese cambio no
esté publicado en agrofrutal.cl, pon `EXPO_PUBLIC_API_URL=local` en
`apps/movil/.env.local` y corre también la web en otra terminal:

```bash
pnpm dev     # en la raíz del repositorio
```

El teléfono debe estar en la misma wifi. Al cambiar `.env.local`, reinicia Expo.
Cierra Expo antes de `pnpm install`: mientras corre, Windows no deja reemplazarlo.

## Cómo se conecta

| Qué | Por dónde |
|---|---|
| Crear cuenta, entrar, tareas, árboles, comuna | Directo a Supabase, con RLS y los triggers de planes |
| El mapa: borde del huerto y lugar de cada árbol | Directo a Supabase (`gf_huertos`, `gf_arboles`), con la misma posición de 0 a 1 que usa la web |
| La foto del mapa | Esri World Imagery, la misma de la web. Exige mostrar el crédito |
| Lecciones y avance de Yema | Directo a Supabase. El orden de los pasos y los dibujos se importan de la web (`@yema/*`) |
| Tu plan | Directo a Supabase (`gf_mi_acceso`, `gf_planes`) |
| Cambiar o cancelar el plan | `GET /api/v1/planes` y `POST /api/v1/payments/subscribe`, `/status` y `/cancel`: los mismos de la web |
| La semana (labores, clima, árboles) | `GET /api/v1/semana`, el mismo motor de la web |
| Qué se puede plantar y qué se da en la zona | `GET /api/v1/plantar` |
| La ficha completa de un árbol | `GET /api/v1/ficha`, con los mismos cálculos de la ficha web |
| Avisos (clima, lo pendiente, recomendaciones) | Los programa el mismo teléfono (`expo-notifications`) con la semana y `gf_tareas`. Cada unas 4 horas se ponen al día solos (`expo-background-task`). No hay servidor de avisos ni se registra el equipo |
| Dónde está la persona | Solo en el teléfono (`expo-location`, mientras usa la app). No se guarda ni se manda a nuestro servidor |

El contrato es `lib/movil/contrato.ts`; el detalle, en `docs/api/contratos-movil.md`.
Aquí van solo valores públicos: nunca la llave de servicio ni `DATABASE_URL`.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm test` | Pruebas de textos, fechas, cambios y colores |
| `pnpm typecheck` | Tipos, incluido el contrato con el servidor |
| `pnpm assets` | Rehace fotos, fondos e íconos desde `public/` |
| `pnpm exec tsx scripts/generar_ejemplo_movil.mts` (en la raíz) | Rehace el huerto de ejemplo y sus fichas |

## Pagos

`EXPO_PUBLIC_PAGOS=mercadopago` muestra precios y deja cambiar de plan. Va solo
en la APK que se reparte directo. **La versión de las tiendas se compila sin esa
variable**: Apple (3.1.1) y Google Play exigen cobrar las suscripciones con su
propio sistema, y rechazan o retiran la app que no lo hace. Sin la variable, la
app informa el plan y deja cancelarlo, pero no vende.

Quien paga vuelve a `/suscripcion/app` en la web, y de ahí a `agrofrutal://pago`.
La app no decide si el pago resultó: se lo pregunta al servidor.

## Instalarla sin Expo Go

Cada PR que toca la app arma una APK de prueba: GitHub › Actions › «APK de
prueba» › Artifacts. Desde el computador, `adb install -r AgroFrutal.apk` la
actualiza sin perder la sesión.

## Revisar siempre en un teléfono

El navegador esconde errores propios de Android: la barra de abajo, la hoja de
detalle, el botón Atrás y las animaciones de SVG solo se prueban en un equipo
real. Con el teléfono por USB y la depuración activa, `adb exec-out screencap -p`
saca la captura.

El diseño está explicado en [DISENO.md](DISENO.md).
