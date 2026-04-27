import { useState } from "react";
import type { Player } from "@/lib/players";

interface PlayersPanelProps {
  players: Player[];
  currentPlayerId: string | null;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onReset: () => void;
}

const MAX_LIVES = 3;

export function PlayersPanel({
  players,
  currentPlayerId,
  onAdd,
  onRemove,
  onSelect,
  onReset,
}: PlayersPanelProps) {
  const [name, setName] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
  };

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

      {players.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-2">
          Add a player to start. Each player gets {MAX_LIVES} lives — answer the question or use a life to pass.
        </p>
      ) : (
        <ul className="space-y-2">
          {players.map((p) => {
            const isActive = p.id === currentPlayerId;
            const isOut = p.lives <= 0;
            return (
              <li
                key={p.id}
                className="flex items-center gap-3 p-3 rounded-xl border transition-all"
                style={{
                  borderColor: isActive
                    ? "color-mix(in oklab, var(--primary) 70%, transparent)"
                    : "var(--border)",
                  background: isActive
                    ? "color-mix(in oklab, var(--primary) 12%, transparent)"
                    : "color-mix(in oklab, var(--secondary) 30%, transparent)",
                  opacity: isOut ? 0.5 : 1,
                }}
              >
                <button
                  onClick={() => !isOut && onSelect(p.id)}
                  disabled={isOut}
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
                      {isActive && (
                        <span className="ml-2 text-[10px] uppercase tracking-widest text-primary">
                          • playing
                        </span>
                      )}
                      {isOut && (
                        <span className="ml-2 text-[10px] uppercase tracking-widest text-destructive">
                          • out
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: MAX_LIVES }).map((_, i) => (
                        <span
                          key={i}
                          className="text-sm transition-all"
                          style={{
                            filter: i < p.lives ? "none" : "grayscale(1) opacity(0.3)",
                          }}
                        >
                          ❤️
                        </span>
                      ))}
                      <span className="text-xs text-muted-foreground ml-2">
                        {p.answered} answered
                        {p.passed > 0 && ` · ${p.passed} passed`}
                      </span>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => onRemove(p.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors text-lg leading-none px-2"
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
