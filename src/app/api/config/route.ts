import { NextResponse } from "next/server";
import { getMailConfig } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export async function GET() {
  const { configured, provider, senderEmailHint } = getMailConfig();
  const requiresPassword = Boolean(process.env.ORGANIZER_PASSWORD?.trim());

  return NextResponse.json({
    smtpConfigured: configured,
    provider,
    requiresPassword,
    senderEmailHint,
  });
}
