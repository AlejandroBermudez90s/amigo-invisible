"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Gift, Lock, MapPin, Sparkles, Wallet } from "lucide-react";
import type { RevealPayload } from "@/lib/types";

export function RevealEnvelope({ payload }: { payload: RevealPayload }) {
  const [opened, setOpened] = useState(false);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header badge */}
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-950/10 border border-emerald-900/15 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase text-emerald-950">
            <Lock className="w-3.5 h-3.5 text-emerald-800" />
            Sobre confidencial
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-emerald-950 mt-3 tracking-tight">
            {payload.eventTitle}
          </h1>
        </div>

        {/* Main Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white border border-[#e6ddd0] shadow-[0_20px_50px_rgba(19,60,46,0.10)]">
          {/* Decorative top band */}
          <div className="h-2.5 bg-gradient-to-r from-[#133c2e] via-[#c89b3c] to-[#b91c1c]" />

          {!opened ? (
            <div className="p-8 sm:p-10 text-center">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-[#133c2e] to-[#1d5a45] flex items-center justify-center shadow-lg shadow-emerald-950/20 animate-float-slow mb-6">
                <Gift className="w-10 h-10 text-amber-100" />
              </div>

              <p className="text-sm uppercase tracking-widest text-amber-700 font-semibold mb-1">
                Para
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mb-3">
                {payload.giverName}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-sm mx-auto mb-8">
                Asegúrate de que nadie esté mirando tu pantalla antes de abrir
                tu sobre secreto.
              </p>

              <button
                type="button"
                onClick={() => setOpened(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#b91c1c] hover:bg-[#991b1b] active:scale-[0.99] text-white font-semibold text-base px-8 py-4 shadow-lg shadow-red-900/25 transition-all cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                Abrir mi sobre secreto
              </button>
            </div>
          ) : (
            <div className="p-8 sm:p-10 text-center animate-pop-reveal">
              <p className="text-sm text-stone-500 mb-2">
                ¡Hola, <strong className="text-stone-800">{payload.giverName}</strong>!
                Este año te toca regalar a:
              </p>

              <div className="my-6 rounded-2xl bg-gradient-to-br from-[#fef6f6] via-[#fffdf8] to-[#fef9e7] border-2 border-dashed border-[#b91c1c]/40 px-6 py-8">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#991b1b] mb-2">
                  Tu Amigo Invisible es
                </span>
                <div className="font-serif text-4xl sm:text-5xl font-bold text-[#133c2e] tracking-tight break-words">
                  {payload.receiverName}
                </div>
              </div>

              {(payload.budget || payload.eventDate || payload.location) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left my-6">
                  {payload.budget && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#ece3d5] p-3.5">
                      <Wallet className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs text-stone-500">Presupuesto</div>
                        <div className="text-sm font-semibold text-stone-900">
                          {payload.budget}
                        </div>
                      </div>
                    </div>
                  )}
                  {payload.eventDate && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#ece3d5] p-3.5">
                      <Calendar className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs text-stone-500">Fecha</div>
                        <div className="text-sm font-semibold text-stone-900">
                          {payload.eventDate}
                        </div>
                      </div>
                    </div>
                  )}
                  {payload.location && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#ece3d5] p-3.5 sm:col-span-2">
                      <MapPin className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs text-stone-500">Lugar</div>
                        <div className="text-sm font-semibold text-stone-900">
                          {payload.location}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {payload.customMessage && (
                <div className="text-left rounded-xl bg-amber-50/90 border border-amber-200/80 p-4 text-sm text-amber-950 leading-relaxed mb-6 whitespace-pre-line">
                  {payload.customMessage}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpened(false)}
                  className="text-sm font-medium text-stone-500 hover:text-stone-800 underline underline-offset-4 cursor-pointer"
                >
                  Volver a cerrar el sobre
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-stone-500 mt-6">
          🤫 Guarda el secreto. ¿Quieres organizar otro sorteo?{" "}
          <Link
            href="/"
            className="text-emerald-900 font-semibold hover:underline"
          >
            Ir al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}
