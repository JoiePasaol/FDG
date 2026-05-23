import { useEffect, useState, useRef } from "react";
import type { Player } from "@/lib/players";
import { sfx } from "@/lib/sounds";

interface PlayerRevealProps {
  player: Player | null;
  onDone: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  shape: "rect" | "circle" | "strip";
  w: number;
  h: number;
  rot: number;
  rotSpeed: number;
  opacity: number;
}

const COLORS = [
  "#ff4d6d", "#ff9500", "#ffcc00", "#4ade80",
  "#38bdf8", "#a78bfa", "#f472b6", "#34d399",
  "#fb923c", "#60a5fa", "#e879f9", "#facc15",
];

function makeParticle(id: number, cw: number, ch: number, burst: boolean): Particle {
  const shape = (["rect", "circle", "strip"] as const)[Math.floor(Math.random() * 3)];
  let x: number, y: number, vx: number, vy: number;

  if (burst) {
    const left = Math.random() < 0.5;
    x = left ? cw * 0.1 : cw * 0.9;
    y = ch;
    const angle = left
      ? -(40 + Math.random() * 60) * (Math.PI / 180)
      : -(120 + Math.random() * 60) * (Math.PI / 180);
    const speed = 12 + Math.random() * 14;
    vx = Math.cos(angle) * speed;
    vy = Math.sin(angle) * speed;
  } else {
    x = Math.random() * cw;
    y = -10;
    vx = (Math.random() - 0.5) * 3;
    vy = 2 + Math.random() * 4;
  }

  return {
    id, x, y, vx, vy,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape,
    w: shape === "strip" ? 4 : 7 + Math.random() * 7,
    h: shape === "strip" ? 16 + Math.random() * 10 : 7 + Math.random() * 7,
    rot: Math.random() * 360,
    rotSpeed: (Math.random() - 0.5) * 10,
    opacity: 1,
  };
}

function ConfettiCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let idCounter = 0;
    let frameCount = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    if (active) {
      const cw = canvas.width;
      const ch = canvas.height;
      for (let i = 0; i < 120; i++) {
        particles.push(makeParticle(idCounter++, cw, ch, true));
      }
    }

    const tick = () => {
      if (!active) return;
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      frameCount++;
      if (frameCount < 180 && frameCount % 2 === 0) {
        for (let i = 0; i < 5; i++) {
          particles.push(makeParticle(idCounter++, cw, ch, false));
        }
      }

      particles = particles.filter((p) => {
        p.vy += 0.35;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        if (p.y > ch - 60) p.opacity = Math.max(0, p.opacity - 0.04);
        if (p.y > ch + 20 || p.opacity <= 0) return false;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
        return true;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 55,
        pointerEvents: "none",
      }}
    />
  );
}

export function PlayerReveal({ player, onDone }: PlayerRevealProps) {
  const [phase, setPhase] = useState<"idle" | "enter" | "hold" | "exit">("idle");

  useEffect(() => {
    if (!player) {
      setPhase("idle");
      return;
    }

    setPhase("enter");
    sfx.confettiPop(); // 🎉 fire sound immediately on reveal

    const holdTimer = setTimeout(() => setPhase("hold"), 50);
    const exitTimer = setTimeout(() => setPhase("exit"), 5000);
    const doneTimer = setTimeout(() => {
      setPhase("idle");
      onDone();
    }, 5700);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [player]);

  if (phase === "idle" || !player) return null;

  const visible = phase === "enter" || phase === "hold";

  return (
    <>
      <ConfettiCanvas active={visible} />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{
          background: "rgba(0,0,0,0.82)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          opacity: visible ? 1 : 0,
          transition: "opacity 700ms cubic-bezier(0.4,0,0.2,1)",
          pointerEvents: visible ? "auto" : "none",
        }}
        onClick={onDone}
      >
        {/* Glow ring */}
        <div
          className="absolute rounded-full"
          style={{
            width: 520,
            height: 520,
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--primary) 40%, transparent) 0%, transparent 70%)",
            transform: visible ? "scale(1)" : "scale(0.6)",
            opacity: visible ? 1 : 0,
            transition: "transform 600ms cubic-bezier(0.34,1.56,0.64,1), opacity 600ms ease",
          }}
        />

        {/* Card */}
        <div
          className="relative flex flex-col items-center gap-8 rounded-3xl"
          style={{
            padding: "48px 56px",
            background: "color-mix(in oklab, var(--background) 70%, transparent)",
            border: "1px solid color-mix(in oklab, var(--primary) 40%, transparent)",
            boxShadow:
              "0 0 80px color-mix(in oklab, var(--primary) 35%, transparent), 0 32px 80px rgba(0,0,0,0.6)",
            transform: visible ? "scale(1) translateY(0)" : "scale(0.75) translateY(32px)",
            opacity: visible ? 1 : 0,
            transition: "transform 600ms cubic-bezier(0.34,1.56,0.64,1), opacity 600ms ease",
            minWidth: 360,
            maxWidth: "90vw",
          }}
          onClick={(e) => e.stopPropagation()}
        >

          {/* Avatar */}
          <div
            className="relative rounded-full overflow-hidden flex items-center justify-center font-display font-bold text-primary-foreground"
            style={{
              width: 200,
              height: 200,
              fontSize: 72,
              background: player.image ? undefined : "var(--gradient-primary)",
              boxShadow:
                "0 0 0 5px color-mix(in oklab, var(--primary) 50%, transparent), 0 0 48px color-mix(in oklab, var(--primary) 45%, transparent)",
              transform: visible ? "scale(1)" : "scale(0.5)",
              opacity: visible ? 1 : 0,
              transition:
                "transform 650ms 80ms cubic-bezier(0.34,1.56,0.64,1), opacity 400ms 80ms ease",
            }}
          >
            {player.image ? (
              <img src={player.image} alt={player.name} className="w-full h-full object-cover" />
            ) : (
              player.name.charAt(0).toUpperCase()
            )}
          </div>

          {/* Name */}
          <div className="text-center space-y-2">
            <p
              className="uppercase tracking-[0.25em] font-semibold"
              style={{
                fontSize: 13,
                color: "var(--primary)",
                opacity: visible ? 1 : 0,
                transition: "opacity 400ms 300ms ease",
              }}
            >
              Selected Player
            </p>
            <h2
              className="font-display font-bold text-foreground"
              style={{
                fontSize: 42,
                lineHeight: 1.1,
                transform: visible ? "translateY(0)" : "translateY(12px)",
                opacity: visible ? 1 : 0,
                transition:
                  "transform 500ms 250ms cubic-bezier(0.34,1.56,0.64,1), opacity 400ms 250ms ease",
              }}
            >
              {player.name}
            </h2>
          </div>

          {/* Countdown bar */}
          <div
            className="w-full rounded-full overflow-hidden"
            style={{ height: 4, background: "var(--border)" }}
          >
            <div
              style={{
                height: "100%",
                background: "var(--gradient-primary)",
                width: phase === "hold" || phase === "exit" ? "0%" : "100%",
                transition: phase === "hold" ? "width 5000ms linear" : "none",
              }}
            />
          </div>

          <p className="text-sm text-muted-foreground">Tap anywhere to dismiss</p>
        </div>
      </div>
    </>
  );
}