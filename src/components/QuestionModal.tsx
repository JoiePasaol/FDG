import { CATEGORIES, type CategoryId } from "@/lib/questions";

interface QuestionModalProps {
  category: CategoryId | null;
  question: string | null;
  open: boolean;
  onClose: () => void;
  onPlayAgain: () => void;
}

export function QuestionModal({ category, question, open, onClose, onPlayAgain }: QuestionModalProps) {
  if (!open || !category || !question) return null;
  const cat = CATEGORIES[category];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ animation: "fadeIn 0.3s ease-out" }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        onClick={onClose}
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.15 0.08 290 / 0.7), oklch(0.08 0.04 290 / 0.92))",
          backdropFilter: "blur(12px)",
        }}
      />

      {/* Modal */}
      <div
        className="relative glass-panel rounded-3xl p-8 sm:p-10 max-w-md w-full text-center"
        style={{
          animation: "scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow: `0 0 60px ${cat.color}, 0 20px 60px oklch(0 0 0 / 0.5)`,
          borderColor: `color-mix(in oklab, ${cat.color} 50%, transparent)`,
        }}
      >
        {/* Glowing top accent */}
        <div
          className="absolute -top-1 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full"
          style={{ background: cat.gradient, filter: `blur(2px)` }}
        />

        {/* Emoji badge */}
        <div
          className="mx-auto mb-5 w-24 h-24 rounded-full flex items-center justify-center text-5xl"
          style={{
            background: cat.gradient,
            boxShadow: `0 0 40px ${cat.color}, inset 0 2px 10px oklch(1 0 0 / 0.3)`,
            animation: "float 4s ease-in-out infinite",
          }}
        >
          {cat.emoji}
        </div>

        {/* Category label */}
        <p
          className="uppercase tracking-[0.3em] text-xs font-semibold mb-3"
          style={{ color: cat.color }}
        >
          {cat.label}
        </p>

        {/* Question */}
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-tight mb-8">
          {question}
        </h2>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onPlayAgain}
            className="px-6 py-3 rounded-full font-semibold text-primary-foreground
                       transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{
              background: "var(--gradient-primary)",
              boxShadow: "var(--shadow-glow-primary)",
            }}
          >
            🎰 Play Again
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-full font-semibold text-foreground
                       border border-border bg-secondary/40 backdrop-blur
                       transition-colors duration-200 hover:bg-secondary/70"
          >
            Reflect
          </button>
        </div>
      </div>
    </div>
  );
}
