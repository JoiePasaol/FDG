import { useState, useRef } from "react";
import type { Player } from "@/lib/players";

interface PlayersPanelProps {
  players: Player[];
  currentPlayerId: string | null;
  shufflingId?: string | null;
  isShuffling?: boolean;
  onAdd: (name: string, image?: string) => void;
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
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed, previewImage ?? undefined);
    setName("");
    setPreviewImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const eligibleCount = players.filter((p) => !p.answered).length;

  return (
    <div className="w-full glass-panel rounded-2xl p-5 sm:p-6 space-y-5" style={{ maxWidth: 600 }}>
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

      {/* Add player form */}
      <form onSubmit={submit} className="space-y-2">
        <div className="flex gap-3 items-center">
          {/* Avatar upload button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach profile photo"
            className="w-11 h-11 rounded-full flex-shrink-0 overflow-hidden border-2 border-dashed
                       border-border hover:border-primary/70 transition-colors
                       flex items-center justify-center bg-secondary/40"
          >
            {previewImage ? (
              <img src={previewImage} alt="preview" className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg leading-none">📷</span>
            )}
          </button>

          {/* Name input — flex-1 so it fills available space */}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Add a player name…"
            maxLength={20}
            className="flex-1 min-w-0 px-4 py-3 rounded-full bg-secondary/40 border border-border
                       text-foreground placeholder:text-muted-foreground text-sm
                       focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
          />

          {/* Add button — fixed width so it never squishes */}
          <button
            type="submit"
            disabled={!name.trim()}
            className="flex-shrink-0 w-24 py-3 rounded-full font-semibold text-sm text-primary-foreground
                       transition-transform hover:scale-105 active:scale-95
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            style={{
              background: "var(--gradient-primary)",
              boxShadow: "var(--shadow-glow-primary)",
            }}
          >
            + Add
          </button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />

        {/* Photo attached badge */}
        {previewImage && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground pl-14">
            <span className="text-green-400">✓ Photo attached</span>
            <button
              type="button"
              onClick={() => {
                setPreviewImage(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="text-destructive hover:underline"
            >
              Remove
            </button>
          </div>
        )}
      </form>

      {players.length >= 2 && (
        <button
          onClick={onShuffle}
          disabled={isShuffling || eligibleCount < 2}
          className="w-full px-5 py-4 rounded-full font-semibold text-sm text-primary-foreground
                     transition-transform hover:scale-[1.02] active:scale-95
                     disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{
            background: "var(--gradient-primary)",
            boxShadow: "var(--shadow-glow-primary)",
          }}
        >
          {isShuffling ? "Shuffling…" : "Shuffle"}
        </button>
      )}
      {players.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-2">
          Add players to start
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
                    ? "oklch(46.932% 0.2657 289.988)"
                    : isActive
                      ? "color-mix(in oklab, var(--primary) 80%, transparent)"
                      : "var(--border)",
                  background: isShuffleHighlight
                    ? "color-mix(in oklab, oklch(46.932% 0.2657 289.988) 18%, transparent)"
                    : isActive
                      ? "color-mix(in oklab, var(--primary) 12%, transparent)"
                      : "color-mix(in oklab, var(--secondary) 30%, transparent)",
                  opacity: isOut ? 0.5 : 1,
                  boxShadow: isShuffleHighlight
                    ? "0 0 24px oklch(46.932% 0.2657 289.988 / 0.5)"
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
                  {/* Avatar — photo or initial */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-sm text-primary-foreground overflow-hidden flex-shrink-0"
                    style={!p.image ? { background: "var(--gradient-primary)" } : undefined}
                  >
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      p.name.charAt(0).toUpperCase()
                    )}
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