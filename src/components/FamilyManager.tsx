"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Ban,
  Home,
  Plus,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { EmojiPickerButton } from "@/components/EmojiPickerButton";
import type {
  Exclusion,
  FamilyColorKey,
  FamilyGroup,
  Participant,
} from "@/lib/types";

function appendEmoji(text: string, emoji: string): string {
  const trimmed = text.trimEnd();
  return trimmed ? `${trimmed} ${emoji}` : emoji;
}

export const FAMILY_COLOR_ORDER: FamilyColorKey[] = [
  "emerald",
  "crimson",
  "amber",
  "indigo",
  "teal",
  "plum",
];

export const FAMILY_COLOR_STYLES: Record<
  FamilyColorKey,
  {
    dot: string;
    badge: string;
    border: string;
    bg: string;
    chip: string;
  }
> = {
  emerald: {
    dot: "bg-emerald-600",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    border: "border-emerald-200/90",
    bg: "bg-emerald-50/40",
    chip: "bg-white border-emerald-200 text-emerald-950",
  },
  crimson: {
    dot: "bg-red-600",
    badge: "bg-red-100 text-red-900 border-red-200",
    border: "border-red-200/90",
    bg: "bg-red-50/40",
    chip: "bg-white border-red-200 text-red-950",
  },
  amber: {
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    border: "border-amber-200/90",
    bg: "bg-amber-50/50",
    chip: "bg-white border-amber-200 text-amber-950",
  },
  indigo: {
    dot: "bg-indigo-600",
    badge: "bg-indigo-100 text-indigo-900 border-indigo-200",
    border: "border-indigo-200/90",
    bg: "bg-indigo-50/40",
    chip: "bg-white border-indigo-200 text-indigo-950",
  },
  teal: {
    dot: "bg-teal-600",
    badge: "bg-teal-100 text-teal-900 border-teal-200",
    border: "border-teal-200/90",
    bg: "bg-teal-50/40",
    chip: "bg-white border-teal-200 text-teal-950",
  },
  plum: {
    dot: "bg-purple-600",
    badge: "bg-purple-100 text-purple-900 border-purple-200",
    border: "border-purple-200/90",
    bg: "bg-purple-50/40",
    chip: "bg-white border-purple-200 text-purple-950",
  },
};

interface FamilyManagerProps {
  participants: Participant[];
  families: FamilyGroup[];
  exclusions: Exclusion[];
  onCreateFamily: (name: string) => void;
  onRenameFamily: (id: string, name: string) => void;
  onToggleFamilyBlock: (id: string) => void;
  onSetAllFamiliesBlock: (blocked: boolean) => void;
  onDeleteFamily: (id: string) => void;
  onAssignParticipantFamily: (participantId: string, familyId: string | null) => void;
  onAddExclusion: (fromId: string, toId: string, mutual: boolean) => void;
  onRemoveExclusion: (id: string) => void;
}

