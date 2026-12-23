import { useCallback, useEffect, useRef, type RefObject } from "react";

type Rocket = { x: number; y0: number; x1: number; y1: number; t: number; rise: number; size: number; kind: Kind };
type Spark = { x: number; y: number; vx: number; vy: number; drag: number; fall: number; t: number; life: number; w: number; tail: number; rgb: string; blink: number };
type Flash = { x: number; y: number; t: number; r: number };
/** `peony`: esfera cheia; `ring`: dois anéis de raios, como o desenho do Figma; `willow`: fios que caem */
type Kind = "peony" | "ring" | "willow";

const NIGHT = ["255,241,208", "242,207,140", "226,178,98", "196,143,66"];
const DAY = ["214,158,62", "201,146,56", "184,128,44", "156,109,45"]; // no branco, o dourado precisa ser mais fechado
const KINDS: Kind[] = ["ring", "peony", "ring", "willow", "peony"];
const EVERY = [950, 1600]; // ms entre um disparo e outro
const pick = <T,>(list: T[]) => list[(Math.random() * list.length) | 0];
const between = (a: number, b: number) => a + Math.random() * (b - a);

type Options = {
  /** ms até a primeira leva */
  startAt: number;
  /** Abaixo desta altura o foguete ainda não acende, para não riscar textos */
  floor?: number;
  /** Tamanho dos estouros e, junto, a pressa da subida */
  scale?: number;
  /** ms depois dos quais não sobe mais nenhum */
  until?: number;
  /** Sobre fundo branco */
  light?: boolean;
};

/**
 * Fogos com física: o foguete sobe freando, estoura num clarão e as faíscas perdem velocidade no ar,
 * caem com a gravidade e piscam até apagar. `spots`: onde estouram, em px da tela de W × H.
 * Devolve `volley(n)`, que solta n de uma vez.
 */
