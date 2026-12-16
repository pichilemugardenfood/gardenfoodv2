// Genera las plantillas de los correos de Supabase Auth (registro, recuperar
// contraseña, etc.) en supabase/templates/. Se pegan en Supabase: Dashboard →
// Authentication → Emails, o se suben con la Management API.
//
// Reglas para que lleguen a la bandeja y no a spam:
// - HTML con tablas y estilos en línea: es lo único que Gmail, Outlook y
//   Apple Mail pintan igual.
// - Una sola imagen (el logo, servido desde agrofrutal.cl, el mismo dominio del
//   remitente) y siempre con texto alrededor: nada de correos que sean solo imagen.
// - Sin fuentes web, sin acortadores, sin mayúsculas gritadas ni signos de más.
// - El enlace se muestra también como texto por si el botón no se ve.
//
// Uso: node scripts/correos-auth.mjs

import { mkdirSync, writeFileSync } from "node:fs";

const SITIO = "https://www.agrofrutal.cl";
const LOGO = SITIO + "/icons/icon-192.png";
const VERDE = "#0a7d3e";
const TINTA = "#111111";
const GRIS = "#6b6b6d";
const BORDE = "#e5e5e5";
const FONDO = "#f5f5f5";
const FUENTE = "Archivo, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const SALUDO = "{{ if .Data.nombre }}Hola, {{ .Data.nombre }}:{{ else }}Hola:{{ end }}";

function boton(texto) {
  return `
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px;">
            <tr>
              <td align="center" bgcolor="${VERDE}" style="border-radius:999px;">
                <a href="{{ .ConfirmationURL }}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FUENTE};font-size:16px;font-weight:600;line-height:20px;color:#ffffff;text-decoration:none;border-radius:999px;">${texto}</a>
              </td>
            </tr>
          </table>
          <p style="margin:20px 0 0;font-size:13px;line-height:20px;color:${GRIS};">
            Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
            <a href="{{ .ConfirmationURL }}" style="color:${VERDE};word-break:break-all;">{{ .ConfirmationURL }}</a>
          </p>`;
}

function codigo() {
  return `
          <p style="margin:24px 0 8px;font-family:'Geist Mono',Consolas,'Courier New',monospace;font-size:32px;font-weight:600;letter-spacing:8px;color:${TINTA};">{{ .Token }}</p>`;
}

