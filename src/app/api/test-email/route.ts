import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  buildTestEmail,
  createGmailTransporter,
  getGmailConfig,
} from "@/lib/mailer";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkPassword(provided?: string): boolean {
  const expected = process.env.ORGANIZER_PASSWORD?.trim();
  if (!expected) return true;
  if (!provided) return false;

  const a = Buffer.from(provided.trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const startedAt = performance.now();

  try {
    const body = (await req.json()) as {
      email?: string;
      organizerPassword?: string;
    };

    if (!checkPassword(body.organizerPassword)) {
      metric("test_email.sent", 1, { outcome: "unauthorized" });
      return NextResponse.json(
        { error: "Contraseña de organizador incorrecta." },
        { status: 401 }
      );
    }

    const email = (body.email || "").trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      metric("test_email.sent", 1, { outcome: "invalid_input" });
      return NextResponse.json(
        { error: "Introduce una dirección de correo válida para la prueba." },
        { status: 400 }
      );
    }

    const config = getGmailConfig();
    if (!config.configured) {
      metric("test_email.sent", 1, { outcome: "not_configured" });
      return NextResponse.json(
        {
          error:
            "Faltan las variables de entorno GMAIL_USER y GMAIL_APP_PASSWORD.",
        },
        { status: 500 }
      );
    }

    const transporter = createGmailTransporter();
    try {
      const { subject, html, text } = buildTestEmail(config.user);
      await transporter.sendMail({
        from: `"${config.senderName}" <${config.user}>`,
        to: email,
        subject,
        html,
        text,
      });
    } finally {
      transporter.close();
    }

    metric("test_email.sent", 1, { outcome: "success" });
    return NextResponse.json({
      ok: true,
      message: `Correo de prueba enviado correctamente a ${email}.`,
    });
  } catch (err) {
    metric("test_email.sent", 1, { outcome: "error" });
    const message =
      err instanceof Error
        ? err.message
        : "Error inesperado al enviar el correo de prueba.";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    metric("test_email.duration_ms", performance.now() - startedAt);
  }
}
