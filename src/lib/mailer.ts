import nodemailer from "nodemailer";
import type { EventDetails } from "./types";

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getGmailConfig() {
  const user = process.env.GMAIL_USER?.trim() || "";
  const appPassword = (process.env.GMAIL_APP_PASSWORD || "")
    .replace(/\s+/g, "")
    .trim();
  const senderName =
    process.env.GMAIL_SENDER_NAME?.trim() || "Amigo Invisible";

  return {
    user,
    appPassword,
    senderName,
    configured: Boolean(user && appPassword),
  };
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
}

export function createGmailTransporter() {
  const { user, appPassword, configured } = getGmailConfig();
  if (!configured) {
    throw new Error(
      "El correo secundario de Gmail aún no está configurado (GMAIL_USER y GMAIL_APP_PASSWORD)."
    );
  }

  return nodemailer.createTransport({
    service: "gmail",
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
    auth: {
      user,
      pass: appPassword,
    },
  });
}

function buildEventDetailsRows(event: EventDetails): string {
  const rows: string[] = [];

  if (event.budget.trim()) {
    rows.push(
      `<tr><td style="padding:6px 0;color:#6b7280;font-size:14px;">Presupuesto sugerido</td><td style="padding:6px 0;color:#111827;font-size:14px;font-weight:600;text-align:right;">${escapeHtml(
        event.budget.trim()
      )}</td></tr>`
    );
  }
  if (event.eventDate.trim()) {
    rows.push(
      `<tr><td style="padding:6px 0;color:#6b7280;font-size:14px;">Fecha del intercambio</td><td style="padding:6px 0;color:#111827;font-size:14px;font-weight:600;text-align:right;">${escapeHtml(
        event.eventDate.trim()
      )}</td></tr>`
    );
  }
  if (event.location.trim()) {
    rows.push(
      `<tr><td style="padding:6px 0;color:#6b7280;font-size:14px;">Lugar</td><td style="padding:6px 0;color:#111827;font-size:14px;font-weight:600;text-align:right;">${escapeHtml(
        event.location.trim()
      )}</td></tr>`
    );
  }

  if (rows.length === 0) return "";

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;padding:16px;background:#faf7f2;border-radius:12px;border:1px solid #ece3d5;">
      ${rows.join("")}
    </table>
  `;
}

export function buildSecretLinkEmail({
  giverName,
  revealUrl,
  event,
}: {
  giverName: string;
  revealUrl: string;
  event: EventDetails;
}) {
  const title = event.title.trim() || "Amigo Invisible";
  const subject = `🎁 ${title} — Tu sobre secreto ya está listo`;

  const messageBlock = event.customMessage.trim()
    ? `<p style="margin:16px 0 0;padding:14px 16px;background:#fef3c7;border-left:4px solid #d97706;border-radius:8px;color:#78350f;font-size:14px;line-height:1.5;">${escapeHtml(
        event.customMessage.trim()
      ).replace(/\n/g, "<br/>")}</p>`
    : "";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background-color:#f5f0e8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e6ddd0;box-shadow:0 8px 30px rgba(20,45,35,0.08);">
    <tr>
      <td style="background:linear-gradient(135deg,#133c2e 0%,#1d5a45 100%);padding:32px 28px;text-align:center;">
        <div style="font-size:40px;line-height:1;">🎁</div>
        <h1 style="margin:12px 0 4px;color:#fdfaf4;font-size:24px;font-weight:700;letter-spacing:-0.02em;">${escapeHtml(
          title
        )}</h1>
        <p style="margin:0;color:#b7d8c9;font-size:14px;">Sorteo oficial · Sobre confidencial</p>
      </td>
    </tr>
    <tr>
      <td style="padding:32px 28px;">
        <p style="margin:0 0 12px;color:#111827;font-size:17px;">¡Hola, <strong>${escapeHtml(
          giverName
        )}</strong>!</p>
        <p style="margin:0 0 24px;color:#4b5563;font-size:15px;line-height:1.6;">
          Ya se ha realizado el sorteo del Amigo Invisible. Para mantener el misterio al 100% (y que nadie pueda verlo por accidente), el nombre de la persona que te ha tocado está guardado dentro de tu sobre secreto personal.
        </p>

        <div style="text-align:center;margin:28px 0;">
          <a href="${escapeHtml(
            revealUrl
          )}" style="display:inline-block;background:#b91c1c;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:15px 30px;border-radius:999px;box-shadow:0 4px 14px rgba(185,28,28,0.3);">
            ✨ Abrir mi sobre secreto
          </a>
        </div>

        ${buildEventDetailsRows(event)}
        ${messageBlock}

        <p style="margin:24px 0 0;color:#9ca3af;font-size:12px;line-height:1.5;text-align:center;">
          No compartas este enlace con nadie. Si el botón no funciona, copia y pega esta dirección en tu navegador:<br/>
          <span style="color:#6b7280;word-break:break-all;">${escapeHtml(
            revealUrl
          )}</span>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `¡Hola, ${giverName}!`,
    "",
    `Ya se ha realizado el sorteo de ${title}.`,
    `Abre tu sobre secreto aquí para descubrir a quién te ha tocado regalar:`,
    revealUrl,
    "",
    event.budget.trim() ? `Presupuesto: ${event.budget.trim()}` : "",
    event.eventDate.trim() ? `Fecha: ${event.eventDate.trim()}` : "",
    event.location.trim() ? `Lugar: ${event.location.trim()}` : "",
    event.customMessage.trim() ? `Nota: ${event.customMessage.trim()}` : "",
    "",
    "¡Guarda bien el secreto!",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export function buildDirectEmail({
  giverName,
  receiverName,
  event,
}: {
  giverName: string;
  receiverName: string;
  event: EventDetails;
}) {
  const title = event.title.trim() || "Amigo Invisible";
  const subject = `🎁 ${title} — ¡Descubre a quién te ha tocado regalar!`;

  const messageBlock = event.customMessage.trim()
    ? `<p style="margin:16px 0 0;padding:14px 16px;background:#fef3c7;border-left:4px solid #d97706;border-radius:8px;color:#78350f;font-size:14px;line-height:1.5;">${escapeHtml(
        event.customMessage.trim()
      ).replace(/\n/g, "<br/>")}</p>`
    : "";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background-color:#f5f0e8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e6ddd0;box-shadow:0 8px 30px rgba(20,45,35,0.08);">
    <tr>
      <td style="background:linear-gradient(135deg,#133c2e 0%,#1d5a45 100%);padding:32px 28px;text-align:center;">
        <div style="font-size:40px;line-height:1;">🎁</div>
        <h1 style="margin:12px 0 4px;color:#fdfaf4;font-size:24px;font-weight:700;letter-spacing:-0.02em;">${escapeHtml(
          title
        )}</h1>
        <p style="margin:0;color:#b7d8c9;font-size:14px;">Resultado confidencial del sorteo</p>
      </td>
    </tr>
    <tr>
      <td style="padding:32px 28px;">
        <p style="margin:0 0 12px;color:#111827;font-size:17px;">¡Hola, <strong>${escapeHtml(
          giverName
        )}</strong>!</p>
        <p style="margin:0 0 20px;color:#4b5563;font-size:15px;line-height:1.6;">
          Ya se ha celebrado el sorteo del Amigo Invisible. Este año te ha tocado hacerle un regalo a:
        </p>

        <div style="margin:24px 0;padding:24px;background:linear-gradient(135deg,#fef2f2 0%,#fffbeb 100%);border:2px dashed #dc2626;border-radius:16px;text-align:center;">
          <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#991b1b;font-weight:700;margin-bottom:6px;">Tu amigo invisible es</div>
          <div style="font-size:28px;font-weight:800;color:#111827;letter-spacing:-0.02em;">${escapeHtml(
            receiverName
          )}</div>
        </div>

        ${buildEventDetailsRows(event)}
        ${messageBlock}

        <p style="margin:24px 0 0;color:#9ca3af;font-size:12px;text-align:center;">
          🤫 ¡Shhh! No le cuentes a nadie quién te ha tocado.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `¡Hola, ${giverName}!`,
    "",
    `Ya se ha realizado el sorteo de ${title}.`,
    `Este año te ha tocado regalar a: ${receiverName}`,
    "",
    event.budget.trim() ? `Presupuesto: ${event.budget.trim()}` : "",
    event.eventDate.trim() ? `Fecha: ${event.eventDate.trim()}` : "",
    event.location.trim() ? `Lugar: ${event.location.trim()}` : "",
    event.customMessage.trim() ? `Nota: ${event.customMessage.trim()}` : "",
    "",
    "¡Guarda bien el secreto!",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export function buildTestEmail(senderEmail: string) {
  const subject = "✅ Prueba de conexión — Amigo Invisible";
  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background-color:#f5f0e8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6ddd0;">
    <tr>
      <td style="background:#133c2e;padding:24px;text-align:center;color:#fdfaf4;">
        <h1 style="margin:0;font-size:20px;">✅ ¡Todo listo para el sorteo!</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;color:#374151;font-size:15px;line-height:1.6;">
        <p style="margin:0 0 12px;">Este correo confirma que tu cuenta secundaria de Gmail (<strong>${escapeHtml(
          senderEmail
        )}</strong>) está conectada correctamente y puede enviar invitaciones del Amigo Invisible.</p>
        <p style="margin:0;color:#6b7280;font-size:13px;">Recuerda cerrar sesión en la cuenta secundaria cuando lances el sorteo real si usas el modo de nombre directo, o usa el modo "Sobre secreto" para que ni siquiera aparezcan los nombres en la carpeta Enviados.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
  const text = `¡Conexión correcta! Tu cuenta secundaria de Gmail (${senderEmail}) está lista para enviar el sorteo del Amigo Invisible.`;
  return { subject, html, text };
}
