import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { GameBoard } from "@/components/GameBoard";
import { QuestionModal } from "@/components/QuestionModal";
import { CATEGORIES, type CategoryId } from "@/lib/questions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mystic Drop — Pachinko Fortune Game" },
      {
        name: "description",
        content:
          "Pull the lever, drop the ball, and let fate reveal a question about love, your future, your past, or money. A playful pachinko fortune game.",
      },
      { property: "og:title", content: "Mystic Drop — Pachinko Fortune Game" },
      {
        property: "og:description",
        content:
          "A modern, mystical pachinko-style fortune game with physics, glowing slots, and meaningful questions.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  // Track previously shown questions per category
  const seenRef = useRef<Record<CategoryId, Set<string>>>({
    love: new Set(),
    future: new Set(),
    past: new Set(),
    money: new Set(),
  });

  const handleLand = useCallback((cat: CategoryId) => {
    const pool = CATEGORIES[cat].questions;
    const seen = seenRef.current[cat];
    if (seen.size >= pool.length) seen.clear();
    const remaining = pool.filter((q) => !seen.has(q));
    const q = remaining[Math.floor(Math.random() * remaining.length)];
    seen.add(q);
    setCategory(cat);
    setQuestion(q);
    setModalOpen(true);
  }, []);

  const handleClose = useCallback(() => setModalOpen(false), []);
  const handlePlayAgain = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-start py-8 px-4 sm:py-12 relative">
      {/* Decorative floating orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 left-10 w-40 h-40 rounded-full opacity-40 blur-3xl"
        style={{ background: "var(--gradient-love)", animation: "float 7s ease-in-out infinite" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-20 right-10 w-52 h-52 rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--gradient-future)", animation: "float 9s ease-in-out infinite reverse" }}
      />

      {/* Header */}
      <header className="text-center mb-6 sm:mb-8 relative z-10">
        <p className="uppercase tracking-[0.4em] text-xs text-muted-foreground mb-2 font-semibold">
          Pachinko · Fortune · Reflection
        </p>
        <h1 className="font-display text-4xl sm:text-6xl font-bold text-gradient-primary mb-3">
          Mystic Drop
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-sm sm:text-base">
          Pull the lever, watch the ball dance through the pins, and let fate ask you a question.
        </p>
      </header>

      <div className="w-full flex justify-center relative z-10">
        <GameBoard onLand={handleLand} isOpen={modalOpen} />
      </div>

      <footer className="mt-8 text-xs text-muted-foreground/70">
        Made with ✨ — every drop is a new question
      </footer>

      <QuestionModal
        open={modalOpen}
        category={category}
        question={question}
        onClose={handleClose}
        onPlayAgain={handlePlayAgain}
      />
    </main>
  );
}
