import { useMemo } from "react";

interface Star {
  id: number;
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
}

interface Shooter {
  id: number;
  top: string;
  left: string;
  delay: string;
  duration: string;
  dx: string;
  dy: string;
  angle: string;
  length: number;
}

// Seeded pseudo-random so SSR + CSR match
function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Starfield() {
  const { stars, shooters } = useMemo(() => {
    const rand = mulberry32(42);
    const stars: Star[] = Array.from({ length: 140 }, (_, i) => ({
      id: i,
      top: `${rand() * 100}%`,
      left: `${rand() * 100}%`,
      size: rand() < 0.85 ? 1 + rand() * 1.2 : 2 + rand() * 2,
      delay: `${rand() * 6}s`,
      duration: `${2.5 + rand() * 4}s`,
      opacity: 0.35 + rand() * 0.6,
    }));

    const shooters: Shooter[] = Array.from({ length: 6 }, (_, i) => {
      const angleDeg = -25 + rand() * 20; // -25° to -5° (down-right slant)
      const dist = 90 + rand() * 40;
      const rad = (angleDeg * Math.PI) / 180;
      return {
        id: i,
        top: `${rand() * 55}%`,
        left: `${-10 + rand() * 30}%`,
        delay: `${i * 2.4 + rand() * 3}s`,
        duration: `${1.6 + rand() * 1.4}s`,
        dx: `${Math.cos(rad) * dist}vw`,
        dy: `${Math.sin(rad) * dist * -1}vh`,
        angle: `${angleDeg}deg`,
        length: 120 + Math.floor(rand() * 140),
      };
    });

    return { stars, shooters };
  }, []);

  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{
        background:
          "radial-gradient(ellipse at 12% 10%, oklch(0.92 0.08 220 / 0.45), transparent 32%), radial-gradient(ellipse at 85% 25%, oklch(0.5 0.18 250 / 0.4), transparent 50%), linear-gradient(180deg, oklch(0.1 0.06 260) 0%, oklch(0.16 0.08 255) 55%, oklch(0.22 0.1 245) 100%)",
      }}
    >
      {/* Sun / bright star glow top-left */}
      <div
        className="absolute"
        style={{
          top: "6%",
          left: "8%",
          width: 160,
          height: 160,
          background:
            "radial-gradient(circle, oklch(0.98 0.04 220 / 0.95) 0%, oklch(0.85 0.14 220 / 0.5) 25%, transparent 65%)",
          filter: "blur(2px)",
          animation: "pulseGlow 5s ease-in-out infinite",
        }}
      />

      {/* Distant nebula blobs */}
      <div
        className="absolute rounded-full blur-3xl opacity-40"
        style={{
          top: "45%",
          left: "70%",
          width: 260,
          height: 260,
          background: "radial-gradient(circle, oklch(0.55 0.2 320 / 0.6), transparent 70%)",
          animation: "driftSlow 14s ease-in-out infinite",
        }}
      />
      <div
        className="absolute rounded-full blur-3xl opacity-30"
        style={{
          top: "70%",
          left: "10%",
          width: 320,
          height: 320,
          background: "radial-gradient(circle, oklch(0.6 0.18 200 / 0.55), transparent 70%)",
          animation: "driftSlow 18s ease-in-out infinite reverse",
        }}
      />

      {/* Stars */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            background: "oklch(1 0.02 220)",
            opacity: s.opacity,
            boxShadow:
              s.size > 2
                ? "0 0 6px oklch(0.95 0.08 220 / 0.9), 0 0 12px oklch(0.85 0.14 220 / 0.5)"
                : "0 0 3px oklch(1 0 0 / 0.6)",
            animation: `twinkle ${s.duration} ease-in-out ${s.delay} infinite`,
          }}
        />
      ))}

      {/* Shooting stars */}
      {shooters.map((s) => (
        <span
          key={`shoot-${s.id}`}
          className="absolute"
          style={
            {
              top: s.top,
              left: s.left,
              width: s.length,
              height: 2,
              background:
                "linear-gradient(90deg, transparent 0%, oklch(0.95 0.08 220 / 0.9) 60%, oklch(1 0.02 220) 100%)",
              borderRadius: 999,
              filter: "drop-shadow(0 0 6px oklch(0.85 0.14 220 / 0.9))",
              transformOrigin: "right center",
              animation: `shoot ${s.duration} ease-in ${s.delay} infinite`,
              "--dx": s.dx,
              "--dy": s.dy,
              "--angle": s.angle,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