export function FamilyManager({
  participants,
  families,
  exclusions,
  onCreateFamily,
  onRenameFamily,
  onToggleFamilyBlock,
  onSetAllFamiliesBlock,
  onDeleteFamily,
  onAssignParticipantFamily,
  onAddExclusion,
  onRemoveExclusion,
}: FamilyManagerProps) {
  const [newFamilyName, setNewFamilyName] = useState("");
  const [showIndividualExclusions, setShowIndividualExclusions] =
    useState(false);
  const [exFrom, setExFrom] = useState("");
  const [exTo, setExTo] = useState("");
  const [exMutual, setExMutual] = useState(true);

  const participantMap = new Map<string, Participant>();
  for (const p of participants) participantMap.set(p.id, p);

  const familyNameMap = new Map<string, string>();
  for (const f of families) familyNameMap.set(f.id, f.name);

  const unassignedParticipants = participants.filter((p) => !p.familyId);

  function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newFamilyName.trim();
    if (!trimmed) return;
    onCreateFamily(trimmed);
    setNewFamilyName("");
  }

  function handleAddExclusionClick() {
    if (!exFrom || !exTo || exFrom === exTo) return;
    onAddExclusion(exFrom, exTo, exMutual);
    setExFrom("");
    setExTo("");
  }

  const allBlocked =
    families.length > 0 && families.every((f) => f.blockInternal);
  const activeBlockedCount = families.filter((f) => f.blockInternal).length;

  return (
    <section className="rounded-3xl bg-white border border-[#e6ddd0] shadow-[0_8px_30px_rgba(19,60,46,0.05)] p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#133c2e]/10 text-[#133c2e] flex items-center justify-center font-serif font-bold text-lg">
            2
          </div>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
              Familias y restricciones{" "}
              <span className="font-sans text-xs font-medium text-stone-400 uppercase tracking-wider ml-1">
                Opcional
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Agrupa participantes por familia y bloquea con un clic que se
              regalen entre sí
            </p>
          </div>
        </div>

        {families.length >= 2 && (
          <button
            type="button"
            onClick={() => onSetAllFamiliesBlock(!allBlocked)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#133c2e]/25 bg-[#faf7f2] hover:bg-emerald-950/5 text-[#133c2e] text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
          >
            {allBlocked ? (
              <>
                <ShieldOff className="w-3.5 h-3.5" />
                Desactivar todas ({activeBlockedCount})
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                Restringir todas las familias
              </>
            )}
          </button>
        )}
      </div>

      {/* Create family form */}
      <form
        onSubmit={handleCreateSubmit}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <div className="flex-1 flex items-center rounded-xl bg-[#faf7f2] border border-[#dfd5c5] pr-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#133c2e]/25 focus-within:border-[#133c2e]">
          <input
            type="text"
            value={newFamilyName}
            onChange={(e) => setNewFamilyName(e.target.value)}
            placeholder="Nombre de la familia (ej. Familia García 🏠, Primos 🎄...)"
            className="w-full bg-transparent px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
          />
          <EmojiPickerButton
            onSelect={(emoji) =>
              setNewFamilyName((prev) => appendEmoji(prev, emoji))
            }
            ariaLabel="Añadir emoji al nombre de la familia"
          />
        </div>
        <button
          type="submit"
          disabled={!newFamilyName.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#133c2e] hover:bg-[#1b523f] disabled:opacity-40 text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4" />
          Crear familia
        </button>
      </form>

      {/* Family cards */}
      {families.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8cbb8] bg-[#fcfaf6] py-7 px-5 text-center">
          <Home className="w-7 h-7 text-stone-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-stone-700">
            Crea familias para evitar regalos dentro del mismo núcleo familiar
          </p>
          <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
            Por ejemplo: crea «Familia García» y «Familia López», mete a sus
            miembros y activa la restricción de cada familia sin tener que crear
            reglas persona por persona.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {families.map((fam) => {
              const style =
                FAMILY_COLOR_STYLES[fam.color] || FAMILY_COLOR_STYLES.emerald;
              const members = participants.filter((p) => p.familyId === fam.id);
              const otherAssigned = participants.filter(
                (p) => p.familyId && p.familyId !== fam.id
              );
              const tooLarge =
                fam.blockInternal &&
                participants.length >= 3 &&
                members.length > Math.floor(participants.length / 2);

              return (
                <div
                  key={fam.id}
                  className={`rounded-2xl border ${style.border} ${style.bg} p-4 flex flex-col justify-between gap-3.5`}
                >
                  <div className="space-y-3">
                    {/* Family card top row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <span
                          className={`w-3 h-3 rounded-full shrink-0 ${style.dot}`}
                        />
                        <input
                          type="text"
                          value={fam.name}
                          onChange={(e) =>
                            onRenameFamily(fam.id, e.target.value)
                          }
                          aria-label={`Nombre de ${fam.name}`}
                          className="w-full min-w-0 bg-transparent font-serif font-bold text-base text-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#133c2e] rounded-lg px-1.5 py-0.5 truncate"
                        />
                        <EmojiPickerButton
                          compact
                          align="left"
                          onSelect={(emoji) =>
                            onRenameFamily(fam.id, appendEmoji(fam.name, emoji))
                          }
                          ariaLabel={`Añadir emoji a ${fam.name}`}
                        />
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}
                        >
                          {members.length}{" "}
                          {members.length === 1 ? "miembro" : "miembros"}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteFamily(fam.id)}
                          aria-label={`Eliminar ${fam.name}`}
                          className="p-1 rounded-lg text-stone-400 hover:text-red-700 hover:bg-white/80 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Family restriction toggle */}
                    <button
                      type="button"
                      onClick={() => onToggleFamilyBlock(fam.id)}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold border transition-all cursor-pointer ${
                        fam.blockInternal
                          ? "bg-[#133c2e] text-white border-[#133c2e] shadow-xs"
                          : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-left">
                        {fam.blockInternal ? (
                          <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : (
                          <ShieldOff className="w-4 h-4 text-stone-400 shrink-0" />
                        )}
                        {fam.blockInternal
                          ? "Restricción activa: no se regalan entre sí"
                          : "Sin restricción interna (pueden tocarse)"}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                          fam.blockInternal
                            ? "bg-white/15 text-amber-100"
                            : "bg-stone-100 text-stone-500"
                        }`}
                      >
                        {fam.blockInternal ? "ON" : "OFF"}
                      </span>
                    </button>

                    {/* Too large warning */}
                    {tooLarge && (
                      <div className="rounded-xl bg-amber-100/90 border border-amber-300 px-3 py-2 text-[11px] text-amber-950 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          Tiene {members.length} de {participants.length}{" "}
                          participantes. Para bloquearla, no puede superar la
                          mitad del grupo ({Math.floor(participants.length / 2)}
                          ).
                        </span>
                      </div>
                    )}

                    {/* Member chips */}
                    {members.length === 0 ? (
                      <p className="text-xs text-stone-500 italic py-1">
                        Aún no hay nadie en esta familia. Añade miembros abajo o
                        desde la lista de participantes.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {members.map((m) => (
                          <span
                            key={m.id}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${style.chip}`}
                          >
                            <span>{m.name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                onAssignParticipantFamily(m.id, null)
                              }
                              aria-label={`Quitar a ${m.name} de ${fam.name}`}
                              className="text-stone-400 hover:text-red-700 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick add member selector */}
                  {participants.length > 0 &&
                    (unassignedParticipants.length > 0 ||
                      otherAssigned.length > 0) && (
                      <div className="pt-1 flex items-center gap-2">
                        <UserPlus className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              onAssignParticipantFamily(e.target.value, fam.id);
                            }
                          }}
                          aria-label={`Añadir miembro a ${fam.name}`}
                          className="w-full rounded-lg bg-white border border-[#dfd5c5] px-2.5 py-1.5 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
                        >
                          <option value="">
                            + Añadir miembro a {fam.name}...
                          </option>
                          {unassignedParticipants.length > 0 && (
                            <optgroup label="Sin familia asignada">
                              {unassignedParticipants.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {otherAssigned.length > 0 && (
                            <optgroup label="Mover desde otra familia">
                              {otherAssigned.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (
                                  {familyNameMap.get(p.familyId || "") ||
                                    "otra"}
                                  )
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>
                      </div>
                    )}
                </div>
              );
            })}
          </div>

          {unassignedParticipants.length > 0 && (
            <p className="text-xs text-stone-500">
              Participantes sin familia ({unassignedParticipants.length}):{" "}
              <span className="text-stone-700 font-medium">
                {unassignedParticipants.map((p) => p.name).join(", ")}
              </span>
            </p>
          )}
        </div>
      )}

      {/* Individual extra exclusions (collapsible) */}
      <div className="border-t border-[#efe7db] pt-4">
        <button
          type="button"
          onClick={() => setShowIndividualExclusions((v) => !v)}
          className="text-xs font-semibold text-stone-600 hover:text-[#133c2e] flex items-center gap-1.5 cursor-pointer"
        >
          <Ban className="w-3.5 h-3.5 text-red-700" />
          {showIndividualExclusions
            ? "Ocultar exclusiones individuales extra"
            : `¿Necesitas alguna exclusión suelta entre dos personas concretas?${
                exclusions.length > 0 ? ` (${exclusions.length} activa/s)` : ""
              } →`}
        </button>

        {(showIndividualExclusions || exclusions.length > 0) && (
          <div className="mt-4 space-y-3">
            {showIndividualExclusions && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <select
                    value={exFrom}
                    onChange={(e) => setExFrom(e.target.value)}
                    disabled={participants.length < 2}
                    className="sm:col-span-4 rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2 text-sm text-stone-900 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
                  >
                    <option value="">Selecciona persona...</option>
                    {participants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  <div className="sm:col-span-2 text-center text-xs font-semibold text-stone-500">
                    no regala a
                  </div>

                  <select
                    value={exTo}
                    onChange={(e) => setExTo(e.target.value)}
                    disabled={participants.length < 2}
                    className="sm:col-span-4 rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2 text-sm text-stone-900 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
                  >
                    <option value="">Selecciona persona...</option>
                    {participants
                      .filter((p) => p.id !== exFrom)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleAddExclusionClick}
                    disabled={!exFrom || !exTo || exFrom === exTo}
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl border border-[#133c2e] text-[#133c2e] hover:bg-[#133c2e] hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#133c2e] text-sm font-semibold px-3 py-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Regla
                  </button>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-stone-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={exMutual}
                    onChange={(e) => setExMutual(e.target.checked)}
                    className="rounded border-stone-300 text-[#133c2e] focus:ring-[#133c2e]"
                  />
                  Exclusión mutua (tampoco pueden regalarse al revés)
                </label>
              </>
            )}

            {exclusions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {exclusions.map((ex) => {
                  const from = participantMap.get(ex.fromId);
                  const to = participantMap.get(ex.toId);
                  if (!from || !to) return null;
                  return (
                    <span
                      key={ex.id}
                      className="inline-flex items-center gap-2 rounded-full bg-red-50 border border-red-200/80 px-3.5 py-1.5 text-xs font-medium text-red-900"
                    >
                      <span>
                        {from.name} {ex.mutual ? "⇄" : "→"} {to.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveExclusion(ex.id)}
                        className="text-red-500 hover:text-red-800 cursor-pointer"
                        aria-label="Eliminar exclusión"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
