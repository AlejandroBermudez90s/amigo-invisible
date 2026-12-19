import { getGmailConfig, maskEmail } from "@/lib/mailer";
import { SecretSantaApp } from "@/components/SecretSantaApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { user, configured } = getGmailConfig();
  const requiresPassword = Boolean(process.env.ORGANIZER_PASSWORD?.trim());

  return (
    <SecretSantaApp
      initialConfig={{
        smtpConfigured: configured,
        requiresPassword,
        senderEmailHint: configured ? maskEmail(user) : null,
      }}
    />
  );
}
