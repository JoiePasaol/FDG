import { useEffect } from "react";
import { CATEGORIES, type CategoryId } from "@/lib/questions";
import type { Player } from "@/lib/players";
import { sfx } from "@/lib/sounds";

interface QuestionModalProps {
  category: CategoryId | null;
  question: string | null;
  player: Player | null;
  open: boolean;
  onAnswer: () => void;
  onPass: () => void;
  onClose: () => void;
}

export function QuestionModal({
  category,
  question,
  player,
  open,
  onAnswer,
  onPass,
  onClose,
}: QuestionModalProps) {
  useEffect(() => {
    if (open && category && question) sfx.celebrate();
  }, [open, category, question]);

  if (!open || !category || !question) return null;
  const cat = CATEGORIES[category];
  const canPass = player ? player.lives > 0 : false;
  const livesAfterPass = player ? Math.max(0, player.lives - 1) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ animation: "fadeIn 0.3s ease-out" }}
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.15 0.08 290 / 0.7), oklch(0.08 0.04 290 / 0.92))",
          backdropFilter: "blur(12px)",
        }}
      />

      <div
        className="relative glass-panel rounded-3xl p-7 sm:p-9 max-w-md w-full text-center"
        style={{
          animation: "scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow: `0 0 60px ${cat.color}, 0 20px 60px oklch(0 0 0 / 0.5)`,
          borderColor: `color-mix(in oklab, ${cat.color} 50%, transparent)`,
        }}
      >
        <div
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full"
          style={{ background: cat.gradient, filter: `blur(2px)` }}
        />

        {player && (
          <div className="flex items-center justify-center gap-2 mb-3 text-sm">
            <span className="text-muted-foreground">Now playing:</span>
            <span className="font-display font-semibold text-foreground">{player.name}</span>
            <span className="ml-1">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={i}
                  style={{ filter: i < player.lives ? "none" : "grayscale(1) opacity(0.3)" }}
                >
                  ❤️
                </span>
              ))}
            </span>
          </div>
        )}

        <div
          className="mx-auto mb-4 w-20 h-20 rounded-full flex items-center justify-center text-4xl"
          style={{
            background: cat.gradient,
            boxShadow: `0 0 40px ${cat.color}, inset 0 2px 10px oklch(1 0 0 / 0.3)`,
            animation: "float 4s ease-in-out infinite",
          }}
        >
          {cat.emoji}
        </div>

        <p
          className="uppercase tracking-[0.3em] text-xs font-semibold mb-3"
          style={{ color: cat.color }}
        >
          {cat.label}
        </p>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-tight mb-7">
          {question}
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => { sfx.answer(); onAnswer(); }}
            className="px-6 py-3 rounded-full font-semibold text-primary-foreground
                       transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{
              background: "var(--gradient-primary)",
              boxShadow: "var(--shadow-glow-primary)",
            }}
          >
            ✨ Answer it
          </button>
          <button
            onClick={() => { sfx.pass(); onPass(); }}
            disabled={!canPass}
            className="px-6 py-3 rounded-full font-semibold text-foreground
                       border border-border bg-secondary/40 backdrop-blur
                       transition-colors duration-200 hover:bg-secondary/70
                       disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ⏭ Pass {player && `(−1 ❤️ → ${livesAfterPass})`}
          </button>
        </div>

        {player && player.lives === 0 && (
          <p className="mt-4 text-xs text-destructive">
            No lives left — you'll have to answer this one!
          </p>
        )}
      </div>
    </div>
  );
}
