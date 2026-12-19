import nodemailer from "nodemailer";
import type Mail from "nodemailer/lib/mailer";
import { interpolateEmailText, resolveEmailTemplate } from "./email-defaults";
import {
  EMAIL_GIFTS_GARLAND_B64,
  EMAIL_HEADER_BANNER_B64,
  EMAIL_SECRET_ENVELOPE_B64,
} from "./email-images";
import type { EmailTemplate, EventDetails } from "./types";

const COUNTRY_FLAG_REGEX = /[\u{1F1E6}-\u{1F1FF}]{2}/gu;

export const CUSTOM_APP_URL = "https://amigoinvisible.invitale.es";

const CID_HEADER = "header-banner@amigo-invisible";
const CID_ENVELOPE = "secret-envelope@amigo-invisible";
const CID_GIFTS = "gifts-garland@amigo-invisible";

export type MailProvider = "resend" | "gmail" | "none";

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

function getInlineAttachment(
  kind: "header" | "envelope" | "gifts"
): Mail.Attachment {
  if (kind === "header") {
    return {
      filename: "header-banner.jpg",
      content: Buffer.from(EMAIL_HEADER_BANNER_B64, "base64"),
      contentType: "image/jpeg",
      cid: CID_HEADER,
      contentDisposition: "inline",
    };
  }
  if (kind === "envelope") {
    return {
      filename: "secret-envelope.jpg",
      content: Buffer.from(EMAIL_SECRET_ENVELOPE_B64, "base64"),
      contentType: "image/jpeg",
      cid: CID_ENVELOPE,
      contentDisposition: "inline",
    };
  }
  return {
    filename: "gifts-garland.jpg",
    content: Buffer.from(EMAIL_GIFTS_GARLAND_B64, "base64"),
    contentType: "image/jpeg",
    cid: CID_GIFTS,
    contentDisposition: "inline",
  };
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
}

export function getMailConfig() {
  const resendApiKey = process.env.RESEND_API_KEY?.trim() || "";
  const senderName =
    process.env.EMAIL_SENDER_NAME?.trim() ||
    process.env.GMAIL_SENDER_NAME?.trim() ||
    "Amigo Invisible";

  if (resendApiKey) {
    const fromEmail =
      process.env.EMAIL_FROM?.trim() || "amigoinvisible@invitale.es";
    return {
      provider: "resend" as MailProvider,
      configured: true,
      resendApiKey,
      fromEmail,
      senderName,
      senderEmailHint: fromEmail,
      gmailUser: "",
      gmailAppPassword: "",
    };
  }

  const gmailUser = process.env.GMAIL_USER?.trim() || "";
  const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || "")
    .replace(/\s+/g, "")
    .trim();

  if (gmailUser && gmailAppPassword) {
    return {
      provider: "gmail" as MailProvider,
      configured: true,
      resendApiKey: "",
      fromEmail: gmailUser,
      senderName,
      senderEmailHint: maskEmail(gmailUser),
      gmailUser,
      gmailAppPassword,
    };
  }

  return {
    provider: "none" as MailProvider,
    configured: false,
    resendApiKey: "",
    fromEmail: "",
    senderName,
    senderEmailHint: null,
    gmailUser: "",
    gmailAppPassword: "",
  };
}

export function createGmailTransporter() {
  const cfg = getMailConfig();
  if (cfg.provider !== "gmail") {
    throw new Error(
      "El correo secundario de Gmail aún no está configurado (GMAIL_USER y GMAIL_APP_PASSWORD)."
    );
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    pool: true,
    maxConnections: 1,
    maxMessages: 50,
    auth: {
      user: cfg.gmailUser,
      pass: cfg.gmailAppPassword,
    },
  });
}

export async function sendViaResend({
  toEmail,
  subject,
  html,
  text,
}: {
  toEmail: string;
  subject: string;
  html: string;
  text: string;
}) {
  const cfg = getMailConfig();
  if (cfg.provider !== "resend") {
    throw new Error("Falta configurar RESEND_API_KEY.");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${cfg.senderName} <${cfg.fromEmail}>`,
      to: [toEmail],
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    let errText = `Error de Resend (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string };
      if (data.message) errText = data.message;
    } catch {
      // keep default error text
    }
    throw new Error(errText);
  }
}

