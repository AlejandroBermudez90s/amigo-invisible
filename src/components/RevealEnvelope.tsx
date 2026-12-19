"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Gift, Lock, MapPin, Sparkles, Wallet } from "lucide-react";
import { ChristmasLightsBar, SnowfallOverlay } from "@/components/ChristmasDecor";
import type { RevealPayload } from "@/lib/types";

export function RevealEnvelope({ payload }: { payload: RevealPayload }) {
  const [opened, setOpened] = useState(false);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      {/* Animated Winter Snowfall */}
      <SnowfallOverlay />

      <div className="relative z-20 w-full max-w-lg">
        {/* Header badge */}
        <div className="text-center mb-6">
          <div className="text-xl tracking-[0.4em] mb-2 select-none">
            ❄️ 🎄 ⭐ 🎄 ❄️
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#133c2e] text-amber-100 border border-amber-300/30 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase shadow-sm">
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            Sobre navideño confidencial
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#133c2e] mt-3 tracking-tight">
            {payload.eventTitle}
          </h1>
        </div>

        {/* Main Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white border-2 border-[#e2d4bc] shadow-[0_24px_60px_rgba(19,60,46,0.16)]">
          {/* Candy stripe + twinkling lights */}
          <div className="h-2.5 festive-candy-stripe" />
          <ChristmasLightsBar count={13} />

          {!opened ? (
            <div className="relative p-8 sm:p-10 text-center bg-gradient-to-b from-[#fffdf9] via-white to-[#faf6ee]">
              {/* Corner festive ornaments */}
              <span
                aria-hidden="true"
                className="absolute top-4 left-4 text-xl opacity-80 select-none"
              >
                ❄️
              </span>
              <span
                aria-hidden="true"
                className="absolute top-4 right-4 text-xl opacity-80 select-none"
              >
                ❄️
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-4 left-5 text-lg opacity-75 select-none"
              >
                🎄
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-4 right-5 text-lg opacity-75 select-none"
              >
                ⛄
              </span>

              {/* Decorative envelope seal */}
              <div className="relative mx-auto w-24 h-24 mb-6">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#0f3528] via-[#1b523f] to-[#133c2e] snow-dots-bg border-2 border-[#d4a64a] flex items-center justify-center shadow-xl shadow-emerald-950/20 animate-float-slow">
                  <Gift className="w-11 h-11 text-amber-200" />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#b91c1c] border-2 border-amber-200 flex items-center justify-center text-sm shadow-md"
                >
                  ⭐
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 -left-2 text-xl"
                >
                  🔔
                </span>
              </div>

              <div className="text-xs tracking-[0.25em] text-amber-700 font-bold uppercase mb-1">
                ✨ Para ✨
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mb-3">
                {payload.giverName}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-sm mx-auto mb-7">
                Asegúrate de que nadie esté mirando tu pantalla antes de romper
                el sello de tu sobre navideño.
              </p>

              <button
                type="button"
                onClick={() => setOpened(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#c81e1e] to-[#991b1b] hover:from-[#b91c1c] hover:to-[#7f1d1d] active:scale-[0.99] text-white font-bold text-base px-8 py-4 border-2 border-amber-200/80 shadow-lg shadow-red-900/25 transition-all cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-amber-200" />
                Abrir mi sobre secreto 🎁
              </button>

              <div className="mt-7 text-base tracking-[0.4em] select-none opacity-80">
                🎅 🦌 🎁 ⭐ ❄️
              </div>
            </div>
          ) : (
            <div className="relative p-8 sm:p-10 text-center bg-gradient-to-b from-[#fffdf8] via-white to-[#faf6ee] animate-pop-reveal">
              {/* Celebratory top holiday banner */}
              <div className="text-2xl tracking-[0.35em] mb-3 animate-sparkle-burst select-none">
                ✨ 🎄 🎅 🎁 ⛄ 🎄 ✨
              </div>

              <p className="text-sm text-stone-600 mb-2">
                ¡Feliz Navidad,{" "}
                <strong className="text-stone-900">{payload.giverName}</strong>!
                Este año te ha tocado regalar a:
              </p>

              {/* Highlighted Christmas gift box reveal */}
              <div className="relative my-6 rounded-2xl bg-gradient-to-br from-[#fef2f2] via-[#fffdf6] to-[#f2faf5] border-2 border-dashed border-[#c81e1e]/60 px-6 py-8 shadow-inner">
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 left-3 text-lg select-none"
                >
                  ❄️
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-3 text-lg select-none"
                >
                  ❄️
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 left-3 text-lg select-none"
                >
                  🎁
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 right-3 text-lg select-none"
                >
                  🔔
                </span>

                <span className="inline-block text-xs font-extrabold uppercase tracking-[0.18em] text-[#991b1b] mb-2">
                  ⭐ Tu Amigo Invisible es ⭐
                </span>
                <div className="font-serif text-4xl sm:text-5xl font-bold text-[#133c2e] tracking-tight break-words">
                  {payload.receiverName}
                </div>
                <div className="mt-3 text-base tracking-[0.35em] select-none">
                  🎄 🦌 🎁 ⛄
                </div>
              </div>

              {(payload.budget || payload.eventDate || payload.location) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left my-6">
                  {payload.budget && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#e7dbc7] p-3.5">
                      <Wallet className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs text-stone-500">
                          🎁 Presupuesto
                        </div>
                        <div className="text-sm font-semibold text-stone-900">
                          {payload.budget}
                        </div>
                      </div>
                    </div>
                  )}
                  {payload.eventDate && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#e7dbc7] p-3.5">
                      <Calendar className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs text-stone-500">📅 Fecha</div>
                        <div className="text-sm font-semibold text-stone-900">
                          {payload.eventDate}
                        </div>
                      </div>
                    </div>
                  )}
                  {payload.location && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#e7dbc7] p-3.5 sm:col-span-2">
                      <MapPin className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs text-stone-500">📍 Lugar</div>
                        <div className="text-sm font-semibold text-stone-900">
                          {payload.location}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {payload.customMessage && (
                <div className="text-left rounded-xl bg-amber-50/90 border-l-4 border-[#d4a64a] p-4 text-sm text-amber-950 leading-relaxed mb-6 whitespace-pre-line">
                  🔔 {payload.customMessage}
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

          {/* Bottom festive bar */}
          <div className="h-2 bg-gradient-to-r from-[#133c2e] via-[#d4a64a] to-[#b91c1c]" />
        </div>

        <p className="text-center text-xs text-stone-600 mt-6">
          🤫 ¡Shhh! Guarda el secreto navideño. ¿Quieres organizar otro sorteo?{" "}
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
