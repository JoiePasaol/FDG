import { useState } from "react";
import type { Player } from "@/lib/players";

interface PlayersPanelProps {
  players: Player[];
  currentPlayerId: string | null;
  shufflingId?: string | null;
  isShuffling?: boolean;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onReset: () => void;
  onShuffle: () => void;
}

export function PlayersPanel({
  players,
  currentPlayerId,
  shufflingId,
  isShuffling,
  onAdd,
  onRemove,
  onSelect,
  onReset,
  onShuffle,
}: PlayersPanelProps) {
  const [name, setName] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
  };

  const eligibleCount = players.filter((p) => !p.answered).length;

  return (
    <div className="w-full max-w-[480px] glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
          <span>👥</span> Players
        </h2>
        {players.length > 0 && (
          <button
            onClick={onReset}
            className="text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            Reset all
          </button>
        )}
      </div>

      <form onSubmit={submit} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a player name…"
          maxLength={20}
          className="flex-1 px-4 py-2.5 rounded-full bg-secondary/40 border border-border
                     text-foreground placeholder:text-muted-foreground text-sm
                     focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="px-5 py-2.5 rounded-full font-semibold text-sm text-primary-foreground
                     transition-transform hover:scale-105 active:scale-95
                     disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{
            background: "var(--gradient-primary)",
            boxShadow: "var(--shadow-glow-primary)",
          }}
        >
          + Add
        </button>
      </form>

      {players.length >= 2 && (
        <button
          onClick={onShuffle}
          disabled={isShuffling || eligibleCount < 2}
          className="w-full px-5 py-2.5 rounded-full font-semibold text-sm text-primary-foreground
                     transition-transform hover:scale-[1.02] active:scale-95
                     disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{
            background: "var(--gradient-primary)",
            boxShadow: "var(--shadow-glow-primary)",
          }}
        >
          {isShuffling ? "🎲 Shuffling…" : "🎲 Random Player"}
        </button>
      )}

      {players.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-2">
          Add players to start. Tap 🎲 Random Player to let fate choose who plays next.
        </p>
      ) : (
        <ul className="space-y-2">
          {players.map((p) => {
            const isActive = p.id === currentPlayerId;
            const isShuffleHighlight = p.id === shufflingId;
            const isOut = p.answered;
            return (
              <li
                key={p.id}
                className="flex items-center gap-3 p-3 rounded-xl border-2 transition-all"
                style={{
                  borderColor: isShuffleHighlight
                    ? "oklch(0.85 0.2 90)"
                    : isActive
                      ? "color-mix(in oklab, var(--primary) 80%, transparent)"
                      : "var(--border)",
                  background: isShuffleHighlight
                    ? "color-mix(in oklab, oklch(0.85 0.2 90) 18%, transparent)"
                    : isActive
                      ? "color-mix(in oklab, var(--primary) 12%, transparent)"
                      : "color-mix(in oklab, var(--secondary) 30%, transparent)",
                  opacity: isOut ? 0.5 : 1,
                  boxShadow: isShuffleHighlight
                    ? "0 0 24px oklch(0.85 0.2 90 / 0.7)"
                    : isActive
                      ? "0 0 16px color-mix(in oklab, var(--primary) 50%, transparent)"
                      : "none",
                  transform: isShuffleHighlight ? "scale(1.03)" : "scale(1)",
                }}
              >
                <button
                  onClick={() => !isOut && !isShuffling && onSelect(p.id)}
                  disabled={isOut || isShuffling}
                  className="flex-1 text-left flex items-center gap-3 disabled:cursor-not-allowed"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm text-primary-foreground"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {p.name}
                      {isActive && !isOut && (
                        <span className="ml-2 text-[10px] uppercase tracking-widest text-primary">
                          • playing
                        </span>
                      )}
                      {isOut && (
                        <span className="ml-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                          • answered
                        </span>
                      )}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => onRemove(p.id)}
                  disabled={isShuffling}
                  className="text-muted-foreground hover:text-destructive transition-colors text-lg leading-none px-2 disabled:opacity-30"
                  aria-label={`Remove ${p.name}`}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
