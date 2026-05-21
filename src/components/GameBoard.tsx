import { useEffect, useRef, useState, useCallback } from "react";
import { CATEGORIES, CATEGORY_ORDER, type CategoryId } from "@/lib/questions";
import { sfx } from "@/lib/sounds";

// Board geometry (logical units - SVG viewBox)
const BOARD_W = 480;
const BOARD_H = 680;
const PIN_RADIUS = 6;
const BALL_RADIUS = 11;
const GRAVITY = 0.32;
const RESTITUTION = 0.62;
const FRICTION = 0.992;
const MAX_VEL = 11;

interface Pin {
  x: number;
  y: number;
}

// Build a pyramid-ish grid of pins
const PINS: Pin[] = (() => {
  const pins: Pin[] = [];
  const rows = 9;
  const startY = 130;
  const rowGap = 50;
  const colGap = 48;
  for (let r = 0; r < rows; r++) {
    const isOffset = r % 2 === 1;
    const cols = isOffset ? 8 : 9;
    const totalW = (cols - 1) * colGap;
    const startX = (BOARD_W - totalW) / 2;
    for (let c = 0; c < cols; c++) {
      pins.push({ x: startX + c * colGap, y: startY + r * rowGap });
    }
  }
  return pins;
})();

// 4 slots at the bottom = 4 categories
const SLOT_COUNT = 4;
const SLOT_HEIGHT = 90;
const SLOT_Y = BOARD_H - SLOT_HEIGHT;
const SLOT_WIDTH = BOARD_W / SLOT_COUNT;
// dividers between slots
const DIVIDERS = Array.from({ length: SLOT_COUNT - 1 }, (_, i) => (i + 1) * SLOT_WIDTH);

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface GameBoardProps {
  onLand: (category: CategoryId) => void;
  isOpen: boolean;
  disabled?: boolean;
  disabledLabel?: string;
}

