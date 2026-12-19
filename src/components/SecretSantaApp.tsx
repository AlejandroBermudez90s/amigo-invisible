"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  EyeOff,
  Gift,
  KeyRound,
  Loader2,
  Mail,
  MailCheck,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import { DEFAULT_EMAIL_TEMPLATES } from "@/lib/email-defaults";
import { parseBulkParticipants } from "@/lib/parse-participants";
import { EmailEditorPreview } from "@/components/EmailEditorPreview";
import { EmojiPickerButton } from "@/components/EmojiPickerButton";
import {
  FAMILY_COLOR_ORDER,
  FAMILY_COLOR_STYLES,
  FamilyManager,
} from "@/components/FamilyManager";
import type {
  DeliveryMode,
  EmailTemplate,
  EventDetails,
  Exclusion,
  FamilyGroup,
  Participant,
} from "@/lib/types";

interface ServerConfig {
  smtpConfigured: boolean;
  provider?: "resend" | "gmail" | "none";
  requiresPassword: boolean;
  senderEmailHint: string | null;
}

interface DrawResult {
  ok: boolean;
  total: number;
  sentCount: number;
  failed: { name: string; email: string }[];
  mode: DeliveryMode;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DRAFT_STORAGE_KEY = "amigo-invisible:draft:v1";

interface SavedDraft {
  participants: Participant[];
  families: FamilyGroup[];
  exclusions: Exclusion[];
  event: EventDetails;
  mode: DeliveryMode;
  emailTemplate: EmailTemplate;
}

const DEFAULT_EVENT: EventDetails = {
  title: "Amigo Invisible 2026",
  budget: "20 €",
  eventDate: "",
  location: "",
  customMessage: "",
};

function appendEmoji(text: string, emoji: string): string {
  const trimmed = text.trimEnd();
  return trimmed ? `${trimmed} ${emoji}` : emoji;
}

export function SecretSantaApp({
  initialConfig,
}: {
  initialConfig: ServerConfig;
}) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newFamilyId, setNewFamilyId] = useState<string>("");
  const [addError, setAddError] = useState<string | null>(null);

  // Bulk import
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkFeedback, setBulkFeedback] = useState<string | null>(null);

  // Families & individual exclusions
  const [families, setFamilies] = useState<FamilyGroup[]>([]);
  const [exclusions, setExclusions] = useState<Exclusion[]>([]);

  // Event details
  const [event, setEvent] = useState<EventDetails>(DEFAULT_EVENT);

  // Delivery mode, editable email template & organizer auth
  const [mode, setMode] = useState<DeliveryMode>("secret-link");
  const [emailTemplate, setEmailTemplate] = useState<EmailTemplate>(
    DEFAULT_EMAIL_TEMPLATES["secret-link"]
  );
  const [organizerPassword, setOrganizerPassword] = useState("");

  // Local draft persistence
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedDraft>;
        if (Array.isArray(parsed.participants)) {
          setParticipants(parsed.participants);
        }
        if (Array.isArray(parsed.families)) {
          setFamilies(parsed.families);
        }
        if (Array.isArray(parsed.exclusions)) {
          setExclusions(parsed.exclusions);
        }
        if (parsed.event && typeof parsed.event === "object") {
          setEvent({ ...DEFAULT_EVENT, ...parsed.event });
        }
        const savedMode: DeliveryMode =
          parsed.mode === "direct" ? "direct" : "secret-link";
        setMode(savedMode);
        if (parsed.emailTemplate && typeof parsed.emailTemplate === "object") {
          setEmailTemplate({
            ...DEFAULT_EMAIL_TEMPLATES[savedMode],
            ...parsed.emailTemplate,
          });
        } else {
          setEmailTemplate(DEFAULT_EMAIL_TEMPLATES[savedMode]);
        }
      }
    } catch {
      // Ignore malformed localStorage drafts
    } finally {
      setDraftHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!draftHydrated) return;
    try {
      const draft: SavedDraft = {
        participants,
        families,
        exclusions,
        event,
        mode,
        emailTemplate,
      };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota/private-mode storage errors
    }
  }, [
    draftHydrated,
    participants,
    families,
    exclusions,
    event,
    mode,
    emailTemplate,
  ]);

  function handleExportBackup() {
    const draft: SavedDraft = {
      participants,
      families,
      exclusions,
      event,
      mode,
      emailTemplate,
    };
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "amigo-invisible-copia.json";
    link.click();
    URL.revokeObjectURL(url);
    setDraftNotice("Copia descargada en amigo-invisible-copia.json.");
  }

  function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "")) as Partial<SavedDraft>;
        if (!Array.isArray(parsed.participants)) {
          setDraftNotice("El archivo no parece una copia válida.");
          return;
        }
        setParticipants(parsed.participants);
        setFamilies(Array.isArray(parsed.families) ? parsed.families : []);
        setExclusions(Array.isArray(parsed.exclusions) ? parsed.exclusions : []);
        if (parsed.event && typeof parsed.event === "object") {
          setEvent({ ...DEFAULT_EVENT, ...parsed.event });
        }
        const importedMode: DeliveryMode =
          parsed.mode === "direct" ? "direct" : "secret-link";
        setMode(importedMode);
        if (parsed.emailTemplate && typeof parsed.emailTemplate === "object") {
          setEmailTemplate({
            ...DEFAULT_EMAIL_TEMPLATES[importedMode],
            ...parsed.emailTemplate,
          });
        }
        setDraftNotice(
          `Copia restaurada: ${parsed.participants.length} participante(s) y ${
            Array.isArray(parsed.families) ? parsed.families.length : 0
          } familia(s).`
        );
      } catch {
        setDraftNotice("No se pudo leer el archivo JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleClearDraft() {
    if (
      !window.confirm(
        "¿Seguro que quieres borrar todos los participantes, familias y restricciones del borrador?"
      )
    ) {
      return;
    }
    setParticipants([]);
    setFamilies([]);
    setExclusions([]);
    setEvent(DEFAULT_EVENT);
    setMode("secret-link");
    setEmailTemplate(DEFAULT_EMAIL_TEMPLATES["secret-link"]);
    setNewFamilyId("");
    setDraftNotice("Borrador limpiado.");
  }

  function handleModeChange(nextMode: DeliveryMode) {
    if (nextMode === mode) return;
    const prevDefaults = DEFAULT_EMAIL_TEMPLATES[mode];
    const nextDefaults = DEFAULT_EMAIL_TEMPLATES[nextMode];

    setEmailTemplate((current) => ({
      subject:
        current.subject === prevDefaults.subject
          ? nextDefaults.subject
          : current.subject,
      subtitle:
        current.subtitle === prevDefaults.subtitle
          ? nextDefaults.subtitle
          : current.subtitle,
      greeting:
        current.greeting === prevDefaults.greeting
          ? nextDefaults.greeting
          : current.greeting,
      intro:
        current.intro === prevDefaults.intro
          ? nextDefaults.intro
          : current.intro,
      buttonText:
        current.buttonText === prevDefaults.buttonText
          ? nextDefaults.buttonText
          : current.buttonText,
      footer:
        current.footer === prevDefaults.footer
          ? nextDefaults.footer
          : current.footer,
    }));
    setMode(nextMode);
  }

  // Test email
  const [showTestEmail, setShowTestEmail] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState("");
  const [testLoading, setTestLoading] = useState(false);
  const [testMessage, setTestMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Draw modal & submission
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawError, setDrawError] = useState<string | null>(null);
  const [drawResult, setDrawResult] = useState<DrawResult | null>(null);

  const familyMap = useMemo(() => {
    const map = new Map<string, FamilyGroup>();
    for (const f of families) map.set(f.id, f);
    return map;
  }, [families]);

  const activeRestrictedFamiliesCount = useMemo(
    () =>
      families.filter(
        (f) =>
          f.blockInternal &&
          participants.filter((p) => p.familyId === f.id).length >= 2
      ).length,
    [families, participants]
  );

  const validationIssues = useMemo(() => {
    const issues: string[] = [];
    if (participants.length < 3) {
      issues.push("Añade al menos 3 participantes.");
    }
    const emails = new Set<string>();
    for (const p of participants) {
      const cleanEmail = p.email.trim().toLowerCase();
      if (!p.name.trim()) {
        issues.push(`Falta el nombre para ${cleanEmail || "un participante"}.`);
      }
      if (!EMAIL_REGEX.test(cleanEmail)) {
        issues.push(`El correo "${p.email}" no es válido.`);
      }
      if (emails.has(cleanEmail)) {
        issues.push(`Correo duplicado: ${cleanEmail}`);
      }
      emails.add(cleanEmail);
    }
    if (participants.length >= 3) {
      for (const fam of families) {
        if (!fam.blockInternal) continue;
        const count = participants.filter((p) => p.familyId === fam.id).length;
        if (count > Math.floor(participants.length / 2)) {
          issues.push(
            `La familia «${fam.name}» tiene ${count} de ${participants.length} participantes y supera la mitad del grupo.`
          );
        }
      }
    }
    if (initialConfig.requiresPassword && !organizerPassword.trim()) {
      issues.push("Introduce la contraseña de organizador.");
    }
    return issues;
  }, [participants, families, initialConfig.requiresPassword, organizerPassword]);

  function handleAddParticipant(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);

    const name = newName.trim();
    const email = newEmail.trim().toLowerCase();

    if (!name) {
      setAddError("Escribe el nombre del participante.");
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setAddError("Escribe un correo electrónico válido.");
      return;
    }
    if (participants.some((p) => p.email.toLowerCase() === email)) {
      setAddError("Ese correo ya está en la lista.");
      return;
    }

    setParticipants((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name,
        email,
        familyId: newFamilyId || null,
      },
    ]);
    setNewName("");
    setNewEmail("");
  }

  function handleBulkImport() {
    const existing = new Set(participants.map((p) => p.email.toLowerCase()));
    const { added, skippedDuplicates, invalidLines } = parseBulkParticipants(
      bulkText,
      existing
    );

    if (added.length > 0) {
      setParticipants((prev) => [...prev, ...added]);
      setBulkText("");
    }

    const parts: string[] = [];
    if (added.length > 0) {
      parts.push(
        `Se ${added.length === 1 ? "añadió" : "añadieron"} ${added.length} participante${added.length === 1 ? "" : "s"}.`
      );
    } else {
      parts.push("No se encontró ningún correo nuevo válido.");
    }
    if (skippedDuplicates > 0) {
      parts.push(`${skippedDuplicates} repetido(s) omitido(s).`);
    }
    if (invalidLines > 0) {
      parts.push(`${invalidLines} línea(s) sin correo válido.`);
    }

    setBulkFeedback(parts.join(" "));
  }

  function handleUpdateParticipant(
    id: string,
    field: "name" | "email",
    value: string
  ) {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  }

  function handleRemoveParticipant(id: string) {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setExclusions((prev) =>
      prev.filter((ex) => ex.fromId !== id && ex.toId !== id)
    );
  }

  function handleCreateFamily(name: string) {
    const nextColor =
      FAMILY_COLOR_ORDER[families.length % FAMILY_COLOR_ORDER.length];
    setFamilies((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name,
        color: nextColor,
        blockInternal: true,
      },
    ]);
  }

  function handleRenameFamily(id: string, name: string) {
    setFamilies((prev) =>
      prev.map((f) => (f.id === id ? { ...f, name } : f))
    );
  }

  function handleToggleFamilyBlock(id: string) {
    setFamilies((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, blockInternal: !f.blockInternal } : f
      )
    );
  }

  function handleSetAllFamiliesBlock(blocked: boolean) {
    setFamilies((prev) => prev.map((f) => ({ ...f, blockInternal: blocked })));
  }

  function handleDeleteFamily(id: string) {
    setFamilies((prev) => prev.filter((f) => f.id !== id));
    setParticipants((prev) =>
      prev.map((p) => (p.familyId === id ? { ...p, familyId: null } : p))
    );
    if (newFamilyId === id) setNewFamilyId("");
  }

  function handleAssignParticipantFamily(
    participantId: string,
    familyId: string | null
  ) {
    setParticipants((prev) =>
      prev.map((p) => (p.id === participantId ? { ...p, familyId } : p))
    );
  }

  function handleAddExclusion(fromId: string, toId: string, mutual: boolean) {
    if (!fromId || !toId || fromId === toId) return;
    const exists = exclusions.some(
      (ex) =>
        (ex.fromId === fromId && ex.toId === toId) ||
        (ex.mutual && ex.fromId === toId && ex.toId === fromId)
    );
    if (exists) return;

    setExclusions((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        fromId,
        toId,
        mutual,
      },
    ]);
  }

  function handleRemoveExclusion(id: string) {
    setExclusions((prev) => prev.filter((ex) => ex.id !== id));
  }

  async function handleSendTestEmail(e: React.FormEvent) {
    e.preventDefault();
    setTestLoading(true);
    setTestMessage(null);

    try {
      const res = await fetch("/api/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmailAddress,
          organizerPassword,
          mode,
          event,
          emailTemplate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTestMessage({
          type: "error",
          text: data.error || "No se pudo enviar el correo de prueba.",
        });
      } else {
        setTestMessage({
          type: "success",
          text: data.message || "Correo de prueba enviado correctamente.",
        });
      }
    } catch {
      setTestMessage({
        type: "error",
        text: "Error de red al intentar enviar el correo de prueba.",
      });
    } finally {
      setTestLoading(false);
    }
  }

  async function handleConfirmDraw() {
    setIsDrawing(true);
    setDrawError(null);

    try {
      const res = await fetch("/api/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participants,
          exclusions,
          families,
          event,
          mode,
          emailTemplate,
          organizerPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setDrawError(data.error || "No se pudo completar el sorteo.");
        setShowConfirmModal(false);
        return;
      }

      setDrawResult(data as DrawResult);
      setShowConfirmModal(false);
    } catch {
      setDrawError("Error de conexión al ejecutar el sorteo.");
      setShowConfirmModal(false);
    } finally {
      setIsDrawing(false);
    }
  }

  if (drawResult) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
        <div className="rounded-3xl bg-white border border-[#e6ddd0] shadow-[0_20px_50px_rgba(19,60,46,0.08)] overflow-hidden">
          <div className="bg-gradient-to-br from-[#133c2e] to-[#1d5a45] px-8 py-10 text-center text-white">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9 text-amber-200" />
            </div>
            <h1 className="font-serif text-3xl font-bold mb-2">
              {drawResult.ok
                ? "¡Sorteo enviado en secreto!"
                : "Sorteo enviado parcialmente"}
            </h1>
            <p className="text-emerald-100/90 text-sm sm:text-base max-w-md mx-auto">
              Se han enviado{" "}
              <strong className="text-white">
                {drawResult.sentCount} de {drawResult.total}
              </strong>{" "}
              correos electrónicos. Ningún emparejamiento se ha guardado ni se
              muestra aquí.
            </p>
          </div>

          <div className="p-8 space-y-6">
            <div className="rounded-2xl bg-[#faf7f2] border border-[#ece3d5] p-5 flex items-start gap-3.5">
              <EyeOff className="w-5 h-5 text-emerald-800 mt-0.5 shrink-0" />
              <div className="text-sm text-stone-700 leading-relaxed">
                <strong className="text-stone-900 block mb-0.5">
                  Cero spoilers garantizado
                </strong>
                {drawResult.mode === "secret-link"
                  ? "Cada correo lleva un enlace cifrado a su sobre secreto: incluso si alguien entrara a la carpeta Enviados del Gmail secundario, no vería ningún nombre."
                  : "Los correos han salido desde el Gmail secundario. Recuerda no abrir la carpeta Enviados de esa cuenta para mantener la sorpresa."}
              </div>
            </div>

            {drawResult.failed.length > 0 && (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-5">
                <div className="flex items-center gap-2 text-red-800 font-semibold text-sm mb-2">
                  <AlertCircle className="w-4 h-4" />
                  No se pudo entregar a estos correos:
                </div>
                <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
                  {drawResult.failed.map((f) => (
                    <li key={f.email}>
                      {f.name} ({f.email})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setDrawResult(null)}
                className="inline-flex items-center gap-2 rounded-full bg-[#133c2e] hover:bg-[#1b523f] text-white font-semibold text-sm px-6 py-3 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Organizar otro sorteo
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Hero Header */}
      <header className="text-center mb-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#133c2e] text-amber-100 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase mb-4 shadow-sm">
          <Gift className="w-3.5 h-3.5 text-amber-300" />
          Sorteo automático · 100% a ciegas
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#133c2e] tracking-tight mb-3">
          Amigo Invisible
        </h1>
        <p className="text-stone-600 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
          Pega la lista de correos, añade las exclusiones si hace falta y deja
          que el servidor envíe los sobres en secreto. Ni tú sabrás quién le ha
          tocado a quién.
        </p>

        {/* Connection status pill */}
        <div className="mt-5 flex justify-center">
          {initialConfig.smtpConfigured ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs sm:text-sm text-emerald-900 font-medium">
              <MailCheck className="w-4 h-4 text-emerald-700" />
              {initialConfig.provider === "resend"
                ? "Envío autenticado (Resend):"
                : "Gmail secundario conectado:"}{" "}
              <span className="font-mono text-xs bg-white/80 px-2 py-0.5 rounded-full border border-emerald-200/80">
                {initialConfig.senderEmailHint}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-300/80 px-4 py-2.5 text-xs sm:text-sm text-amber-950 max-w-lg text-left">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Pendiente de configurar Gmail:</strong> añade{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">
                  GMAIL_USER
                </code>{" "}
                y{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">
                  GMAIL_APP_PASSWORD
                </code>{" "}
                en Vercel (o en <code className="font-mono text-xs">.env.local</code>) para poder enviar correos.
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="space-y-6">
        {/* Auto-save & backup bar */}
        <div className="rounded-2xl bg-white/80 border border-[#e6ddd0] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="inline-flex items-center gap-2 text-stone-600">
            <Save className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              <strong>Guardado automático activo:</strong> tus participantes,
              familias y textos no se pierden al recargar.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={importFileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleExportBackup}
              disabled={participants.length === 0 && families.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd5c5] bg-[#faf7f2] hover:bg-stone-100 disabled:opacity-40 text-stone-700 font-semibold px-3 py-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Guardar copia
            </button>
            <button
              type="button"
              onClick={() => importFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd5c5] bg-[#faf7f2] hover:bg-stone-100 text-stone-700 font-semibold px-3 py-1.5 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Cargar copia
            </button>
            {(participants.length > 0 || families.length > 0) && (
              <button
                type="button"
                onClick={handleClearDraft}
                className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-800 font-semibold px-3 py-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar todo
              </button>
            )}
          </div>
          {draftNotice && (
            <div className="w-full text-[11px] font-medium text-emerald-800">
              {draftNotice}
            </div>
          )}
        </div>

        {/* STEP 1: PARTICIPANTS */}
        <section className="rounded-3xl bg-white border border-[#e6ddd0] shadow-[0_8px_30px_rgba(19,60,46,0.05)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#133c2e]/10 text-[#133c2e] flex items-center justify-center font-serif font-bold text-lg">
                1
              </div>
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                  Participantes
                </h2>
                <p className="text-xs sm:text-sm text-stone-500">
                  Mínimo 3 personas · {participants.length}{" "}
                  {participants.length === 1 ? "añadida" : "añadidas"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowBulkImport((v) => !v);
                setBulkFeedback(null);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#133c2e]/25 bg-[#faf7f2] hover:bg-emerald-950/5 text-[#133c2e] text-xs sm:text-sm font-semibold px-4 py-2 transition-colors cursor-pointer"
            >
              <ClipboardPaste className="w-4 h-4" />
              {showBulkImport ? "Ocultar importador" : "Pegar lista de correos"}
            </button>
          </div>

          {/* Bulk import box */}
          {showBulkImport && (
            <div className="mb-6 rounded-2xl bg-[#faf7f2] border border-[#e6ddd0] p-4 sm:p-5 space-y-3">
              <div className="text-sm font-semibold text-stone-800">
                Pega tu lista de golpe (uno por línea o separados por comas)
              </div>
              <p className="text-xs text-stone-500">
                Acepta formatos como{" "}
                <code className="bg-white px-1.5 py-0.5 rounded border border-stone-200">
                  Ana García, ana@gmail.com
                </code>
                ,{" "}
                <code className="bg-white px-1.5 py-0.5 rounded border border-stone-200">
                  Carlos &lt;carlos@gmail.com&gt;
                </code>{" "}
                o solo{" "}
                <code className="bg-white px-1.5 py-0.5 rounded border border-stone-200">
                  marta@gmail.com
                </code>{" "}
                (el nombre se rellena solo y puedes editarlo después).
              </p>
              <textarea
                rows={5}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={`Ana García, ana@gmail.com\nCarlos López, carlos@gmail.com\nmarta.ruiz@gmail.com`}
                className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#133c2e]/30 focus:border-[#133c2e]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBulkImport}
                  disabled={!bulkText.trim()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#133c2e] hover:bg-[#1b523f] disabled:opacity-40 text-white text-sm font-semibold px-5 py-2 transition-colors cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  Importar a la lista
                </button>
                {bulkFeedback && (
                  <span className="text-xs font-medium text-emerald-900">
                    {bulkFeedback}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Add single participant */}
          <form
            onSubmit={handleAddParticipant}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4"
          >
            <div
              className={`${
                families.length > 0 ? "sm:col-span-4" : "sm:col-span-5"
              } flex items-center rounded-xl bg-[#faf7f2] border border-[#dfd5c5] pr-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#133c2e]/25 focus-within:border-[#133c2e]`}
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nombre (ej. Ana 🎄)"
                className="w-full bg-transparent px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              <EmojiPickerButton
                onSelect={(emoji) => setNewName((prev) => appendEmoji(prev, emoji))}
                ariaLabel="Añadir emoji al nombre"
              />
            </div>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Correo electrónico"
              className={`${
                families.length > 0 ? "sm:col-span-4" : "sm:col-span-5"
              } rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25 focus:border-[#133c2e]`}
            />
            {families.length > 0 && (
              <select
                value={newFamilyId}
                onChange={(e) => setNewFamilyId(e.target.value)}
                aria-label="Familia del nuevo participante"
                className="sm:col-span-2 rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3 py-2.5 text-xs sm:text-sm text-stone-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              >
                <option value="">Sin familia</option>
                {families.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#133c2e] hover:bg-[#1b523f] text-white text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Añadir
            </button>
          </form>

          {addError && (
            <p className="text-xs font-medium text-red-700 mb-4">{addError}</p>
          )}

          {/* Participant list */}
          {participants.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d8cbb8] bg-[#fcfaf6] py-10 px-4 text-center">
              <Users className="w-8 h-8 text-stone-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-600">
                Todavía no hay participantes
              </p>
              <p className="text-xs text-stone-400 mt-1">
                Añádelos arriba o usa «Pegar lista de correos» para importarlos
                todos de golpe.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {participants.map((p, idx) => {
                const fam = p.familyId ? familyMap.get(p.familyId) : undefined;
                const famStyle = fam
                  ? FAMILY_COLOR_STYLES[fam.color]
                  : undefined;

                return (
                  <div
                    key={p.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl bg-[#faf7f2] border border-[#ece3d5] px-3 py-2"
                  >
                    <div
                      className={`${
                        families.length > 0 ? "sm:col-span-4" : "sm:col-span-5"
                      } flex items-center gap-1.5`}
                    >
                      <span className="w-6 h-6 rounded-full bg-[#133c2e]/10 text-[#133c2e] text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) =>
                          handleUpdateParticipant(p.id, "name", e.target.value)
                        }
                        aria-label={`Nombre del participante ${idx + 1}`}
                        className="w-full min-w-0 bg-transparent text-sm font-medium text-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#133c2e] rounded-lg px-2 py-1"
                      />
                      <EmojiPickerButton
                        compact
                        align="left"
                        onSelect={(emoji) =>
                          handleUpdateParticipant(
                            p.id,
                            "name",
                            appendEmoji(p.name, emoji)
                          )
                        }
                        ariaLabel={`Añadir emoji al nombre de ${p.name}`}
                      />
                    </div>
                    <div
                      className={
                        families.length > 0 ? "sm:col-span-4" : "sm:col-span-6"
                      }
                    >
                      <input
                        type="email"
                        value={p.email}
                        onChange={(e) =>
                          handleUpdateParticipant(p.id, "email", e.target.value)
                        }
                        aria-label={`Correo de ${p.name}`}
                        className="w-full bg-transparent text-sm text-stone-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#133c2e] rounded-lg px-2 py-1"
                      />
                    </div>
                    {families.length > 0 && (
                      <div className="sm:col-span-3 flex items-center gap-1.5">
                        {famStyle && (
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${famStyle.dot}`}
                          />
                        )}
                        <select
                          value={p.familyId || ""}
                          onChange={(e) =>
                            handleAssignParticipantFamily(
                              p.id,
                              e.target.value || null
                            )
                          }
                          aria-label={`Familia de ${p.name}`}
                          className="w-full rounded-lg bg-white border border-[#dfd5c5] px-2 py-1 text-xs text-stone-700 focus:outline-none focus:ring-1 focus:ring-[#133c2e]"
                        >
                          <option value="">Sin familia</option>
                          {families.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveParticipant(p.id)}
                        aria-label={`Eliminar a ${p.name}`}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* STEP 2: FAMILIES & RESTRICTIONS */}
        <FamilyManager
          participants={participants}
          families={families}
          exclusions={exclusions}
          onCreateFamily={handleCreateFamily}
          onRenameFamily={handleRenameFamily}
          onToggleFamilyBlock={handleToggleFamilyBlock}
          onSetAllFamiliesBlock={handleSetAllFamiliesBlock}
          onDeleteFamily={handleDeleteFamily}
          onAssignParticipantFamily={handleAssignParticipantFamily}
          onAddExclusion={handleAddExclusion}
          onRemoveExclusion={handleRemoveExclusion}
        />

        {/* STEP 3: EVENT DETAILS & PRIVACY */}
        <section className="rounded-3xl bg-white border border-[#e6ddd0] shadow-[0_8px_30px_rgba(19,60,46,0.05)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#133c2e]/10 text-[#133c2e] flex items-center justify-center font-serif font-bold text-lg">
              3
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                Detalles del correo y privacidad
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                Personaliza la invitación y elige cómo proteger el secreto
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Nombre del evento
              </label>
              <div className="flex items-center rounded-xl bg-[#faf7f2] border border-[#dfd5c5] pr-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#133c2e]/25">
                <input
                  type="text"
                  value={event.title}
                  onChange={(e) =>
                    setEvent((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Amigo Invisible 2026 🎄"
                  className="w-full bg-transparent px-4 py-2.5 text-sm text-stone-900 focus:outline-none"
                />
                <EmojiPickerButton
                  onSelect={(emoji) =>
                    setEvent((prev) => ({
                      ...prev,
                      title: appendEmoji(prev.title, emoji),
                    }))
                  }
                  ariaLabel="Añadir emoji al nombre del evento"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Presupuesto máximo
              </label>
              <input
                type="text"
                value={event.budget}
                onChange={(e) =>
                  setEvent((prev) => ({ ...prev, budget: e.target.value }))
                }
                placeholder="ej. 20 €"
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-4 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Fecha del intercambio (opcional)
              </label>
              <input
                type="text"
                value={event.eventDate}
                onChange={(e) =>
                  setEvent((prev) => ({ ...prev, eventDate: e.target.value }))
                }
                placeholder="ej. 24 de diciembre a las 21:00"
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-4 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Lugar (opcional)
              </label>
              <input
                type="text"
                value={event.location}
                onChange={(e) =>
                  setEvent((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="ej. Casa de los abuelos"
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-4 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Mensaje adicional para todos (opcional)
              </label>
              <textarea
                rows={2}
                value={event.customMessage}
                onChange={(e) =>
                  setEvent((prev) => ({
                    ...prev,
                    customMessage: e.target.value,
                  }))
                }
                placeholder="ej. ¡Recordad envolver el regalo sin poner vuestro nombre!"
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-4 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>
          </div>

          {/* Delivery mode selector */}
          <div className="pt-2">
            <div className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-3">
              ¿Cómo quieres entregar el resultado?
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleModeChange("secret-link")}
                className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer ${
                  mode === "secret-link"
                    ? "border-[#133c2e] bg-emerald-950/[0.04]"
                    : "border-[#e6ddd0] bg-[#fcfaf6] hover:border-stone-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-stone-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-800" />
                    Sobre secreto cifrado
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wide bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full">
                    Recomendado
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  El correo lleva un botón con un enlace cifrado. Así, aunque
                  alguien entrara a la carpeta <strong>Enviados</strong> del
                  Gmail secundario, <strong>no vería los nombres</strong>.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleModeChange("direct")}
                className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer ${
                  mode === "direct"
                    ? "border-[#133c2e] bg-emerald-950/[0.04]"
                    : "border-[#e6ddd0] bg-[#fcfaf6] hover:border-stone-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-stone-900">
                    <Mail className="w-4 h-4 text-red-700" />
                    Nombre directo en el correo
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wide bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                    Menos spam
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  El nombre aparece directamente en el correo <strong>sin ningún enlace externo</strong> (llega mucho mejor a Recibidos en Gmail y Hotmail). Solo cierra sesión en el Gmail secundario.
                </p>
              </button>
            </div>
          </div>

          {/* Organizer password if required */}
          {initialConfig.requiresPassword && (
            <div className="rounded-2xl bg-[#faf7f2] border border-[#e6ddd0] p-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 mb-2">
                <KeyRound className="w-4 h-4 text-[#133c2e]" />
                Contraseña de organizador
              </label>
              <input
                type="password"
                value={organizerPassword}
                onChange={(e) => setOrganizerPassword(e.target.value)}
                placeholder="Introduce la contraseña configurada en Vercel"
                className="w-full rounded-xl bg-white border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>
          )}

          {/* Optional test email drawer */}
          <div className="border-t border-[#efe7db] pt-4">
            <button
              type="button"
              onClick={() => {
                setShowTestEmail((v) => !v);
                setTestMessage(null);
              }}
              className="text-xs font-semibold text-[#133c2e] hover:underline cursor-pointer"
            >
              {showTestEmail
                ? "Ocultar prueba de correo"
                : "¿Quieres enviarte este correo de ejemplo a tu email para probarlo? Enviar correo de prueba →"}
            </button>

            {showTestEmail && (
              <form
                onSubmit={handleSendTestEmail}
                className="mt-3 flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="email"
                  required
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="Tu correo personal para recibir la prueba"
                  className="flex-1 rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-4 py-2 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
                />
                <button
                  type="submit"
                  disabled={testLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-800 hover:bg-stone-900 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                >
                  {testLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  Enviar prueba
                </button>
              </form>
            )}

            {testMessage && (
              <p
                className={`mt-2 text-xs font-medium ${
                  testMessage.type === "success"
                    ? "text-emerald-800"
                    : "text-red-700"
                }`}
              >
                {testMessage.text}
              </p>
            )}
          </div>
        </section>

        {/* STEP 4: LIVE EMAIL EDITOR & PREVIEW */}
        <EmailEditorPreview
          mode={mode}
          event={event}
          template={emailTemplate}
          onChange={setEmailTemplate}
          onReset={() => setEmailTemplate(DEFAULT_EMAIL_TEMPLATES[mode])}
          sampleGiverName={participants[0]?.name.trim() || "Ana García"}
          sampleReceiverName={participants[1]?.name.trim() || "Carlos López"}
        />

        {/* Error banner */}
        {drawError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-4 flex items-start gap-3 text-sm text-red-900">
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <span>{drawError}</span>
          </div>
        )}

        {/* Submit CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl bg-[#133c2e] text-white p-6 sm:p-7 shadow-xl shadow-emerald-950/15">
          <div className="text-center sm:text-left">
            <div className="font-serif text-xl font-bold">
              ¿Todo listo para sortear?
            </div>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-0.5">
              {validationIssues.length === 0
                ? `${participants.length} participantes · ${activeRestrictedFamiliesCount} familia(s) restringida(s) · ${exclusions.length} exclusión(es) extra · Nadie verá los resultados.`
                : validationIssues[0]}
            </p>
          </div>

          <button
            type="button"
            disabled={
              validationIssues.length > 0 ||
              !initialConfig.smtpConfigured ||
              isDrawing
            }
            onClick={() => {
              setDrawError(null);
              setShowConfirmModal(true);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#b91c1c] hover:bg-[#991b1b] disabled:bg-stone-500/40 disabled:text-white/60 disabled:cursor-not-allowed text-white font-bold text-sm sm:text-base px-8 py-4 shadow-lg shadow-black/20 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Realizar sorteo y enviar correos
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#e6ddd0] p-6 sm:p-8 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#b91c1c] flex items-center justify-center mb-4">
              <Gift className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">
              ¿Confirmar el sorteo?
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed mb-4">
              Se enviará un correo automático a cada uno de los{" "}
              <strong className="text-stone-900">
                {participants.length} participantes
              </strong>{" "}
              con su asignación secreta (modo{" "}
              <strong className="text-stone-900">
                {mode === "secret-link" ? "Sobre secreto cifrado" : "Directo"}
              </strong>
              ).
            </p>
            <p className="text-xs text-stone-500 bg-[#faf7f2] border border-[#ece3d5] rounded-xl p-3 mb-6">
              Los emparejamientos se generan al vuelo y se descartan al
              instante. No se muestran en pantalla ni se guardan en ningún sitio.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDrawing}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isDrawing}
                onClick={handleConfirmDraw}
                className="inline-flex items-center gap-2 rounded-full bg-[#b91c1c] hover:bg-[#991b1b] disabled:opacity-60 text-white text-sm font-bold px-6 py-2.5 transition-colors cursor-pointer"
              >
                {isDrawing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Sí, lanzar sorteo
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
