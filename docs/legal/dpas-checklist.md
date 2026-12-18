# Proveedores y acuerdos de datos (DPA)

Responsable: GardenFood Agro Servicios SpA, RUT 78.393.165-6. Revisado el 2026-12-18 leyendo el texto publicado por cada proveedor. No reemplaza la revisión de un abogado.

El art. 15 bis de la Ley 21.719 pide un contrato con cada encargado que fije objeto, duración, finalidad, tipo de datos, categorías de titulares y derechos y obligaciones. El encargado solo puede delegar con autorización **específica y por escrito**.

| Proveedor | Rol | ¿Hay DPA? | Qué falta |
|---|---|---|---|
| Supabase | Encargado | Sí, forma parte de sus términos | Cuenta a nombre de la SpA; guardar copia |
| Vercel | Encargado | Solo en planes Pro y Enterprise | **Contratar Pro**; guardar copia |
| Resend | Encargado | Sí, rige al aceptar sus términos | Cuenta a nombre de la SpA; guardar copia |
| Mercado Pago | Responsable propio | No corresponde | Nada |
| Esri, EOX, OpenStreetMap | Terceros (mapas) | No | Declarados en la política |

## 1. Supabase — base de datos y cuentas

Texto: https://supabase.com/legal/customer-resources/data-processing-addendum

- Rige desde que se aceptan los términos del servicio; no exige una firma aparte.
- Trata los datos solo según nuestras instrucciones.
- Avisa una falla de seguridad sin demora y, si es factible, dentro de 48 horas.
- Borra los datos, respaldos incluidos, dentro de 30 días desde que se elimina el proyecto o la cuenta, con excepciones.
- Subencargados con autorización general: https://supabase.com/legal/customer-resources/subprocessor-list
- Datos alojados en São Paulo (sa-east-1).

## 2. Vercel — hosting web

Texto: https://vercel.com/legal/dpa (vigente desde el 31 de marzo de 2026)

- **Cubre solo Pro y Enterprise.** Además, el plan Hobby es para uso personal o no comercial (§4 de https://vercel.com/legal/terms), y la app cobra suscripciones.
- El 8 de diciembre de 2026 el proyecto vinculado en el equipo de desarrollo figuraba en Hobby. Decisión del 18 de diciembre: pasar a Pro.
- Con Pro, el DPA queda incluido en el acuerdo. Avisa fallas de seguridad confirmadas sin demora, sin fijar horas, y borra los datos al terminar en un plazo razonable.
- Solo avisa de subencargados nuevos a quien se suscribe, y da 5 días corridos para objetar: suscribirse al contratar.

## 3. Resend — correos de la cuenta

Texto: https://resend.com/legal/dpa

- Rige al aceptar los términos. Empresa: Plus Five Five, Inc. (Estados Unidos).
- Recibe el correo y el contenido de los mensajes de confirmación, recuperación y cambio de correo.
- Avisa una falla de seguridad sin demora. Devuelve o borra los datos al terminar, a nuestra elección.

## 4. Mercado Pago — pagos

- Su declaración de privacidad para Chile se presenta como **responsable** del tratamiento, no como encargado: https://www.mercadopago.cl/privacidad/declaracion-privacidad/31199
- Le enviamos el correo de quien paga, el plan y el monto. Los datos de la tarjeta se escriben en su sitio.

## 5. Mapas

El navegador pide las imágenes directo a Esri, EOX y OpenStreetMap. Ven la dirección IP y la zona del mapa, no la cuenta.

## Sin datos personales

- **MET Norway** (pronóstico): lo consulta nuestro servidor, no el navegador de la persona.
- **Google Fonts**: `next/font` sirve las fuentes desde nuestro dominio.
- **Geolocalización por IP**: inactiva (`IPGEO_URL` vacío). Si se activa, primero va el DPA, el RAT y la política.

## Dudas para el abogado

1. Los tres DPA autorizan subencargados de forma **general**; la ley chilena pide autorización específica y por escrito.
2. Ninguno menciona a Chile ni la Ley 21.719. Se apoyan en las cláusulas contractuales tipo de la Unión Europea. ¿Bastan como garantía para el art. 27 mientras la Agencia no publique sus modelos?

## Al contratar o cambiar una cuenta

- [ ] Vercel: crear o pasar el equipo a Pro con razón social y RUT de la SpA.
- [ ] Vercel: suscribirse a los avisos de subencargados.
- [ ] Supabase y Resend: facturación a nombre de la SpA y un correo de contacto que se revise (ahí avisan las fallas).
- [ ] Guardar un PDF con fecha de cada DPA.
- [ ] Repetir esta revisión cada 6 meses o al sumar un proveedor.