function correo({ resumen, titulo, cuerpo, accion, pie }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${titulo}</title>
</head>
<body style="margin:0;padding:0;background-color:${FONDO};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${FONDO};">${resumen}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${FONDO}" style="background-color:${FONDO};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
          <tr>
            <td style="padding:0 4px 20px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <a href="${SITIO}" target="_blank" style="text-decoration:none;"><img src="${LOGO}" width="40" height="40" alt="AgroFrutal" style="display:block;border:0;border-radius:10px;"></a>
                  </td>
                  <td style="vertical-align:middle;padding-left:10px;font-family:${FUENTE};font-size:18px;font-weight:700;color:${TINTA};">AgroFrutal</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#ffffff" style="background-color:#ffffff;border:1px solid ${BORDE};border-radius:16px;padding:36px 32px;font-family:${FUENTE};color:${TINTA};">
              <h1 style="margin:0 0 16px;font-size:24px;line-height:30px;font-weight:700;color:${TINTA};">${titulo}</h1>
              <p style="margin:0 0 12px;font-size:16px;line-height:24px;">${SALUDO}</p>
              ${cuerpo}
              ${accion}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 8px 0;font-family:${FUENTE};font-size:12px;line-height:18px;color:${GRIS};">
              ${pie}<br><br>
              AgroFrutal · Tu huerto a la medida de tu comuna · <a href="${SITIO}" style="color:${GRIS};">agrofrutal.cl</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

const p = (t) => `<p style="margin:0 0 12px;font-size:16px;line-height:24px;">${t}</p>`;
const VENCE = "El enlace sirve una sola vez y vence pronto. Si se vence, pide otro desde la app.";

export const PLANTILLAS = {
  confirmation: {
    asunto: "Confirma tu correo para empezar tu huerto",
    html: correo({
      resumen: "Un clic y tu huerto queda listo.",
      titulo: "Confirma tu correo",
      cuerpo: p("Gracias por sumarte a AgroFrutal. Solo falta confirmar que este correo es tuyo para activar tu cuenta y ver qué sembrar en tu comuna.") + p("<span style=\"font-size:13px;color:" + GRIS + ";\">" + VENCE + "</span>"),
      accion: boton("Confirmar mi correo"),
      pie: "Recibiste este correo porque alguien creó una cuenta en AgroFrutal con {{ .Email }}. Si no fuiste tú, ignóralo: sin confirmar, la cuenta no se activa.",
    }),
  },
  recovery: {
    asunto: "Restablece tu contraseña de AgroFrutal",
    html: correo({
      resumen: "Crea una contraseña nueva para volver a tu huerto.",
      titulo: "Restablece tu contraseña",
      cuerpo: p("Recibimos una solicitud para cambiar la contraseña de tu cuenta. Usa el botón para elegir una nueva.") + p("<span style=\"font-size:13px;color:" + GRIS + ";\">" + VENCE + "</span>"),
      accion: boton("Elegir contraseña nueva"),
      pie: "Si no pediste este cambio, ignora este correo: tu contraseña actual sigue funcionando.",
    }),
  },
  magic_link: {
    asunto: "Tu enlace para entrar a AgroFrutal",
    html: correo({
      resumen: "Entra a tu huerto con un clic.",
      titulo: "Entra a tu huerto",
      cuerpo: p("Usa este botón para iniciar sesión sin contraseña.") + p("<span style=\"font-size:13px;color:" + GRIS + ";\">" + VENCE + "</span>"),
      accion: boton("Entrar a AgroFrutal"),
      pie: "Si no pediste este enlace, ignora este correo.",
    }),
  },
  email_change: {
    asunto: "Confirma tu nuevo correo en AgroFrutal",
    html: correo({
      resumen: "Confirma el cambio de correo de tu cuenta.",
      titulo: "Confirma tu nuevo correo",
      cuerpo: p("Pediste cambiar el correo de tu cuenta de {{ .Email }} a {{ .NewEmail }}. Confírmalo con el botón.") + p("<span style=\"font-size:13px;color:" + GRIS + ";\">" + VENCE + "</span>"),
      accion: boton("Confirmar el cambio"),
      pie: "Si no pediste este cambio, ignora este correo y tu cuenta seguirá con el correo de siempre.",
    }),
  },
  invite: {
    asunto: "Te invitaron a AgroFrutal",
    html: correo({
      resumen: "Acepta la invitación y arma tu huerto.",
      titulo: "Te invitaron a AgroFrutal",
      cuerpo: p("Te invitaron a crear una cuenta en AgroFrutal, la app que te dice qué sembrar y cuándo según tu comuna.") + p("<span style=\"font-size:13px;color:" + GRIS + ";\">" + VENCE + "</span>"),
      accion: boton("Aceptar invitación"),
      pie: "Si no esperabas esta invitación, ignora este correo.",
    }),
  },
  reauthentication: {
    asunto: "Tu código de verificación de AgroFrutal",
    html: correo({
      resumen: "Tu código para confirmar que eres tú.",
      titulo: "Tu código de verificación",
      cuerpo: p("Usa este código para confirmar que eres tú:"),
      accion: codigo() + p("<span style=\"font-size:13px;color:" + GRIS + ";\">El código sirve una sola vez y vence pronto.</span>"),
      pie: "Si no pediste este código, ignora este correo y considera cambiar tu contraseña.",
    }),
  },
};

const dir = new URL("../supabase/templates/", import.meta.url);
mkdirSync(dir, { recursive: true });
const asuntos = {};
for (const [tipo, { asunto, html }] of Object.entries(PLANTILLAS)) {
  writeFileSync(new URL(tipo + ".html", dir), html);
  asuntos[tipo] = asunto;
}
writeFileSync(new URL("asuntos.json", dir), JSON.stringify(asuntos, null, 2) + "\n");
console.log("Plantillas escritas en supabase/templates/:", Object.keys(asuntos).join(", "));