export function GameBoard({ onLand, isOpen, disabled, disabledLabel }: GameBoardProps) {
  const [ball, setBall] = useState<BallState | null>(null);
  const [leverPulled, setLeverPulled] = useState(false);
  const [activeSlot, setActiveSlot] = useState<CategoryId | null>(null);
  const rafRef = useRef<number | null>(null);
  const ballRef = useRef<BallState | null>(null);
  const landedRef = useRef(false);

  const drop = useCallback(() => {
    if (ballRef.current || isOpen || disabled) return;
    sfx.prime();
    sfx.lever();
    setLeverPulled(true);
    setActiveSlot(null);
    landedRef.current = false;
    setTimeout(() => setLeverPulled(false), 400);

    // Slight horizontal randomness from the top
    const startX = BOARD_W / 2 + (Math.random() - 0.5) * 20;
    const newBall: BallState = {
      x: startX,
      y: 40,
      vx: (Math.random() - 0.5) * 1.2,
      vy: 0,
    };
    ballRef.current = newBall;
    setBall(newBall);
  }, [isOpen, disabled]);

  // physics loop
  useEffect(() => {
    const step = () => {
      const b = ballRef.current;
      if (!b) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      // gravity
      b.vy += GRAVITY;
      // friction (air)
      b.vx *= FRICTION;

      // clamp velocity
      b.vx = Math.max(-MAX_VEL, Math.min(MAX_VEL, b.vx));
      b.vy = Math.max(-MAX_VEL, Math.min(MAX_VEL, b.vy));

      b.x += b.vx;
      b.y += b.vy;

      // walls
      if (b.x - BALL_RADIUS < 4) {
        b.x = 4 + BALL_RADIUS;
        b.vx = -b.vx * RESTITUTION;
      }
      if (b.x + BALL_RADIUS > BOARD_W - 4) {
        b.x = BOARD_W - 4 - BALL_RADIUS;
        b.vx = -b.vx * RESTITUTION;
      }

      // pins collision
      for (const p of PINS) {
        const dx = b.x - p.x;
        const dy = b.y - p.y;
        const dist = Math.hypot(dx, dy);
        const minDist = PIN_RADIUS + BALL_RADIUS;
        if (dist < minDist && dist > 0) {
          const nx = dx / dist;
          const ny = dy / dist;
          // separate
          const overlap = minDist - dist;
          b.x += nx * overlap;
          b.y += ny * overlap;
          // reflect velocity
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * RESTITUTION;
          b.vy = (b.vy - 2 * dot * ny) * RESTITUTION;
          // tiny random nudge so it never gets stuck
          b.vx += (Math.random() - 0.5) * 0.4;
          sfx.pin();
        }
      }

      // slot dividers (vertical walls in the funnel area)
      if (b.y > SLOT_Y - 30) {
        for (const dx of DIVIDERS) {
          const distX = b.x - dx;
          if (Math.abs(distX) < BALL_RADIUS + 3 && b.y > SLOT_Y - 10) {
            b.x = dx + Math.sign(distX) * (BALL_RADIUS + 3);
            b.vx = -b.vx * RESTITUTION;
          }
        }
      }

      // landed in slot?
      if (b.y > BOARD_H - 30 && !landedRef.current) {
        const slotIndex = Math.min(
          SLOT_COUNT - 1,
          Math.max(0, Math.floor(b.x / SLOT_WIDTH)),
        );
        const cat = CATEGORY_ORDER[slotIndex];
        landedRef.current = true;
        setActiveSlot(cat);
        sfx.land();
        // small settle delay before opening modal
        setTimeout(() => {
          onLand(cat);
          // remove ball after another beat so user sees it
          setTimeout(() => {
            ballRef.current = null;
            setBall(null);
            setActiveSlot(null);
          }, 600);
        }, 450);
      }

      // floor safety
      if (b.y > BOARD_H + 40) {
        ballRef.current = null;
        setBall(null);
      }

      // commit react state (lightweight - just position object)
      setBall({ ...b });
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [onLand]);

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Lever */}
      <div className="flex items-center gap-4">
        <button
          onClick={drop}
          disabled={!!ball || isOpen || disabled}
          title={disabled && disabledLabel ? disabledLabel : undefined}
          className="group relative px-8 py-4 rounded-full font-display font-semibold text-lg
                     text-primary-foreground
                     transition-[transform,box-shadow] duration-300
                     hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
                     disabled:hover:scale-100"
          style={{
            background: "var(--gradient-primary)",
            boxShadow: "var(--shadow-glow-primary)",
          }}
        >
          <span className="relative z-10 flex items-center gap-2">
            <span
              className="inline-block transition-transform duration-300"
              style={{
                transform: leverPulled ? "translateY(4px) rotate(-12deg)" : "translateY(0) rotate(0)",
              }}
            >
              🎰
            </span>
            {ball
              ? "Falling..."
              : disabled && disabledLabel
                ? disabledLabel
                : "Pull the Lever"}
          </span>
          <span
            className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: "linear-gradient(135deg, oklch(1 0 0 / 0.2), transparent)",
            }}
          />
        </button>
      </div>

      {/* Board */}
      <div
        className="relative w-full max-w-[480px] glass-panel rounded-[2rem] p-3"
        style={{ boxShadow: "var(--shadow-glow-primary), var(--shadow-glow-soft)" }}
      >
        <svg
          viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
          className="w-full h-auto rounded-[1.6rem] block"
          style={{ background: "transparent" }}
        >
          <defs>
            <radialGradient id="ballGrad" cx="30%" cy="30%">
              <stop offset="0%" stopColor="oklch(1 0 0)" />
              <stop offset="70%" stopColor="oklch(0.96 0.02 220)" />
              <stop offset="100%" stopColor="oklch(0.82 0.08 220)" />
            </radialGradient>
            <radialGradient id="pinGrad" cx="35%" cy="35%">
              <stop offset="0%" stopColor="oklch(0.978 0.002 247)" />
              <stop offset="100%" stopColor="oklch(0.78 0.14 215)" />
            </radialGradient>
            <filter id="ballGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="pinGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Decorative top arc */}
          <path
            d={`M 20 60 Q ${BOARD_W / 2} 0 ${BOARD_W - 20} 60`}
            stroke="oklch(0.554 0.224 28 / 0.6)"
            strokeWidth="2"
            fill="none"
          />

          {/* Pins */}
          {PINS.map((p, i) => (
            <g key={i} filter="url(#pinGlow)">
              <circle cx={p.x} cy={p.y} r={PIN_RADIUS} fill="url(#pinGrad)" />
              <circle cx={p.x - 1.5} cy={p.y - 1.5} r={1.8} fill="oklch(1 0 0 / 0.7)" />
            </g>
          ))}

          {/* Slot dividers */}
          {DIVIDERS.map((dx, i) => (
            <rect
              key={i}
              x={dx - 1.5}
              y={SLOT_Y - 20}
              width="3"
              height={SLOT_HEIGHT + 20}
              rx="1.5"
              fill="oklch(0.554 0.224 28 / 0.6)"
            />
          ))}

          {/* Slots */}
          {CATEGORY_ORDER.map((catId, i) => {
            const cat = CATEGORIES[catId];
            const x = i * SLOT_WIDTH;
            const isActive = activeSlot === catId;
            return (
              <g key={catId}>
                <rect
                  x={x + 4}
                  y={SLOT_Y}
                  width={SLOT_WIDTH - 8}
                  height={SLOT_HEIGHT - 6}
                  rx="14"
                  fill={`color-mix(in oklab, ${cat.color} 30%, transparent)`}
                  stroke={cat.color}
                  strokeWidth={isActive ? 3 : 1.5}
                  style={{
                    filter: isActive
                      ? `drop-shadow(0 0 18px ${cat.color})`
                      : `drop-shadow(0 0 6px color-mix(in oklab, ${cat.color} 60%, transparent))`,
                    transition: "all 0.3s ease",
                  }}
                />
                <text
                  x={x + SLOT_WIDTH / 2}
                  y={SLOT_Y + 38}
                  textAnchor="middle"
                  fontSize="26"
                  style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.4))" }}
                >
                  {cat.emoji}
                </text>
                <text
                  x={x + SLOT_WIDTH / 2}
                  y={SLOT_Y + 64}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="600"
                  fill="oklch(0.978 0.002 247)"
                  fontFamily="var(--font-display)"
                >
                  {cat.label}
                </text>
              </g>
            );
          })}

          {/* Ball */}
          {ball && (
            <g filter="url(#ballGlow)">
              <circle
                cx={ball.x}
                cy={ball.y}
                r={BALL_RADIUS + 10}
                fill="oklch(0.7 0.18 240 / 0.55)"
              />
              <circle
                cx={ball.x}
                cy={ball.y}
                r={BALL_RADIUS + 5}
                fill="oklch(0.85 0.15 230 / 0.7)"
              />
              <circle cx={ball.x} cy={ball.y} r={BALL_RADIUS} fill="url(#ballGrad)" />
              <circle
                cx={ball.x - 3}
                cy={ball.y - 3}
                r={3}
                fill="oklch(1 0 0 / 0.95)"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
