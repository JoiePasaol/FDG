import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { GameBoard } from "@/components/GameBoard";
import { Starfield } from "@/components/Starfield";
import { QuestionModal } from "@/components/QuestionModal";
import { PlayersPanel } from "@/components/PlayersPanel";
import { CATEGORIES, type CategoryId } from "@/lib/questions";
import { createPlayer, type Player } from "@/lib/players";
import { sfx } from "@/lib/sounds";
import { music } from "@/lib/music";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mystic Drop — Pachinko Fortune Game" },
      {
        name: "description",
        content:
          "Add players, drop the ball, answer or pass questions. Each player has 3 lives in this mystical pachinko game.",
      },
      { property: "og:title", content: "Mystic Drop — Pachinko Fortune Game" },
      {
        property: "og:description",
        content:
          "A modern, mystical pachinko-style fortune game with players, lives, and meaningful questions.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerId, setCurrentPlayerId] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [musicVolume, setMusicVolume] = useState(35);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      sfx.setMuted(next);
      if (!next) sfx.prime();
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicOn((on) => {
      if (on) {
        music.stop();
        return false;
      }
      music.setVolume(musicVolume / 100);
      music.play();
      return true;
    });
  }, [musicVolume]);

  const onVolumeChange = useCallback((v: number) => {
    setMusicVolume(v);
    music.setVolume(v / 100);
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [question, setQuestion] = useState<string | null>(null);

  const seenRef = useRef<Record<CategoryId, Set<string>>>({
    love: new Set(),
    future: new Set(),
    past: new Set(),
    money: new Set(),
  });

  const currentPlayer = useMemo(
    () => players.find((p) => p.id === currentPlayerId) ?? null,
    [players, currentPlayerId],
  );

  const addPlayer = useCallback((name: string) => {
    const p = createPlayer(name);
    setPlayers((prev) => [...prev, p]);
    setCurrentPlayerId((prev) => prev ?? p.id);
  }, []);

  const removePlayer = useCallback((id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    setCurrentPlayerId((prev) => (prev === id ? null : prev));
  }, []);

  const selectPlayer = useCallback((id: string) => {
    setCurrentPlayerId(id);
  }, []);

  const resetAll = useCallback(() => {
    setPlayers([]);
    setCurrentPlayerId(null);
    seenRef.current = {
      love: new Set(),
      future: new Set(),
      past: new Set(),
      money: new Set(),
    };
  }, []);

  const advanceTurn = useCallback((justPlayedId: string | null) => {
    setPlayers((prev) => {
      const alive = prev.filter((p) => p.lives > 0 || p.id === justPlayedId);
      if (alive.length === 0) {
        setCurrentPlayerId(null);
        return prev;
      }
      const idx = prev.findIndex((p) => p.id === justPlayedId);
      // Find next alive player after current
      for (let i = 1; i <= prev.length; i++) {
        const next = prev[(idx + i) % prev.length];
        if (next.lives > 0) {
          setCurrentPlayerId(next.id);
          return prev;
        }
      }
      setCurrentPlayerId(null);
      return prev;
    });
  }, []);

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

  const handleAnswer = useCallback(() => {
    const pid = currentPlayerId;
    if (pid) {
      setPlayers((prev) =>
        prev.map((p) => (p.id === pid ? { ...p, answered: p.answered + 1 } : p)),
      );
    }
    setModalOpen(false);
    advanceTurn(pid);
  }, [currentPlayerId, advanceTurn]);

  const handlePass = useCallback(() => {
    const pid = currentPlayerId;
    if (pid) {
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === pid
            ? { ...p, lives: Math.max(0, p.lives - 1), passed: p.passed + 1 }
            : p,
        ),
      );
    }
    setModalOpen(false);
    advanceTurn(pid);
  }, [currentPlayerId, advanceTurn]);

  const handleClose = useCallback(() => {
    // Closing without choosing = treat as answered (no penalty)
    handleAnswer();
  }, [handleAnswer]);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-start py-8 px-4 sm:py-12 relative">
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

      <header className="text-center mb-6 sm:mb-8 relative z-10">
        <p className="uppercase tracking-[0.4em] text-xs text-muted-foreground mb-2 font-semibold">
          Pachinko · Fortune · Reflection
        </p>
        <h1 className="font-display text-4xl sm:text-6xl font-bold text-gradient-primary mb-3">
          Mystic Drop
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-sm sm:text-base">
          Add players, pull the lever, and let fate ask. Each player has 3 lives — pass to skip a question.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={toggleMute}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-border bg-secondary/40 backdrop-blur hover:bg-secondary/70 transition-colors"
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {muted ? "🔇 SFX off" : "🔊 SFX on"}
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-full border border-border bg-secondary/40 backdrop-blur">
            <button
              onClick={toggleMusic}
              className="text-xs font-semibold hover:opacity-80 transition-opacity"
              aria-label={musicOn ? "Turn music off" : "Turn music on"}
            >
              {musicOn ? "🎵 Music: On" : "🎵 Music: Off"}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={musicVolume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Music volume"
              className="w-24 accent-primary cursor-pointer"
            />
            <span className="text-[10px] text-muted-foreground w-7 text-right tabular-nums">
              {musicVolume}
            </span>
          </div>
        </div>
      </header>

      <div className="w-full max-w-6xl flex flex-col lg:flex-row lg:items-start justify-center gap-6 relative z-10">
        <GameBoard
          onLand={handleLand}
          isOpen={modalOpen}
          disabled={!currentPlayer || currentPlayer.lives <= 0}
          disabledLabel={
            players.length === 0
              ? "Add a player first"
              : !currentPlayer
                ? "Select a player"
                : "No lives left"
          }
        />

        <aside className="w-full lg:max-w-sm lg:sticky lg:top-8 order-first lg:order-last flex justify-center">
          <PlayersPanel
            players={players}
            currentPlayerId={currentPlayerId}
            onAdd={addPlayer}
            onRemove={removePlayer}
            onSelect={selectPlayer}
            onReset={resetAll}
          />
        </aside>
      </div>

      <footer className="mt-8 text-xs text-muted-foreground/70">
        Made with ✨ — every drop is a new question
      </footer>

      <QuestionModal
        open={modalOpen}
        category={category}
        question={question}
        player={currentPlayer}
        onAnswer={handleAnswer}
        onPass={handlePass}
        onClose={handleClose}
      />
    </main>
  );
}
