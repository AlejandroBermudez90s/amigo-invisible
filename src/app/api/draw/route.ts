import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { encryptRevealToken } from "@/lib/crypto";
import { generatePairings } from "@/lib/draw";
import {
  buildDirectEmail,
  buildSecretLinkEmail,
  createGmailTransporter,
  CUSTOM_APP_URL,
  getMailConfig,
  sendViaResend,
} from "@/lib/mailer";
import type { DrawRequest, FamilyGroup, Participant } from "@/lib/types";

export const maxDuration = 60;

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
  let mode: "secret-link" | "direct" = "secret-link";

  try {
    const body = (await req.json()) as Partial<DrawRequest>;
    mode = body.mode === "direct" ? "direct" : "secret-link";

    if (!checkPassword(body.organizerPassword)) {
      metric("draw.completed", 1, { outcome: "unauthorized", mode });
      return NextResponse.json(
        { error: "Contraseña de organizador incorrecta." },
        { status: 401 }
      );
    }

    const rawParticipants = Array.isArray(body.participants)
      ? body.participants
      : [];

    const participants: Participant[] = rawParticipants.map((p) => ({
      id: String(p.id || "").trim(),
      name: String(p.name || "").trim(),
      email: String(p.email || "").trim().toLowerCase(),
      familyId: p.familyId ? String(p.familyId).trim() : null,
    }));

    if (participants.length < 3) {
      metric("draw.completed", 1, { outcome: "invalid_input", mode });
      return NextResponse.json(
        { error: "Se necesitan al menos 3 participantes para hacer el sorteo." },
        { status: 400 }
      );
    }

    if (participants.length > 100) {
      metric("draw.completed", 1, { outcome: "invalid_input", mode });
      return NextResponse.json(
        { error: "El límite por sorteo es de 100 participantes." },
        { status: 400 }
      );
    }

    const seenEmails = new Set<string>();
    const seenIds = new Set<string>();
    for (const p of participants) {
      if (!p.id || seenIds.has(p.id)) {
        return NextResponse.json(
          { error: "Hay identificadores de participantes duplicados o vacíos." },
          { status: 400 }
        );
      }
      seenIds.add(p.id);

      if (!p.name) {
        return NextResponse.json(
          { error: `Falta el nombre para el correo ${p.email || "(vacío)"}.` },
          { status: 400 }
        );
      }
      if (!EMAIL_REGEX.test(p.email)) {
        return NextResponse.json(
          { error: `El correo "${p.email}" de ${p.name} no parece válido.` },
          { status: 400 }
        );
      }
      if (seenEmails.has(p.email)) {
        return NextResponse.json(
          { error: `El correo "${p.email}" está repetido en la lista.` },
          { status: 400 }
        );
      }
      seenEmails.add(p.email);
    }

    const config = getMailConfig();
    if (!config.configured) {
      metric("draw.completed", 1, { outcome: "not_configured", mode });
      return NextResponse.json(
        {
          error:
            "El servidor aún no tiene configurado el envío de correos (RESEND_API_KEY o GMAIL_USER + GMAIL_APP_PASSWORD).",
        },
        { status: 500 }
      );
    }

    const exclusions = Array.isArray(body.exclusions) ? body.exclusions : [];
    const families: FamilyGroup[] = Array.isArray(body.families)
      ? body.families.map((f) => ({
          id: String(f.id || "").trim(),
          name: String(f.name || "").trim(),
          color: f.color || "emerald",
          blockInternal: Boolean(f.blockInternal),
        }))
      : [];
    const event = {
      title: String(body.event?.title || "Amigo Invisible").trim(),
      budget: String(body.event?.budget || "").trim(),
      eventDate: String(body.event?.eventDate || "").trim(),
      location: String(body.event?.location || "").trim(),
      customMessage: String(body.event?.customMessage || "").trim(),
    };

    // Compute pairings in memory ONLY — never logged, never stored, never returned
    let pairings;
    try {
      pairings = generatePairings(participants, exclusions, families);
    } catch (drawErr) {
      metric("draw.completed", 1, { outcome: "impossible_constraints", mode });
      return NextResponse.json(
        {
          error:
            drawErr instanceof Error
              ? drawErr.message
              : "No se pudo generar un sorteo válido.",
        },
        { status: 400 }
      );
    }

    const useResend = config.provider === "resend";
    const baseUrl = getBaseUrl(req, useResend);
    const createdAt = new Date().toISOString();

    const sentRecipients: string[] = [];
    const failedRecipients: { name: string; email: string }[] = [];

    const transporter = useResend ? null : createGmailTransporter();

    try {
      if (transporter) {
        await transporter.verify();
      }

      for (const { giver, receiver } of pairings) {
        try {
          let emailContent;

          if (mode === "secret-link") {
            const token = encryptRevealToken({
              giverName: giver.name,
              receiverName: receiver.name,
              eventTitle: event.title || "Amigo Invisible",
              budget: event.budget,
              eventDate: event.eventDate,
              location: event.location,
              customMessage: event.customMessage,
              createdAt,
            });
            const revealUrl = `${baseUrl}/revelar/${token}`;
            emailContent = buildSecretLinkEmail({
              giverName: giver.name,
              revealUrl,
              event,
              template: body.emailTemplate,
              useHostedImages: useResend,
              assetBaseUrl: baseUrl,
            });
          } else {
            emailContent = buildDirectEmail({
              giverName: giver.name,
              receiverName: receiver.name,
              event,
              template: body.emailTemplate,
              useHostedImages: useResend,
              assetBaseUrl: baseUrl,
            });
          }

          if (useResend) {
            await sendViaResend({
              toEmail: giver.email,
              subject: emailContent.subject,
              html: emailContent.html,
              text: emailContent.text,
            });
          } else if (transporter) {
            await transporter.sendMail({
              from: { name: config.senderName, address: config.gmailUser },
              replyTo: config.gmailUser,
              to: { name: giver.name, address: giver.email },
              subject: emailContent.subject,
              html: emailContent.html,
              text: emailContent.text,
              attachments: emailContent.attachments,
              headers: {
                "X-Entity-Ref-ID": randomUUID(),
              },
            });
          }

          sentRecipients.push(giver.email);

          // Respect Resend 2 req/s rate limit and Gmail burst limits
          if (sentRecipients.length < pairings.length) {
            await new Promise((resolve) =>
              setTimeout(resolve, useResend ? 600 : 1100)
            );
          }
        } catch {
          // Never log the receiver or pairing
          failedRecipients.push({ name: giver.name, email: giver.email });
        }
      }
    } finally {
      transporter?.close();
    }

    metric("draw.participants", participants.length, { mode });
    metric("draw.completed", 1, {
      outcome: failedRecipients.length === 0 ? "success" : "partial_failure",
      mode,
    });

    return NextResponse.json({
      ok: failedRecipients.length === 0,
      total: participants.length,
      sentCount: sentRecipients.length,
      failed: failedRecipients,
      mode,
    });
  } catch (err) {
    metric("draw.completed", 1, { outcome: "error", mode });
    const message =
      err instanceof Error
        ? err.message
        : "Error inesperado al procesar el sorteo.";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    metric("draw.duration_ms", performance.now() - startedAt, { mode });
  }
}
