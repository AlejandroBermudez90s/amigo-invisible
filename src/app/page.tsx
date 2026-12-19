import { getMailConfig } from "@/lib/mailer";
import { SecretSantaApp } from "@/components/SecretSantaApp";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { configured, provider, senderEmailHint } = getMailConfig();
  const requiresPassword = Boolean(process.env.ORGANIZER_PASSWORD?.trim());

  return (
    <SecretSantaApp
      initialConfig={{
        smtpConfigured: configured,
        provider,
        requiresPassword,
        senderEmailHint,
      }}
    />
  );
}
