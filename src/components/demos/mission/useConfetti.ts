import { useCallback, useEffect, useRef, type RefObject } from "react";

const COLORS = [
  "#ff6200",
  "#ffc800",
  "#1b8200",
  "#000d3c",
  "#ffa500",
  "#ff8a3d",
];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  shape: "rect" | "circle" | "strip";
  wobble: number;
  life: number;
};

/** W e H: tamanho da tela em que as posições são dadas. Confete com gravidade, arrasto e giro: cada papel vira de lado enquanto cai */
export function useConfetti(canvas: RefObject<HTMLCanvasElement>, W: number, H: number) {
  const parts = useRef<Particle[]>([]);
  const raf = useRef(0);

  const tick = useCallback(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const k = el.width / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, W, H);
    parts.current = parts.current.filter((p) => p.y < H + 40 && p.life > 0);
    for (const p of parts.current) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.wobble) * 0.6;
      p.y += p.vy;
      p.rot += p.vr;
      p.wobble += 0.12;
      p.life -= 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 40);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.wobble), 1); // o papel vira e mostra a borda
      ctx.fillStyle = p.color;
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    raf.current = parts.current.length ? requestAnimationFrame(tick) : 0;
  }, [canvas, W, H]);

  const burst = useCallback(
    (
      x: number,
      y: number,
      count: number,
      angle: number,
      spread: number,
      speed: [number, number],
    ) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (let i = 0; i < count; i++) {
        const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180;
        const v = speed[0] + Math.random() * (speed[1] - speed[0]);
        const shape =
          Math.random() < 0.2
            ? "circle"
            : Math.random() < 0.35
              ? "strip"
              : "rect";
        parts.current.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          w: shape === "strip" ? 5 : 9 + Math.random() * 7,
          h:
            shape === "strip" ? 18 + Math.random() * 10 : 6 + Math.random() * 6,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          shape,
          wobble: Math.random() * Math.PI * 2,
          life: 220 + Math.random() * 80,
        });
      }
      if (!raf.current) raf.current = requestAnimationFrame(tick);
    },
    [tick],
  );

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return burst;
}
