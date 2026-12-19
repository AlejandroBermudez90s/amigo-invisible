"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Lock, MapPin, Sparkles, Wallet } from "lucide-react";
import { ChristmasLightsBar, SnowfallOverlay } from "@/components/ChristmasDecor";
import type { RevealPayload } from "@/lib/types";

export function RevealEnvelope({ payload }: { payload: RevealPayload }) {
  const [opened, setOpened] = useState(false);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10 sm:py-14 overflow-hidden">
      {/* Delicate SVG Snowfall */}
      <SnowfallOverlay />

      <div className="relative z-20 w-full max-w-lg">
        {/* Main Holiday Stationery Card */}
        <div className="relative overflow-hidden rounded-3xl bg-[#fffdf9] border border-[#dfd2bc] shadow-[0_24px_60px_rgba(19,60,46,0.16)]">
          {/* Painted Christmas Header Banner + Seamless Evergreen Title Band */}
          <div className="bg-[#174234]">
            <div className="relative">
              <img
                src="/christmas/header-banner.jpg"
                alt="Decoración navideña con ramas de pino, bolas y nieve"
                className="block w-full h-36 sm:h-44 object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#174234] to-transparent pointer-events-none" />
            </div>
            <div className="px-6 pt-1 pb-6 text-center bg-[#174234]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-amber-200/30 px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-amber-100 mb-2.5">
                <Lock className="w-3 h-3 text-amber-300" />
                Sobre navideño confidencial
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#fdfaf4] tracking-tight leading-tight">
                {payload.eventTitle}
              </h1>
            </div>
          </div>

          <ChristmasLightsBar count={13} />

          {!opened ? (
            <div className="p-7 sm:p-10 text-center bg-[#fffdf9]">
              {/* Painted Wax-Sealed Envelope Illustration */}
              <div className="mx-auto w-52 sm:w-60 mb-4 animate-float-slow">
                <img
                  src="/christmas/secret-envelope.jpg"
                  alt="Sobre navideño sellado con lacre rojo y acebo"
                  className="w-full h-auto rounded-2xl mix-blend-multiply"
                />
              </div>

              <div className="text-xs tracking-[0.22em] text-amber-700 font-bold uppercase mb-1">
                Para
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mb-3">
                {payload.giverName}
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-sm mx-auto mb-7">
                Asegúrate de que nadie esté mirando tu pantalla antes de abrir
                tu sobre secreto.
              </p>

              <button
                type="button"
                onClick={() => setOpened(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#c81e1e] to-[#991b1b] hover:from-[#b91c1c] hover:to-[#7f1d1d] active:scale-[0.99] text-white font-bold text-base px-8 py-4 border-2 border-[#e8c77b] shadow-lg shadow-red-900/25 transition-all cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-amber-200" />
                Abrir mi sobre secreto
              </button>
            </div>
          ) : (
            <div className="p-7 sm:p-10 text-center bg-[#fffdf9] animate-pop-reveal">
              <p className="text-sm text-stone-600 mb-4">
                ¡Feliz Navidad,{" "}
                <strong className="text-stone-900">{payload.giverName}</strong>!
                Este año te ha tocado regalar a:
              </p>

              {/* Painted Gifts Garland + Highlighted Name */}
              <div className="my-4 rounded-2xl bg-[#fffdf9] border-2 border-dashed border-[#c89b3c] px-5 pt-4 pb-7 shadow-inner">
                <img
                  src="/christmas/gifts-garland.jpg"
                  alt="Regalos de Navidad rodeados de pino, piñas y bolas navideñas"
                  className="w-full max-w-xs mx-auto h-auto rounded-xl mix-blend-multiply mb-3"
                />
                <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#991b1b] mb-2">
                  Tu Amigo Invisible es
                </span>
                <div className="font-serif text-4xl sm:text-5xl font-bold text-[#133c2e] tracking-tight break-words">
                  {payload.receiverName}
                </div>
              </div>

              {(payload.budget || payload.eventDate || payload.location) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left my-6">
                  {payload.budget && (
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#e7dbc7] p-3.5">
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
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#e7dbc7] p-3.5">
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
                    <div className="flex items-start gap-3 rounded-xl bg-[#faf7f2] border border-[#e7dbc7] p-3.5 sm:col-span-2">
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
                <div className="text-left rounded-xl bg-[#fff8e6] border-l-4 border-[#d4a64a] p-4 text-sm text-amber-950 leading-relaxed mb-6 whitespace-pre-line">
                  {payload.customMessage}
                </div>
              )}

              <div className="pt-1">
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

          <div className="h-2 bg-gradient-to-r from-[#133c2e] via-[#d4a64a] to-[#b91c1c]" />
        </div>

        <p className="text-center text-xs text-stone-600 mt-6">
          Guarda bien el secreto. ¿Quieres organizar otro sorteo?{" "}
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
