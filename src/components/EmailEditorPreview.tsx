"use client";

import { useState } from "react";
import { Eye, Gift, Lock, Mail, RotateCcw, Sparkles } from "lucide-react";
import {
  DEFAULT_EMAIL_TEMPLATES,
  interpolateEmailText,
} from "@/lib/email-defaults";
import type { DeliveryMode, EmailTemplate, EventDetails } from "@/lib/types";

interface EmailEditorPreviewProps {
  mode: DeliveryMode;
  event: EventDetails;
  template: EmailTemplate;
  onChange: (next: EmailTemplate) => void;
  onReset: () => void;
  sampleGiverName: string;
  sampleReceiverName: string;
}

type PreviewStage = "email" | "envelope" | "revealed";

export function EmailEditorPreview({
  mode,
  event,
  template,
  onChange,
  onReset,
  sampleGiverName,
  sampleReceiverName,
}: EmailEditorPreviewProps) {
  const [previewStage, setPreviewStage] = useState<PreviewStage>("email");

  const effectiveStage: PreviewStage =
    mode === "direct" ? "email" : previewStage;

  const title = event.title.trim() || "Amigo Invisible";
  const vars = { nombre: sampleGiverName, evento: title };

  const renderedSubject = interpolateEmailText(
    template.subject || DEFAULT_EMAIL_TEMPLATES[mode].subject,
    vars
  );
  const renderedSubtitle = interpolateEmailText(
    template.subtitle || DEFAULT_EMAIL_TEMPLATES[mode].subtitle,
    vars
  );
  const renderedGreeting = interpolateEmailText(
    template.greeting || DEFAULT_EMAIL_TEMPLATES[mode].greeting,
    vars
  );
  const renderedIntro = interpolateEmailText(
    template.intro || DEFAULT_EMAIL_TEMPLATES[mode].intro,
    vars
  );
  const renderedButton = interpolateEmailText(
    template.buttonText || DEFAULT_EMAIL_TEMPLATES[mode].buttonText,
    vars
  );
  const renderedFooter = interpolateEmailText(
    template.footer || DEFAULT_EMAIL_TEMPLATES[mode].footer,
    vars
  );

  function updateField<K extends keyof EmailTemplate>(
    key: K,
    value: EmailTemplate[K]
  ) {
    onChange({ ...template, [key]: value });
  }

  return (
    <section className="rounded-3xl bg-white border border-[#e6ddd0] shadow-[0_8px_30px_rgba(19,60,46,0.05)] p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#133c2e]/10 text-[#133c2e] flex items-center justify-center font-serif font-bold text-lg">
            4
          </div>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
              Editor del correo y vista previa
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Edita cualquier texto y mira al instante cómo le llegará a cada
              participante
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd5c5] bg-[#faf7f2] hover:bg-stone-100 text-stone-700 text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restaurar textos
        </button>
      </div>

      {/* Variables helper */}
      <div className="rounded-2xl bg-[#faf7f2] border border-[#ece3d5] px-4 py-3 text-xs text-stone-600 flex flex-wrap items-center gap-2">
        <span className="font-semibold text-stone-800">
          Variables automáticas:
        </span>
        <code className="bg-white border border-[#dfd5c5] px-2 py-0.5 rounded-md font-mono text-[#133c2e]">
          {"{nombre}"}
        </code>
        <span>se cambia por el nombre de cada participante</span>
        <span className="text-stone-300">·</span>
        <code className="bg-white border border-[#dfd5c5] px-2 py-0.5 rounded-md font-mono text-[#133c2e]">
          {"{evento}"}
        </code>
        <span>se cambia por el nombre del evento</span>
      </div>

      {/* Two-column Editor + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Editor controls */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Asunto del correo
            </label>
            <input
              type="text"
              value={template.subject}
              onChange={(e) => updateField("subject", e.target.value)}
              className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Subtítulo de la cabecera
              </label>
              <input
                type="text"
                value={template.subtitle}
                onChange={(e) => updateField("subtitle", e.target.value)}
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Saludo inicial
              </label>
              <input
                type="text"
                value={template.greeting}
                onChange={(e) => updateField("greeting", e.target.value)}
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Texto principal del correo
            </label>
            <textarea
              rows={4}
              value={template.intro}
              onChange={(e) => updateField("intro", e.target.value)}
              className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2.5 text-sm text-stone-900 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
            />
          </div>

          {mode === "secret-link" && (
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Texto del botón secreto
              </label>
              <input
                type="text"
                value={template.buttonText}
                onChange={(e) => updateField("buttonText", e.target.value)}
                className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Texto de despedida (pie del correo)
            </label>
            <input
              type="text"
              value={template.footer}
              onChange={(e) => updateField("footer", e.target.value)}
              className="w-full rounded-xl bg-[#faf7f2] border border-[#dfd5c5] px-3.5 py-2.5 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#133c2e]/25"
            />
          </div>
        </div>

        {/* Right: Live Preview */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <Eye className="w-4 h-4 text-[#133c2e]" />
              Vista previa en vivo
            </div>

            {mode === "secret-link" && (
              <div className="inline-flex rounded-full bg-[#faf7f2] border border-[#e6ddd0] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setPreviewStage("email")}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    effectiveStage === "email"
                      ? "bg-[#133c2e] text-white"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  1. Correo
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewStage("envelope")}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    effectiveStage === "envelope"
                      ? "bg-[#133c2e] text-white"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  2. Sobre
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewStage("revealed")}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    effectiveStage === "revealed"
                      ? "bg-[#133c2e] text-white"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  3. Resultado
                </button>
              </div>
            )}
          </div>

          {/* Preview Window Chrome */}
          <div className="rounded-2xl border border-[#e6ddd0] overflow-hidden bg-[#f5f0e8] shadow-inner">
            {/* Top Bar */}
            <div className="bg-white/95 border-b border-[#e6ddd0] px-4 py-2.5 text-xs space-y-0.5">
              {effectiveStage === "email" ? (
                <>
                  <div className="flex items-center gap-1.5 font-semibold text-stone-900 truncate">
                    <Mail className="w-3.5 h-3.5 text-[#133c2e] shrink-0" />
                    <span className="truncate">{renderedSubject}</span>
                  </div>
                  <div className="text-[11px] text-stone-500 truncate">
                    Para: {sampleGiverName} (ejemplo) · Modo:{" "}
                    {mode === "secret-link"
                      ? "Sobre secreto cifrado"
                      : "Nombre directo"}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] text-stone-600 font-mono truncate">
                  <Lock className="w-3 h-3 text-emerald-700 shrink-0" />
                  <span className="truncate">
                    /revelar/9xK4mP2q... (enlace cifrado único)
                  </span>
                </div>
              )}
            </div>

            {/* Stage Content */}
            <div className="p-4 sm:p-5">
              {effectiveStage === "email" && (
                <div className="max-w-md mx-auto bg-white rounded-2xl overflow-hidden border border-[#e6ddd0] shadow-sm">
                  {/* Email green banner */}
                  <div className="bg-gradient-to-br from-[#133c2e] to-[#1d5a45] px-5 py-6 text-center">
                    <div className="text-3xl leading-none">🎁</div>
                    <div className="mt-2 text-lg font-bold text-[#fdfaf4] tracking-tight break-words">
                      {title}
                    </div>
                    <div className="text-xs text-[#b7d8c9] mt-0.5">
                      {renderedSubtitle}
                    </div>
                  </div>

                  {/* Email body */}
                  <div className="p-5 sm:p-6">
                    <p className="text-sm sm:text-base font-bold text-stone-900 mb-2">
                      {renderedGreeting}
                    </p>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed whitespace-pre-line mb-5">
                      {renderedIntro}
                    </p>

                    {mode === "secret-link" ? (
                      <div className="text-center my-5">
                        <button
                          type="button"
                          onClick={() => setPreviewStage("envelope")}
                          className="inline-block rounded-full bg-[#b91c1c] hover:bg-[#991b1b] text-white font-bold text-sm px-6 py-3 shadow-md shadow-red-900/20 transition-colors cursor-pointer"
                        >
                          {renderedButton}
                        </button>
                        <div className="text-[11px] text-stone-400 mt-1.5">
                          Pulsa el botón para simular abrir el sobre
                        </div>
                      </div>
                    ) : (
                      <div className="my-5 rounded-2xl bg-gradient-to-br from-[#fef2f2] to-[#fffbeb] border-2 border-dashed border-red-500/70 px-4 py-5 text-center">
                        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-red-800 mb-1">
                          Tu amigo invisible es
                        </div>
                        <div className="text-2xl font-extrabold text-stone-900 break-words">
                          {sampleReceiverName}
                        </div>
                      </div>
                    )}

                    {(event.budget.trim() ||
                      event.eventDate.trim() ||
                      event.location.trim()) && (
                      <div className="my-4 rounded-xl bg-[#faf7f2] border border-[#ece3d5] p-3.5 space-y-1.5 text-xs">
                        {event.budget.trim() && (
                          <div className="flex justify-between gap-2">
                            <span className="text-stone-500">
                              Presupuesto sugerido
                            </span>
                            <span className="font-semibold text-stone-900 text-right">
                              {event.budget.trim()}
                            </span>
                          </div>
                        )}
                        {event.eventDate.trim() && (
                          <div className="flex justify-between gap-2">
                            <span className="text-stone-500">
                              Fecha del intercambio
                            </span>
                            <span className="font-semibold text-stone-900 text-right">
                              {event.eventDate.trim()}
                            </span>
                          </div>
                        )}
                        {event.location.trim() && (
                          <div className="flex justify-between gap-2">
                            <span className="text-stone-500">Lugar</span>
                            <span className="font-semibold text-stone-900 text-right">
                              {event.location.trim()}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {event.customMessage.trim() && (
                      <div className="mt-3 rounded-lg bg-amber-100/80 border-l-4 border-amber-600 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed whitespace-pre-line">
                        {event.customMessage.trim()}
                      </div>
                    )}

                    <p className="mt-5 text-[11px] text-stone-500 text-center leading-relaxed whitespace-pre-line">
                      {renderedFooter}
                    </p>
                  </div>
                </div>
              )}

              {effectiveStage === "envelope" && (
                <div className="max-w-sm mx-auto bg-white rounded-3xl overflow-hidden border border-[#e6ddd0] shadow-md text-center">
                  <div className="h-2 bg-gradient-to-r from-[#133c2e] via-[#c89b3c] to-[#b91c1c]" />
                  <div className="p-7">
                    <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#133c2e] to-[#1d5a45] flex items-center justify-center mb-4 shadow-md">
                      <Gift className="w-8 h-8 text-amber-100" />
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-amber-700">
                      Para
                    </div>
                    <div className="font-serif text-2xl font-bold text-stone-900 mt-0.5 mb-2">
                      {sampleGiverName}
                    </div>
                    <p className="text-xs text-stone-500 mb-5">
                      Asegúrate de que nadie mire tu pantalla antes de abrirlo.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewStage("revealed")}
                      className="inline-flex items-center gap-2 rounded-full bg-[#b91c1c] hover:bg-[#991b1b] text-white font-semibold text-sm px-6 py-3 shadow-md transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      Abrir mi sobre secreto
                    </button>
                  </div>
                </div>
              )}

              {effectiveStage === "revealed" && (
                <div className="max-w-sm mx-auto bg-white rounded-3xl overflow-hidden border border-[#e6ddd0] shadow-md text-center animate-pop-reveal">
                  <div className="h-2 bg-gradient-to-r from-[#133c2e] via-[#c89b3c] to-[#b91c1c]" />
                  <div className="p-7">
                    <p className="text-xs text-stone-500 mb-3">
                      ¡Hola, <strong className="text-stone-800">{sampleGiverName}</strong>! Este año te toca regalar a:
                    </p>
                    <div className="rounded-2xl bg-gradient-to-br from-[#fef6f6] via-[#fffdf8] to-[#fef9e7] border-2 border-dashed border-[#b91c1c]/40 px-4 py-6 mb-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#991b1b] mb-1">
                        Tu Amigo Invisible es
                      </div>
                      <div className="font-serif text-3xl font-bold text-[#133c2e]">
                        {sampleReceiverName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewStage("email")}
                      className="text-xs font-medium text-stone-500 hover:text-stone-800 underline underline-offset-4 cursor-pointer"
                    >
                      Volver a ver el correo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
