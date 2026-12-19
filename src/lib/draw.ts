import { randomInt } from "node:crypto";
import type { Exclusion, Participant } from "./types";

export interface Pairing {
  giver: Participant;
  receiver: Participant;
}

function secureShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a cryptographically random Secret Santa assignment respecting:
 * - No participant gets themselves
 * - All directed and mutual exclusions are respected
 * - Every participant gives once and receives once
 */
export function generatePairings(
  participants: Participant[],
  exclusions: Exclusion[]
): Pairing[] {
  if (participants.length < 3) {
    throw new Error("Se necesitan al menos 3 participantes para hacer un sorteo.");
  }

  const forbidden = new Map<string, Set<string>>();
  for (const p of participants) {
    forbidden.set(p.id, new Set([p.id]));
  }

  for (const ex of exclusions) {
    if (forbidden.has(ex.fromId)) {
      forbidden.get(ex.fromId)!.add(ex.toId);
    }
    if (ex.mutual && forbidden.has(ex.toId)) {
      forbidden.get(ex.toId)!.add(ex.fromId);
    }
  }

  // Build randomized candidate lists for each giver
  const candidatesByGiver = new Map<string, Participant[]>();
  for (const giver of participants) {
    const blocked = forbidden.get(giver.id)!;
    const allowed = participants.filter((p) => !blocked.has(p.id));
    if (allowed.length === 0) {
      throw new Error(
        `${giver.name} no tiene ninguna persona disponible a la que regalar debido a las exclusiones.`
      );
    }
    candidatesByGiver.set(giver.id, secureShuffle(allowed));
  }

  // Order givers by fewest available candidates first (MRV heuristic) with random tie-breaking
  const orderedGivers = secureShuffle(participants).sort(
    (a, b) =>
      candidatesByGiver.get(a.id)!.length - candidatesByGiver.get(b.id)!.length
  );

  const usedReceivers = new Set<string>();
  const assignment = new Map<string, Participant>();
  let steps = 0;
  const MAX_STEPS = 250_000;

  function backtrack(index: number): boolean {
    if (index === orderedGivers.length) {
      return true;
    }
    if (++steps > MAX_STEPS) {
      return false;
    }

    const giver = orderedGivers[index];
    const candidates = candidatesByGiver.get(giver.id)!;

    for (const receiver of candidates) {
      if (usedReceivers.has(receiver.id)) continue;

      usedReceivers.add(receiver.id);
      assignment.set(giver.id, receiver);

      if (backtrack(index + 1)) {
        return true;
      }

      usedReceivers.delete(receiver.id);
      assignment.delete(giver.id);
    }

    return false;
  }

  const solved = backtrack(0);
  if (!solved) {
    throw new Error(
      "No es posible realizar un sorteo válido con las exclusiones actuales. Prueba a quitar alguna restricción."
    );
  }

  // Return pairings in randomized order so even send timing doesn't reveal structure
  return secureShuffle(participants).map((giver) => ({
    giver,
    receiver: assignment.get(giver.id)!,
  }));
}
