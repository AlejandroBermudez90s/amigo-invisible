import { NextResponse } from "next/server";
import { getGmailConfig, maskEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export async function GET() {
  const { user, configured } = getGmailConfig();
  const requiresPassword = Boolean(process.env.ORGANIZER_PASSWORD?.trim());

  return NextResponse.json({
    smtpConfigured: configured,
    requiresPassword,
    senderEmailHint: configured ? maskEmail(user) : null,
  });
}
