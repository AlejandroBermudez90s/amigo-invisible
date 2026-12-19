import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { RevealPayload } from "./types";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const rawSecret =
    process.env.DRAW_SECRET?.trim() ||
    process.env.RESEND_API_KEY?.trim() ||
    process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();

  if (!rawSecret) {
    throw new Error(
      "Falta configurar RESEND_API_KEY, GMAIL_APP_PASSWORD o DRAW_SECRET en las variables de entorno."
    );
  }

  return createHash("sha256")
    .update(`amigo-invisible-v1:${rawSecret}`)
    .digest();
}

export function encryptRevealToken(payload: RevealPayload): string {
  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString("base64url");
}

export function decryptRevealToken(token: string): RevealPayload | null {
  try {
    const key = getEncryptionKey();
    const raw = Buffer.from(token, "base64url");
    if (raw.length <= IV_LENGTH + AUTH_TAG_LENGTH) {
      return null;
    }

    const iv = raw.subarray(0, IV_LENGTH);
    const authTag = raw.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const ciphertext = raw.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    const parsed = JSON.parse(decrypted.toString("utf8")) as RevealPayload;
    if (!parsed.giverName || !parsed.receiverName) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
