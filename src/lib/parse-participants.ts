import type { Participant } from "./types";

const EMAIL_EXTRACT_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

function capitalizeWord(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function guessNameFromEmail(email: string): string {
  const local = email.split("@")[0] || "";
  const cleaned = local
    .replace(/[._-]+/g, " ")
    .replace(/\d+/g, " ")
    .trim();

  if (!cleaned) return local;
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map(capitalizeWord)
    .join(" ");
}

/**
 * Parses a pasted list of participants in flexible formats:
 * - "Ana García, ana@gmail.com"
 * - "Ana García; ana@gmail.com"
 * - "Ana García <ana@gmail.com>"
 * - "ana@gmail.com"
 * - "ana@gmail.com, luis@gmail.com, marta@gmail.com"
 */
export function parseBulkParticipants(
  rawText: string,
  existingEmails: Set<string>
): { added: Participant[]; skippedDuplicates: number; invalidLines: number } {
  const added: Participant[] = [];
  const seen = new Set(existingEmails);
  let skippedDuplicates = 0;
  let invalidLines = 0;

  const rawLines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  // If someone pasted multiple emails on one line separated by commas/semicolons
  const entries: string[] = [];
  for (const line of rawLines) {
    const allEmails = line.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
    if (allEmails && allEmails.length > 1) {
      const parts = line.split(/[;,]+/).map((s) => s.trim()).filter(Boolean);
      entries.push(...parts);
    } else {
      entries.push(line);
    }
  }

  for (const entry of entries) {
    const emailMatch = entry.match(EMAIL_EXTRACT_REGEX);
    if (!emailMatch) {
      invalidLines++;
      continue;
    }

    const email = emailMatch[0].toLowerCase();
    if (seen.has(email)) {
      skippedDuplicates++;
      continue;
    }

    // Remove the email and common separators (<>, commas, tabs, semicolons, quotes)
    const remainder = entry
      .replace(emailMatch[0], "")
      .replace(/[<>"'(),;\t|]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const name = remainder || guessNameFromEmail(email);

    seen.add(email);
    added.push({
      id: crypto.randomUUID(),
      name,
      email,
    });
  }

  return { added, skippedDuplicates, invalidLines };
}