export function useFireworks(canvas: RefObject<HTMLCanvasElement>, W: number, H: number, spots: [number, number][], { startAt, floor = H + 48, scale = 1, until = Infinity, light = false }: Options) {
  const rockets = useRef<Rocket[]>([]);
  const last = useRef(-1);
  const shots = useRef(0);

  const launch = useCallback(
    (delay = 0) => {
      let i = last.current;
      while (i === last.current) i = (Math.random() * spots.length) | 0; // nunca duas vezes seguidas no mesmo lugar
      last.current = i;
      const x1 = spots[i][0] + between(-14, 14);
      rockets.current.push({
        x: x1 + between(-26, 26),
        y0: H + 8,
        x1,
        y1: spots[i][1] + between(-16, 16),
        t: -delay,
        rise: between(0.8, 1.05) * Math.min(1, scale),
        size: between(0.9, 1.35) * scale,
        kind: KINDS[shots.current++ % KINDS.length],
      });
    },
    [spots, H, scale],
  );

  const volley = useCallback(
    (n: number) => {
      for (let i = 0; i < n; i++) launch(i * 0.32);
    },
    [launch],
  );

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const GOLD = light ? DAY : NIGHT;
    let sparks: Spark[] = [];
    let flashes: Flash[] = [];
    let raf = 0;
    let before = 0;
    let wait = startAt / 1000;
    let left = until / 1000;
    let first = true;

    const burst = ({ x1: x, y1: y, size, kind }: Rocket) => {
      flashes.push({ x, y, t: 0, r: 46 * size });
      const add = (a: number, v: number, o: Partial<Spark>) =>
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.4, fall: 26, t: 0, life: 1.6, w: 1.3, tail: 0.075, rgb: pick(GOLD), blink: Math.random() * 6, ...o });
      if (kind === "ring") {
        const turn = Math.random() * 6.28;
        for (const [n, v] of [[18, 120], [18, 74], [10, 30]])
          for (let i = 0; i < n; i++) add(turn + ((i + (v === 74 ? 0.5 : 0)) / n) * 6.283, v * size * between(0.96, 1.04), { life: between(1.4, 1.8), tail: 0.085, rgb: GOLD[1] });
        return;
      }
      const willow = kind === "willow";
      for (let i = 0; i < (willow ? 54 : 84); i++) {
        // direção sorteada numa esfera: visto de frente, o miolo fica mais denso que a borda
        const depth = Math.sqrt(1 - (Math.random() * 2 - 1) ** 2);
        add(Math.random() * 6.283, (willow ? 108 : 126) * size * depth * between(0.9, 1.06), willow ? { life: between(1.9, 2.6), drag: 2.1, fall: 46, tail: 0.17, w: 1.1 } : { life: between(1.3, 1.95), w: between(0.9, 1.6) });
      }
    };

    const streak = (x: number, y: number, dx: number, dy: number, w: number, rgb: string, a: number) => {
      ctx.lineWidth = w;
      ctx.strokeStyle = `rgba(${rgb},${a * 0.32})`;
      ctx.beginPath();
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb},${a})`;
      ctx.beginPath();
      ctx.moveTo(x - dx * 0.4, y - dy * 0.4);
      ctx.lineTo(x + 0.01, y);
      ctx.stroke();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - (before || now)) / 1000, 0.05);
      before = now;
      wait -= dt;
      left -= dt;
      if (wait <= 0 && left > 0) {
        if (first) volley(2);
        else launch();
        first = false;
        wait = between(EVERY[0], EVERY[1]) / 1000;
      }

      const px = Math.round(el.getBoundingClientRect().width * window.devicePixelRatio);
      if (px && el.width !== px) {
        el.width = px;
        el.height = Math.round((px * H) / W);
      }
      const k = el.width / W;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      ctx.lineCap = "round";

      rockets.current = rockets.current.filter((r) => {
        r.t += dt;
        if (r.t < 0) return true;
        const at = (t: number) => {
          const e = 1 - (1 - Math.max(0, Math.min(t / r.rise, 1))) ** 2;
          return [r.x + (r.x1 - r.x) * e, r.y0 + (r.y1 - r.y0) * e];
        };
        if (r.t >= r.rise) {
          burst(r);
          return false;
        }
        const [x, y] = at(r.t);
        const [bx, by] = at(r.t - 0.07);
        const lit = Math.max(0, Math.min((floor - Math.max(y, by)) / 40, 1));
        if (!lit) return true;
        streak(x, y, x - bx, y - by, 1.4, GOLD[0], lit * 0.85 * (1 - (r.t / r.rise) ** 4 * 0.7));
        // poeira que fica no caminho
        if (Math.random() < dt * 45)
          sparks.push({ x, y, vx: between(-7, 7), vy: between(0, 16), drag: 2, fall: 30, t: 0, life: between(0.25, 0.5), w: 0.8, tail: 0.02, rgb: GOLD[2], blink: 0 });
        return true;
      });

      flashes = flashes.filter((f) => {
        f.t += dt;
        const a = 1 - f.t / 0.42;
        if (a <= 0) return false;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, light ? `rgba(242,207,140,${0.5 * a})` : `rgba(255,244,214,${0.6 * a})`);
        g.addColorStop(0.25, `rgba(242,207,140,${0.22 * a})`);
        g.addColorStop(1, "rgba(242,207,140,0)");
        ctx.fillStyle = g;
        ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        return true;
      });

      sparks = sparks.filter((s) => {
        s.t += dt;
        const p = s.t / s.life;
        if (p >= 1) return false;
        const slow = Math.exp(-s.drag * dt);
        s.vx *= slow;
        s.vy = s.vy * slow + s.fall * dt * 1.6;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const fade = p < 0.45 ? 1 : 1 - (p - 0.45) / 0.55;
        const twinkle = p < 0.5 ? 1 : 0.7 + 0.3 * Math.sin(s.t * 18 + s.blink);
        const grow = Math.min(1, s.t / s.tail); // o rastro não passa do centro do estouro
        streak(s.x, s.y, s.vx * s.tail * grow, s.vy * s.tail * grow, s.w, s.rgb, fade * twinkle);
        return true;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      rockets.current = [];
    };
  }, [canvas, W, H, startAt, floor, scale, until, light, launch, volley]);

  return volley;
}
