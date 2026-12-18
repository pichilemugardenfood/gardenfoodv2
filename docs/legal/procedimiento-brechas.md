# Procedimiento de Notificación de Brechas de Seguridad

Proyecto: GardenFood v2 · Obligación: Ley 21.719 (notificación a la Agencia de Protección de Datos Personales y, cuando corresponda, a los titulares) · Ley 21.663 para operadores OIV (probablemente no aplica; revisar clasificación si crece)

## 1. Detección

- Monitoreo manual hoy (proyecto temprano): logs de Vercel (runtime errors), logs de Supabase (postgres/auth), advisors del MCP Supabase (revisar tras cada DDL).
- Alertas por correo (`lib/alertas.ts`): fallas de pagos, errores repetidos del servidor, intentos repetidos de entrar a la administración y fallas al descargar datos o eliminar la cuenta.

## 2. Evaluación (dentro de las primeras 24h)

Preguntas mínimas:
1. ¿Qué datos se vieron comprometidos? ¿Personales identificables (perfiles, consents) o agregados/eventos anónimos?
2. ¿Cuántos titulares aproximadamente?
3. ¿Riesgo para los titulares (fraude, suplantación, discriminación)?
4. ¿Origen: app propia, proveedor (Supabase/Vercel/MP), credenciales filtradas, dependencia vulnerable?

## 3. Notificación a la Agencia

- **Qué**: descripción de la brecha, categorías y volumen aprox. de datos/titulares, medidas de contención, contacto del responsable.
- **Cuándo**: por los medios más expeditos posibles y **sin dilaciones indebidas**, que es lo que exige la ley. La ley no fija un número de horas: 72 h es nuestra meta interna máxima, no un plazo legal que autorice a esperar.
- **Dónde**: canal que habilite la APDP (a su constitución); en su defecto, documento formal enviado al contacto regulatorio disponible + registro interno en `docs/legal/incidencias/`.

## 4. Comunicación a los titulares

- Obligatoria si la brecha puede producir riesgo elevado para ellos (p. ej. email+contraseña filtrados).
- Canal: email a los afectados + aviso en la app. Contenido mínimo: qué pasó, qué datos, qué hacemos, qué les recomendamos (cambiar contraseña, revisar accesos), contacto.
- Los datos de contacto viven en `perfiles` (email) — usable solo para la notificación de la brecha, nunca para marketing.

## 5. Hardening pendiente (alarmas)

- [x] Alerta en errores del servidor y en fallas del webhook de Mercado Pago (0077).
- [x] Alerta en intentos repetidos de entrar a la administración (0077).
- [ ] Respaldo automático: el plan Free de Supabase no incluye copias. Pasar a Pro (copia diaria, 7 días) y probar una restauración en un proyecto aparte. Mientras tanto hay una copia manual del 2026-12-18 fuera del repo, restaurada en una base temporal con las 71 tablas completas.
- [ ] Revisión semestral del inventario de accesos (service role, claves MP, secretos Vercel).

## 6. Registro interno

Toda incidencia, confirmada o descartada, se documenta en `docs/legal/incidencias/YYYY-MM-DD-titulo.md` con: hallazgo, evaluación, acciones, notificaciones y lecciones.