function buildEventDetailsRows(event: EventDetails): string {
  const rows: string[] = [];

  if (event.budget.trim()) {
    rows.push(
      `<tr><td style="padding:8px 0;color:#6b7280;font-size:14px;border-bottom:1px solid #efe7da;">Presupuesto sugerido</td><td style="padding:8px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;border-bottom:1px solid #efe7da;">${renderHtmlText(
        event.budget.trim()
      )}</td></tr>`
    );
  }
  if (event.eventDate.trim()) {
    rows.push(
      `<tr><td style="padding:8px 0;color:#6b7280;font-size:14px;border-bottom:1px solid #efe7da;">Fecha del intercambio</td><td style="padding:8px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;border-bottom:1px solid #efe7da;">${renderHtmlText(
        event.eventDate.trim()
      )}</td></tr>`
    );
  }
  if (event.location.trim()) {
    rows.push(
      `<tr><td style="padding:8px 0;color:#6b7280;font-size:14px;">Lugar</td><td style="padding:8px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">${renderHtmlText(
        event.location.trim()
      )}</td></tr>`
    );
  }

  if (rows.length === 0) return "";

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0;padding:14px 18px;background:#faf7f2;border-radius:14px;border:1px solid #e7dbc7;">
      ${rows.join("")}
    </table>
  `;
}

function buildIllustratedHeader(
  title: string,
  subtitle: string,
  headerImgSrc: string
): string {
  return `
    <tr>
      <td style="background-color:#174234;padding:0;line-height:0;font-size:0;">
        <img src="${escapeHtml(
          headerImgSrc
        )}" alt="Decoración navideña" width="560" style="display:block;width:100%;height:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="background-color:#174234;padding:14px 28px 28px;text-align:center;border-bottom:4px solid #d4a64a;">
        <h1 style="margin:0 0 6px;color:#fdfaf4;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;letter-spacing:-0.01em;line-height:1.2;">${renderHtmlText(
          title
        )}</h1>
        <p style="margin:0;color:#d6ebe0;font-size:14px;letter-spacing:0.03em;">${renderHtmlText(
          subtitle
        )}</p>
      </td>
    </tr>
  `;
}

function buildFooter(footerText: string): string {
  return `
    <tr>
      <td style="padding:20px 28px 24px;background:#faf6ee;border-top:1px solid #eadfcd;text-align:center;">
        <p style="margin:0;color:#57534e;font-size:13px;line-height:1.55;">
          ${escapeMultilineHtml(footerText)}
        </p>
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
  useHostedImages = false,
  assetBaseUrl = CUSTOM_APP_URL,
}: {
  giverName: string;
  revealUrl: string;
  event: EventDetails;
  template?: Partial<EmailTemplate>;
  useHostedImages?: boolean;
  assetBaseUrl?: string;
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

  const cleanAssetBase = assetBaseUrl.replace(/\/$/, "");
  const headerImgSrc = useHostedImages
    ? `${cleanAssetBase}/christmas/header-banner.jpg`
    : `cid:${CID_HEADER}`;
  const envelopeImgSrc = useHostedImages
    ? `${cleanAssetBase}/christmas/secret-envelope.jpg`
    : `cid:${CID_ENVELOPE}`;

  const messageBlock = event.customMessage.trim()
    ? `<div style="margin:18px 0 0;padding:14px 16px;background:#fff8e6;border-left:4px solid #d4a64a;border-radius:10px;color:#78350f;font-size:14px;line-height:1.55;">${escapeMultilineHtml(
        event.customMessage.trim()
      )}</div>`
    : "";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 14px;background-color:#ede7dc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;overflow:hidden;border:1px solid #dfd2bc;box-shadow:0 12px 36px rgba(19,60,46,0.12);">
    ${buildIllustratedHeader(title, subtitle, headerImgSrc)}
    <tr>
      <td style="padding:30px 28px 24px;background:#ffffff;">
        <p style="margin:0 0 12px;color:#111827;font-size:18px;font-weight:700;">${renderHtmlText(
          greeting
        )}</p>
        <p style="margin:0 0 22px;color:#4b5563;font-size:15px;line-height:1.65;">${escapeMultilineHtml(
          intro
        )}</p>

        <div style="margin:24px 0;padding:22px 20px 26px;background:#fffdf9;border:1px solid #e7dbc7;border-radius:18px;text-align:center;">
          <img src="${escapeHtml(
            envelopeImgSrc
          )}" alt="Sobre navideño lacrado" width="190" style="display:block;width:190px;max-width:100%;height:auto;margin:0 auto 18px;border:0;border-radius:12px;" />
          <a href="${escapeHtml(
            revealUrl
          )}" style="display:inline-block;background:#b91c1c;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:15px 32px;border-radius:999px;border:2px solid #e8c77b;box-shadow:0 6px 18px rgba(185,28,28,0.28);">
            ${renderHtmlText(buttonText)}
          </a>
        </div>

        ${buildEventDetailsRows(event)}
        ${messageBlock}
      </td>
    </tr>
    ${buildFooter(footer)}
  </table>
