import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { encryptRevealToken } from "@/lib/crypto";
import {
  buildDirectEmail,
  buildSecretLinkEmail,
  createGmailTransporter,
  CUSTOM_APP_URL,
  getMailConfig,
  sendViaResend,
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

function getBaseUrl(req: NextRequest, preferCustomDomain: boolean): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit && /^https?:\/\//i.test(explicit)) {
    return explicit.replace(/\/$/, "");
  }

  const origin = req.headers.get("origin");
  if (
    preferCustomDomain &&
    (!origin || origin.includes(".vercel.app"))
  ) {
    return CUSTOM_APP_URL;
  }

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

    const config = getMailConfig();
    if (!config.configured) {
      metric("test_email.sent", 1, { outcome: "not_configured" });
      return NextResponse.json(
        {
          error:
            "Falta configurar RESEND_API_KEY o GMAIL_USER + GMAIL_APP_PASSWORD.",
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
    const useResend = config.provider === "resend";
    const baseUrl = getBaseUrl(req, useResend);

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
        useHostedImages: useResend,
        assetBaseUrl: baseUrl,
      });
    } else {
      emailContent = buildDirectEmail({
        giverName,
        receiverName,
        event,
        template: body.emailTemplate,
        useHostedImages: useResend,
        assetBaseUrl: baseUrl,
      });
    }

    if (useResend) {
      await sendViaResend({
        toEmail: email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });
    } else {
      const transporter = createGmailTransporter();
      try {
        await transporter.sendMail({
          from: { name: config.senderName, address: config.gmailUser },
          replyTo: config.gmailUser,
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
    }

    metric("test_email.sent", 1, { outcome: "success" });
    return NextResponse.json({
      ok: true,
      message: `Correo de prueba enviado vía ${
        useResend ? `Resend (${config.fromEmail})` : "Gmail secundario"
      } a ${email}. ¡Revisa tu bandeja de entrada!`,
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
