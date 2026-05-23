import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GameBoard } from "@/components/GameBoard";
import { Starfield } from "@/components/Starfield";
import { QuestionModal } from "@/components/QuestionModal";
import { PlayersPanel } from "@/components/PlayersPanel";
import { PlayerReveal } from "@/components/PlayerReveal";
import { CATEGORIES, type CategoryId } from "@/lib/questions";
import { createPlayer, type Player } from "@/lib/players";
import { sfx } from "@/lib/sounds";
import { music } from "@/lib/music";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FDG" },
      {
        name: "description",
        content:
          "  The ball doesn't guess. It lands where you need to look. Love. Past. Future. Money. Who you were, what you want, what you fear, what you value",
      },
      { property: "og:title", content: "FDG" },
      {
        property: "og:description",
        content:
          "  The ball doesn't guess. It lands where you need to look. Love. Past. Future. Money. Who you were, what you want, what you fear, what you value",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerId, setCurrentPlayerId] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [shufflingId, setShufflingId] = useState<string | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [revealPlayer, setRevealPlayer] = useState<Player | null>(null);
  const shuffleTimers = useRef<number[]>([]);

  // Per-player seen-question tracking
  const seenRef = useRef<Record<string, Record<CategoryId, Set<string>>>>({});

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
      if (on) music.stop();
      else music.play();
      return !on;
    });
  }, []);

  useEffect(() => {
    const start = () => {
      if (musicOn) music.play();
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
      music.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [question, setQuestion] = useState<string | null>(null);

  const currentPlayer = useMemo(
    () => players.find((p) => p.id === currentPlayerId) ?? null,
    [players, currentPlayerId],
  );

  const addPlayer = useCallback((name: string, image?: string) => {
    const p = createPlayer(name, image);
    setPlayers((prev) => [...prev, p]);
    setCurrentPlayerId((prev) => prev ?? p.id);
  }, []);

  const removePlayer = useCallback((id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    setCurrentPlayerId((prev) => (prev === id ? null : prev));
    // Clean up seen history for removed player
    delete seenRef.current[id];
  }, []);

  const selectPlayer = useCallback((id: string) => {
    setCurrentPlayerId(id);
    const player = players.find((p) => p.id === id) ?? null;
    setRevealPlayer(player);
  }, [players]);

  const resetAll = useCallback(() => {
    shuffleTimers.current.forEach((t) => clearTimeout(t));
    shuffleTimers.current = [];
    setIsShuffling(false);
    setShufflingId(null);
    setRevealPlayer(null);
    setPlayers([]);
    setCurrentPlayerId(null);
    seenRef.current = {}; // clears all per-player question history
  }, []);

  const shufflePlayer = useCallback(() => {
    const eligible = players.filter((p) => !p.answered);
    if (eligible.length < 2 || isShuffling) return;
    sfx.prime();
    setIsShuffling(true);

    const pick = eligible[Math.floor(Math.random() * eligible.length)];

    const totalTicks = 22;
    let delay = 0;
    let interval = 60;
    let lastIdx = -1;

    for (let i = 0; i < totalTicks - 1; i++) {
      delay += interval;
      interval += 18;
      const t = window.setTimeout(() => {
        let idx = Math.floor(Math.random() * eligible.length);
        if (eligible.length > 1 && idx === lastIdx) idx = (idx + 1) % eligible.length;
        lastIdx = idx;
        setShufflingId(eligible[idx].id);
        sfx.shuffleTick();
      }, delay);
      shuffleTimers.current.push(t);
    }

    delay += interval;
    interval += 18;
    const lastTickT = window.setTimeout(() => {
      setShufflingId(pick.id);
      sfx.shuffleTick();
    }, delay);
    shuffleTimers.current.push(lastTickT);

    const finalT = window.setTimeout(() => {
      setShufflingId(null);
      setCurrentPlayerId(pick.id);
      setIsShuffling(false);
      sfx.shufflePick();
      setRevealPlayer(pick);
      shuffleTimers.current = [];
    }, delay + 200);
    shuffleTimers.current.push(finalT);
  }, [players, isShuffling]);

  useEffect(() => () => {
    shuffleTimers.current.forEach((t) => clearTimeout(t));
  }, []);

  const advanceTurn = useCallback(() => {
    setCurrentPlayerId(null);
  }, []);

  const handleLand = useCallback((cat: CategoryId) => {
    const pool = CATEGORIES[cat].questions;
    const pid = currentPlayerId ?? "__global__";

    // Init seen sets for this player if needed
    if (!seenRef.current[pid]) {
      seenRef.current[pid] = {
        love: new Set(),
        future: new Set(),
        past: new Set(),
        money: new Set(),
      };
    }

    const seen = seenRef.current[pid][cat];

    // Reset if all questions exhausted for this player+category
    if (seen.size >= pool.length) seen.clear();

    const remaining = pool.filter((q) => !seen.has(q));
    const q = remaining[Math.floor(Math.random() * remaining.length)];
    seen.add(q);

    setCategory(cat);
    setQuestion(q);
    setModalOpen(true);
  }, [currentPlayerId]);

  const handleAnswer = useCallback(() => {
    const pid = currentPlayerId;
    if (pid) {
      setPlayers((prev) =>
        prev.map((p) => (p.id === pid ? { ...p, answered: true } : p)),
      );
    }
    setModalOpen(false);
    advanceTurn();
  }, [currentPlayerId, advanceTurn]);

  const handleClose = useCallback(() => {
    handleAnswer();
  }, [handleAnswer]);

  const playerIsDone = currentPlayer ? currentPlayer.answered : false;

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-start py-8 px-4 sm:py-12 relative">
      <Starfield />

      <header className="text-center mb-6 sm:mb-8 relative z-10">
        <h1 className="font-display text-4xl sm:text-6xl font-bold text-gradient-primary mb-3">
          F • D • G
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-sm sm:text-base">
          The ball land where you're meant to look.
          Love. Past. Future. Money.
          Your heart's truth, the ghost you honor, the dream you chase, and your real wealth.
          Let it fall. Let fate choose.
          Your question for today.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={toggleMute}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-border bg-secondary/40 backdrop-blur hover:bg-secondary/70 transition-colors"
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {muted ? "🔇 SFX off" : "🔊 SFX on"}
          </button>
          <button
            onClick={toggleMusic}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-border bg-secondary/40 backdrop-blur hover:bg-secondary/70 transition-colors"
            aria-label={musicOn ? "Turn music off" : "Turn music on"}
          >
            {musicOn ? "🎵 Music: On" : "🎵 Music: Off"}
          </button>
        </div>
      </header>

      <div className="w-full max-w-5xl flex flex-col lg:flex-row lg:items-start justify-center gap-6 relative z-10">
        <GameBoard
          onLand={handleLand}
          isOpen={modalOpen}
          disabled={!currentPlayer || playerIsDone || isShuffling}
          disabledLabel={
            players.length === 0
              ? "Add a player first"
              : isShuffling
                ? "Shuffling…"
                : !currentPlayer
                  ? "Shuffle to pick"
                  : playerIsDone
                    ? "Already answered"
                    : undefined
          }
        />

        <aside className="w-full lg:max-w-sm lg:sticky lg:top-8 order-first lg:order-last flex justify-center">
          <PlayersPanel
            players={players}
            currentPlayerId={currentPlayerId}
            shufflingId={shufflingId}
            isShuffling={isShuffling}
            onAdd={addPlayer}
            onRemove={removePlayer}
            onSelect={selectPlayer}
            onReset={resetAll}
            onShuffle={shufflePlayer}
          />
        </aside>
      </div>

      <footer className="mt-8 text-xs text-muted-foreground/70">
        Made with - HOWE 2026
      </footer>

      <QuestionModal
        open={modalOpen}
        category={category}
        question={question}
        player={currentPlayer}
        onAnswer={handleAnswer}
        onPass={handleAnswer}
        onClose={handleClose}
      />

      <PlayerReveal
        player={revealPlayer}
        onDone={() => setRevealPlayer(null)}
      />
    </main>
  );
}