import nodemailer from "nodemailer";
import { interpolateEmailText, resolveEmailTemplate } from "./email-defaults";
import type { EmailTemplate, EventDetails } from "./types";

const COUNTRY_FLAG_REGEX = /[\u{1F1E6}-\u{1F1FF}]{2}/gu;

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function replaceFlagsWithImg(escapedHtml: string): string {
  return escapedHtml.replace(COUNTRY_FLAG_REGEX, (flag) => {
    const codePoints = Array.from(flag)
      .map((ch) => ch.codePointAt(0)!.toString(16))
      .join("-");
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${codePoints}.png" alt="${flag}" width="18" height="18" style="display:inline-block;width:1.1em;height:1.1em;vertical-align:-0.2em;border:0;" />`;
  });
}

function renderHtmlText(str: string): string {
  return replaceFlagsWithImg(escapeHtml(str));
}

function escapeMultilineHtml(str: string): string {
  return replaceFlagsWithImg(escapeHtml(str)).replace(/\n/g, "<br/>");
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
      `<tr><td style="padding:7px 0;color:#6b7280;font-size:14px;">🎁 Presupuesto sugerido</td><td style="padding:7px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">${renderHtmlText(
        event.budget.trim()
      )}</td></tr>`
    );
  }
  if (event.eventDate.trim()) {
    rows.push(
      `<tr><td style="padding:7px 0;color:#6b7280;font-size:14px;">📅 Fecha del intercambio</td><td style="padding:7px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">${renderHtmlText(
        event.eventDate.trim()
      )}</td></tr>`
    );
  }
  if (event.location.trim()) {
    rows.push(
      `<tr><td style="padding:7px 0;color:#6b7280;font-size:14px;">📍 Lugar</td><td style="padding:7px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">${renderHtmlText(
        event.location.trim()
      )}</td></tr>`
    );
  }

  if (rows.length === 0) return "";

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0;padding:16px 18px;background:#faf7f2;border-radius:14px;border:1px solid #e7dbc7;">
      ${rows.join("")}
    </table>
  `;
}

function buildFestiveHeader(title: string, subtitle: string): string {
  return `
    <tr>
      <td style="height:8px;background:repeating-linear-gradient(-45deg,#b91c1c,#b91c1c 10px,#fdfaf4 10px,#fdfaf4 20px,#133c2e 20px,#133c2e 30px,#d4a64a 30px,#d4a64a 36px);font-size:0;line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td style="background:#133c2e;background-image:radial-gradient(circle at 14% 24%,rgba(255,255,255,0.22) 2px,transparent 3px),radial-gradient(circle at 86% 20%,rgba(255,255,255,0.25) 2.5px,transparent 3.5px),radial-gradient(circle at 24% 78%,rgba(255,255,255,0.16) 2px,transparent 3px),radial-gradient(circle at 76% 72%,rgba(255,255,255,0.20) 2px,transparent 3px),linear-gradient(145deg,#0d2e23 0%,#184d3b 55%,#11382b 100%);padding:30px 26px 28px;text-align:center;border-bottom:4px solid #d4a64a;">
        <div style="font-size:14px;letter-spacing:8px;color:#f6d98c;margin-bottom:10px;">❄️ ✨ ⭐ ✨ ❄️</div>
        <div style="font-size:34px;line-height:1.1;margin-bottom:10px;">🎅 🎄 🎁 🦌</div>
        <h1 style="margin:0 0 6px;color:#fdfaf4;font-size:25px;font-weight:800;letter-spacing:-0.02em;">${renderHtmlText(
          title
        )}</h1>
        <p style="margin:0;color:#cde7da;font-size:14px;">✨ ${renderHtmlText(
          subtitle
        )} ✨</p>
      </td>
    </tr>
  `;
}

function buildFestiveFooter(footerText: string, extraLine?: string): string {
  return `
    <tr>
      <td style="padding:18px 26px 24px;background:#faf6ee;border-top:1px dashed #e2d4bc;text-align:center;">
        <div style="font-size:16px;letter-spacing:6px;margin-bottom:10px;">❄️ 🎄 🔔 ⛄ ⭐ 🔔 🎄 ❄️</div>
        <p style="margin:0;color:#57534e;font-size:13px;line-height:1.5;">
          ${escapeMultilineHtml(footerText)}
        </p>
        ${extraLine || ""}
      </td>
    </tr>
    <tr>
      <td style="height:6px;background:linear-gradient(90deg,#133c2e 0%,#d4a64a 50%,#b91c1c 100%);font-size:0;line-height:0;">&nbsp;</td>
    </tr>
  `;
}

export function buildSecretLinkEmail({
  giverName,
  revealUrl,
  event,
  template,
}: {
  giverName: string;
  revealUrl: string;
  event: EventDetails;
  template?: Partial<EmailTemplate>;
}) {
  const title = event.title.trim() || "Amigo Invisible";
  const vars = { nombre: giverName, evento: title };
  const resolved = resolveEmailTemplate("secret-link", template);

  const subject = interpolateEmailText(resolved.subject, vars);
  const subtitle = interpolateEmailText(resolved.subtitle, vars);
  const greeting = interpolateEmailText(resolved.greeting, vars);
  const intro = interpolateEmailText(resolved.intro, vars);
  const buttonText = interpolateEmailText(resolved.buttonText, vars);
  const footer = interpolateEmailText(resolved.footer, vars);

  const messageBlock = event.customMessage.trim()
    ? `<div style="margin:18px 0 0;padding:14px 16px;background:#fff8e6;border-left:4px solid #d4a64a;border-radius:10px;color:#78350f;font-size:14px;line-height:1.55;">🔔 ${escapeMultilineHtml(
        event.customMessage.trim()
      )}</div>`
    : "";

  const fallbackLink = `<p style="margin:14px 0 0;color:#9ca3af;font-size:11px;line-height:1.5;">
    Si el botón no funciona, copia y pega este enlace en tu navegador:<br/>
    <span style="color:#6b7280;word-break:break-all;">${escapeHtml(
      revealUrl
    )}</span>
  </p>`;

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 14px;background-color:#ede7dc;background-image:radial-gradient(circle at 20% 20%,rgba(255,255,255,0.65) 2px,transparent 3px),radial-gradient(circle at 80% 30%,rgba(255,255,255,0.65) 2px,transparent 3px),radial-gradient(circle at 50% 80%,rgba(255,255,255,0.65) 2px,transparent 3px);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;overflow:hidden;border:2px solid #e2d4bc;box-shadow:0 12px 36px rgba(19,60,46,0.12);">
    ${buildFestiveHeader(title, subtitle)}
    <tr>
      <td style="padding:30px 28px 24px;">
        <p style="margin:0 0 12px;color:#111827;font-size:18px;font-weight:800;">❄️ ${renderHtmlText(
          greeting
        )}</p>
        <p style="margin:0 0 24px;color:#4b5563;font-size:15px;line-height:1.65;">${escapeMultilineHtml(
          intro
        )}</p>

        <div style="margin:24px 0;padding:24px 20px;background:linear-gradient(135deg,#fff7f7 0%,#fffdf8 50%,#f3faf6 100%);border:2px dashed #c89b3c;border-radius:18px;text-align:center;">
          <div style="font-size:13px;color:#991b1b;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">❄️ Tu sobre navideño está listo ❄️</div>
          <a href="${escapeHtml(
            revealUrl
          )}" style="display:inline-block;background:linear-gradient(135deg,#c81e1e 0%,#991b1b 100%);color:#ffffff;text-decoration:none;font-weight:800;font-size:16px;padding:15px 32px;border-radius:999px;border:2px solid #f6d98c;box-shadow:0 6px 18px rgba(185,28,28,0.28);">
            ${renderHtmlText(buttonText)}
          </a>
          <div style="margin-top:12px;font-size:14px;letter-spacing:6px;">🎁 ⭐ 🎄 ⭐ 🎁</div>
        </div>

        ${buildEventDetailsRows(event)}
        ${messageBlock}
      </td>
    </tr>
    ${buildFestiveFooter(footer, fallbackLink)}
  </table>
</body>
</html>`;

  const text = [
    `❄️ ${title} 🎄`,
    "",
    greeting,
    "",
    intro,
    "",
    `${buttonText}: ${revealUrl}`,
    "",
    event.budget.trim() ? `🎁 Presupuesto: ${event.budget.trim()}` : "",
    event.eventDate.trim() ? `📅 Fecha: ${event.eventDate.trim()}` : "",
    event.location.trim() ? `📍 Lugar: ${event.location.trim()}` : "",
    event.customMessage.trim() ? `🔔 Nota: ${event.customMessage.trim()}` : "",
    "",
    footer,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export function buildDirectEmail({
  giverName,
  receiverName,
  event,
  template,
}: {
  giverName: string;
  receiverName: string;
  event: EventDetails;
  template?: Partial<EmailTemplate>;
}) {
  const title = event.title.trim() || "Amigo Invisible";
  const vars = { nombre: giverName, evento: title };
  const resolved = resolveEmailTemplate("direct", template);

  const subject = interpolateEmailText(resolved.subject, vars);
  const subtitle = interpolateEmailText(resolved.subtitle, vars);
  const greeting = interpolateEmailText(resolved.greeting, vars);
  const intro = interpolateEmailText(resolved.intro, vars);
  const footer = interpolateEmailText(resolved.footer, vars);

  const messageBlock = event.customMessage.trim()
    ? `<div style="margin:18px 0 0;padding:14px 16px;background:#fff8e6;border-left:4px solid #d4a64a;border-radius:10px;color:#78350f;font-size:14px;line-height:1.55;">🔔 ${escapeMultilineHtml(
        event.customMessage.trim()
      )}</div>`
    : "";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 14px;background-color:#ede7dc;background-image:radial-gradient(circle at 20% 20%,rgba(255,255,255,0.65) 2px,transparent 3px),radial-gradient(circle at 80% 30%,rgba(255,255,255,0.65) 2px,transparent 3px),radial-gradient(circle at 50% 80%,rgba(255,255,255,0.65) 2px,transparent 3px);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;overflow:hidden;border:2px solid #e2d4bc;box-shadow:0 12px 36px rgba(19,60,46,0.12);">
    ${buildFestiveHeader(title, subtitle)}
    <tr>
      <td style="padding:30px 28px 24px;">
        <p style="margin:0 0 12px;color:#111827;font-size:18px;font-weight:800;">❄️ ${renderHtmlText(
          greeting
        )}</p>
        <p style="margin:0 0 22px;color:#4b5563;font-size:15px;line-height:1.65;">${escapeMultilineHtml(
          intro
        )}</p>

        <div style="margin:24px 0;padding:26px 20px;background:linear-gradient(135deg,#fef2f2 0%,#fffdf6 50%,#fef9e7 100%);border:2px dashed #c81e1e;border-radius:18px;text-align:center;">
          <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.14em;color:#991b1b;font-weight:800;margin-bottom:8px;">🎄 ✨ Tu amigo invisible es ✨ 🎄</div>
          <div style="font-size:30px;font-weight:800;color:#133c2e;letter-spacing:-0.02em;margin-bottom:10px;">${renderHtmlText(
            receiverName
          )}</div>
          <div style="font-size:16px;letter-spacing:6px;">🎅 🎁 ⛄ 🦌 ❄️</div>
        </div>

        ${buildEventDetailsRows(event)}
        ${messageBlock}
      </td>
    </tr>
    ${buildFestiveFooter(footer)}
  </table>
</body>
</html>`;

  const text = [
    `❄️ ${title} 🎄`,
    "",
    greeting,
    "",
    intro,
    `🎁 Tu amigo invisible es: ${receiverName}`,
    "",
    event.budget.trim() ? `🎁 Presupuesto: ${event.budget.trim()}` : "",
    event.eventDate.trim() ? `📅 Fecha: ${event.eventDate.trim()}` : "",
    event.location.trim() ? `📍 Lugar: ${event.location.trim()}` : "",
    event.customMessage.trim() ? `🔔 Nota: ${event.customMessage.trim()}` : "",
    "",
    footer,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}
