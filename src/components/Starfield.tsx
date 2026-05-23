import { useEffect, useRef } from "react";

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
  translateX: string;
  translateY: string;
  angle: string;
  length: number;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Starfield() {
  const rand = mulberry32(42);

  const stars: Star[] = Array.from({ length: 140 }, (_, i) => ({
    id: i,
    top: `${rand() * 100}%`,
    left: `${rand() * 100}%`,
    size: rand() < 0.85 ? 1 + rand() * 1.2 : 2.2 + rand() * 1.8,
    delay: `-${(rand() * 6).toFixed(2)}s`,
    duration: `${(2.5 + rand() * 4).toFixed(2)}s`,
    opacity: 0.35 + rand() * 0.6,
  }));

  const shooters: Shooter[] = Array.from({ length: 8 }, (_, i) => {
    const angleDeg = 18 + rand() * 20;
    const distVw = 35 + rand() * 25;
    const rad = (angleDeg * Math.PI) / 180;
    return {
      id: i,
      top: `${-5 + rand() * 40}%`,
      left: `${-15 + rand() * 55}%`,
      delay: `${(i * 2.1 + rand() * 4).toFixed(2)}s`,
      duration: `${(1.2 + rand() * 1.2).toFixed(2)}s`,
      translateX: `${(Math.cos(rad) * distVw).toFixed(2)}vw`,
      translateY: `${(Math.sin(rad) * distVw).toFixed(2)}vw`,
      angle: `${angleDeg.toFixed(1)}deg`,
      length: 110 + Math.floor(rand() * 100),
    };
  });

  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{
        background:
          "radial-gradient(ellipse at 12% 10%, oklch(0.92 0.08 220 / 0.45), transparent 32%), radial-gradient(ellipse at 85% 25%, oklch(0.5 0.18 250 / 0.4), transparent 50%), linear-gradient(180deg, oklch(0.1 0.06 260) 0%, oklch(0.16 0.08 255) 55%, oklch(0.22 0.1 245) 100%)",
      }}
    >
      {/* Sun glow */}
      <div
        className="absolute"
        style={{
          top: "6%", left: "8%",
          width: 160, height: 160,
          background: "radial-gradient(circle, oklch(0.98 0.04 220 / 0.95) 0%, oklch(0.85 0.14 220 / 0.5) 25%, transparent 65%)",
          filter: "blur(2px)",
          animation: "pulseGlow 5s ease-in-out infinite",
        }}
      />

      {/* Nebula blobs */}
      <div className="absolute rounded-full blur-3xl opacity-40" style={{ top: "45%", left: "70%", width: 260, height: 260, background: "radial-gradient(circle, oklch(0.55 0.2 320 / 0.6), transparent 70%)" }} />
      <div className="absolute rounded-full blur-3xl opacity-30" style={{ top: "70%", left: "10%", width: 320, height: 320, background: "radial-gradient(circle, oklch(0.6 0.18 200 / 0.55), transparent 70%)" }} />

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
            boxShadow: s.size > 2.5
              ? "0 0 6px oklch(0.95 0.08 220 / 0.9), 0 0 12px oklch(0.85 0.14 220 / 0.5)"
              : "0 0 3px oklch(1 0 0 / 0.6)",
            animation: `twinkle ${s.duration} ease-in-out ${s.delay} infinite`,
          }}
        />
      ))}

      {/* Shooting stars */}
      {shooters.map((sh) => (
        <div
          key={sh.id}
          className="absolute"
          style={{
            top: sh.top,
            left: sh.left,
            opacity: 0,
            animation: `shootingStar ${sh.duration} ease-in ${sh.delay} infinite`,
            ["--shoot-tx" as string]: sh.translateX,
            ["--shoot-ty" as string]: sh.translateY,
          }}
        >
          {/* Trail */}
          <div
            style={{
              width: sh.length,
              height: 2,
              borderRadius: 9999,
              transformOrigin: "right center",
              transform: `rotate(${sh.angle})`,
              background: "linear-gradient(to right, transparent 0%, rgba(180,220,255,0.15) 35%, rgba(200,230,255,0.65) 75%, rgba(255,255,255,0.95) 100%)",
              boxShadow: "0 0 4px rgba(180,220,255,0.5), 0 0 8px rgba(150,200,255,0.3)",
              position: "relative",
            }}
          >
            {/* Head glow */}
            <div
              style={{
                position: "absolute",
                right: -2,
                top: "50%",
                transform: "translateY(-50%)",
                width: 4,
                height: 4,
                borderRadius: "50%",
                background: "white",
                boxShadow: "0 0 6px rgba(180,220,255,0.95), 0 0 14px rgba(150,200,255,0.7), 0 0 24px rgba(120,180,255,0.5)",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}