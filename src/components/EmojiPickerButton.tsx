"use client";

import { useEffect, useRef, useState } from "react";
import { Smile } from "lucide-react";

const EMOJI_CATEGORIES = [
  {
    label: "Navidad",
    emojis: [
      "🎄",
      "🎅",
      "🤶",
      "🦌",
      "⛄",
      "🎁",
      "⭐",
      "✨",
      "🔔",
      "❄️",
      "🕯️",
      "🧦",
      "🎉",
      "🥂",
      "🍪",
      "🎀",
    ],
  },
  {
    label: "Familias",
    emojis: [
      "🏠",
      "🏡",
      "👨‍👩‍👧‍👦",
      "👨‍👩‍👧",
      "❤️",
      "💚",
      "💙",
      "💛",
      "💜",
      "🧡",
      "🫶",
      "👑",
      "🌟",
      "🔥",
      "🍀",
      "🌈",
    ],
  },
  {
    label: "Caras",
    emojis: [
      "😊",
      "😎",
      "🥳",
      "😂",
      "🥰",
      "🤩",
      "🤠",
      "🥸",
      "😇",
      "🤪",
      "🧙‍♂️",
      "🧝‍♀️",
      "💃",
      "🕺",
      "👵",
      "👴",
    ],
  },
  {
    label: "Banderas",
    emojis: [
      "🇪🇨",
      "🇪🇸",
      "🇲🇦",
      "🇨🇴",
      "🇻🇪",
      "🇦🇷",
      "🇲🇽",
      "🇵🇪",
      "🇨🇱",
      "🇺🇾",
      "🇩🇴",
      "🇵🇷",
      "🇧🇷",
      "🇫🇷",
      "🇮🇹",
      "🇺🇸",
    ],
  },
  {
    label: "Varios",
    emojis: [
      "🐶",
      "🐱",
      "🦊",
      "🐻",
      "🐼",
      "🦁",
      "🐧",
      "🦄",
      "⚽",
      "🎮",
      "🎸",
      "🎬",
      "📚",
      "☕",
      "🍕",
      "🍷",
    ],
  },
];

interface EmojiPickerButtonProps {
  onSelect: (emoji: string) => void;
  align?: "left" | "right";
  compact?: boolean;
  ariaLabel?: string;
}

export function EmojiPickerButton({
  onSelect,
  align = "right",
  compact = false,
  ariaLabel = "Añadir emoji",
}: EmojiPickerButtonProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`inline-flex items-center justify-center rounded-lg text-stone-500 hover:text-[#133c2e] hover:bg-stone-200/60 transition-colors cursor-pointer ${
          compact ? "p-1" : "p-2"
        }`}
      >
        <Smile className={compact ? "w-4 h-4" : "w-4 h-4"} />
      </button>

      {open && (
        <div
          className={`absolute z-40 mt-2 top-full w-72 rounded-2xl bg-white border border-[#dfd5c5] shadow-xl p-2.5 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {/* Category tabs */}
          <div className="flex items-center gap-1 mb-2 pb-1.5 border-b border-[#efe7db]">
            {EMOJI_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`flex-1 rounded-lg px-1.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeTab === idx
                    ? "bg-[#133c2e] text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Emoji grid */}
          <div className="grid grid-cols-8 gap-0.5">
            {EMOJI_CATEGORIES[activeTab].emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onSelect(emoji);
                  setOpen(false);
                }}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-base hover:bg-[#faf7f2] hover:scale-110 transition-transform cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
