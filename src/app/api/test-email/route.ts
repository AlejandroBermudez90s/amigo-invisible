import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { encryptRevealToken } from "@/lib/crypto";
import {
  buildDirectEmail,
  buildSecretLinkEmail,
  createGmailTransporter,
  getGmailConfig,
} from "@/lib/mailer";
import type { DeliveryMode, EmailTemplate, EventDetails } from "@/lib/types";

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

function getBaseUrl(req: NextRequest): string {
  const origin = req.headers.get("origin");
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin.replace(/\/$/, "");
  }
  const forwardedHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export async function POST(req: NextRequest) {
  const startedAt = performance.now();

  try {
    const body = (await req.json()) as {
      email?: string;
      organizerPassword?: string;
      mode?: DeliveryMode;
      event?: Partial<EventDetails>;
      emailTemplate?: Partial<EmailTemplate>;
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

    const mode: DeliveryMode =
      body.mode === "direct" ? "direct" : "secret-link";
    const event: EventDetails = {
      title: String(body.event?.title || "Amigo Invisible 2026").trim(),
      budget: String(body.event?.budget || "20 €").trim(),
      eventDate: String(body.event?.eventDate || "").trim(),
      location: String(body.event?.location || "").trim(),
      customMessage:
        String(body.event?.customMessage || "").trim() ||
        "Este es un correo de prueba con un nombre ficticio para que veas exactamente cómo les llegará a los participantes.",
    };

    const giverName = "Participante de Prueba";
    const receiverName = "Carlos López (Ejemplo)";

    const baseUrl = getBaseUrl(req);
    let emailContent;
    if (mode === "secret-link") {
      const token = encryptRevealToken({
        giverName,
        receiverName,
        eventTitle: event.title || "Amigo Invisible",
        budget: event.budget,
        eventDate: event.eventDate,
        location: event.location,
        customMessage: event.customMessage,
        createdAt: new Date().toISOString(),
      });
      const revealUrl = `${baseUrl}/revelar/${token}`;
      emailContent = buildSecretLinkEmail({
        giverName,
        revealUrl,
        event,
        template: body.emailTemplate,
        baseUrl,
      });
    } else {
      emailContent = buildDirectEmail({
        giverName,
        receiverName,
        event,
        template: body.emailTemplate,
        baseUrl,
      });
    }

    const transporter = createGmailTransporter();
    try {
      await transporter.sendMail({
        from: { name: config.senderName, address: config.user },
        replyTo: config.user,
        to: email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
        attachments: emailContent.attachments,
        headers: {
          "X-Entity-Ref-ID": randomUUID(),
        },
      });
    } finally {
      transporter.close();
    }

    metric("test_email.sent", 1, { outcome: "success" });
    return NextResponse.json({
      ok: true,
      message: `Correo de prueba (modo ${
        mode === "secret-link" ? "Sobre secreto cifrado" : "Nombre directo"
      }) enviado a ${email}. ¡Revisa tu bandeja de entrada!`,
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