</body>
</html>`;

  const text = [
    title,
    "",
    greeting,
    "",
    intro,
    "",
    `${buttonText}: ${revealUrl}`,
    "",
    event.budget.trim() ? `Presupuesto: ${event.budget.trim()}` : "",
    event.eventDate.trim() ? `Fecha: ${event.eventDate.trim()}` : "",
    event.location.trim() ? `Lugar: ${event.location.trim()}` : "",
    event.customMessage.trim() ? `Nota: ${event.customMessage.trim()}` : "",
    "",
    footer,
  ]
    .filter(Boolean)
    .join("\n");

  const attachments: Mail.Attachment[] = useHostedImages
    ? []
    : [getInlineAttachment("header"), getInlineAttachment("envelope")];

  return { subject, html, text, attachments };
}

export function buildDirectEmail({
  giverName,
  receiverName,
  event,
  template,
  useHostedImages = false,
  assetBaseUrl = CUSTOM_APP_URL,
}: {
  giverName: string;
  receiverName: string;
  event: EventDetails;
  template?: Partial<EmailTemplate>;
  useHostedImages?: boolean;
  assetBaseUrl?: string;
}) {
  const title = event.title.trim() || "Amigo Invisible";
  const vars = { nombre: giverName, evento: title };
  const resolved = resolveEmailTemplate("direct", template);

  const subject = interpolateEmailText(resolved.subject, vars);
  const subtitle = interpolateEmailText(resolved.subtitle, vars);
  const greeting = interpolateEmailText(resolved.greeting, vars);
  const intro = interpolateEmailText(resolved.intro, vars);
  const footer = interpolateEmailText(resolved.footer, vars);

  const cleanAssetBase = assetBaseUrl.replace(/\/$/, "");
  const headerImgSrc = useHostedImages
    ? `${cleanAssetBase}/christmas/header-banner.jpg`
    : `cid:${CID_HEADER}`;
  const giftsImgSrc = useHostedImages
    ? `${cleanAssetBase}/christmas/gifts-garland.jpg`
    : `cid:${CID_GIFTS}`;

  const messageBlock = event.customMessage.trim()
    ? `<div style="margin:18px 0 0;padding:14px 16px;background:#fff8e6;border-left:4px solid #d4a64a;border-radius:10px;color:#78350f;font-size:14px;line-height:1.55;">${escapeMultilineHtml(
        event.customMessage.trim()
      )}</div>`
    : "";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 14px;background-color:#ede7dc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;overflow:hidden;border:1px solid #dfd2bc;box-shadow:0 12px 36px rgba(19,60,46,0.12);">
    ${buildIllustratedHeader(title, subtitle, headerImgSrc)}
    <tr>
      <td style="padding:30px 28px 24px;background:#ffffff;">
        <p style="margin:0 0 12px;color:#111827;font-size:18px;font-weight:700;">${renderHtmlText(
          greeting
        )}</p>
        <p style="margin:0 0 20px;color:#4b5563;font-size:15px;line-height:1.65;">${escapeMultilineHtml(
          intro
        )}</p>

        <div style="margin:22px 0;padding:20px 20px 26px;background:#fffdf9;border:2px dashed #c89b3c;border-radius:18px;text-align:center;">
          <img src="${escapeHtml(
            giftsImgSrc
          )}" alt="Regalos de Navidad" width="320" style="display:block;width:320px;max-width:100%;height:auto;margin:0 auto 14px;border:0;border-radius:12px;" />
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.16em;color:#991b1b;font-weight:700;margin-bottom:6px;">Tu amigo invisible es</div>
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:700;color:#133c2e;letter-spacing:-0.01em;">${renderHtmlText(
            receiverName
          )}</div>
        </div>

        ${buildEventDetailsRows(event)}
        ${messageBlock}
      </td>
    </tr>
    ${buildFooter(footer)}
  </table>
</body>
</html>`;

  const text = [
    title,
    "",
    greeting,
    "",
    intro,
    `Tu amigo invisible es: ${receiverName}`,
    "",
    event.budget.trim() ? `Presupuesto: ${event.budget.trim()}` : "",
    event.eventDate.trim() ? `Fecha: ${event.eventDate.trim()}` : "",
    event.location.trim() ? `Lugar: ${event.location.trim()}` : "",
    event.customMessage.trim() ? `Nota: ${event.customMessage.trim()}` : "",
    "",
    footer,
  ]
    .filter(Boolean)
    .join("\n");

  const attachments: Mail.Attachment[] = useHostedImages
    ? []
    : [getInlineAttachment("header"), getInlineAttachment("gifts")];

  return { subject, html, text, attachments };
}
