import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { SlideProps } from "../Deck";
import { at, IMG, useText } from "./shared";

/* About me como um sistema solar: a foto é o sol, os anéis são as órbitas e cada emoji é um planeta
 * andando sobre o seu anel. Clicar num emoji destaca ele (tudo desacelera) enquanto se fala dele. */

/** Centro da foto no board (885 + 72, 403 + 72) */
const CENTER = { x: 957, y: 475 };

/** Anéis, de dentro para fora: os de dentro giram mais rápido (segundos por volta).
 *  Os de fora passam das bordas da tela, pelas laterais e por baixo. */
const RINGS = [
  { r: 150, period: 58 },
  { r: 265, period: 90 },
  { r: 390, period: 128 },
  { r: 530, period: 176 },
  { r: 690, period: 224 },
  { r: 870, period: 280 },
  { r: 1070, period: 344 },
];

/** Cada emoji (na ordem do texto) num anel, começando no ângulo em que está no Figma */
const PLANETS = [
  { ring: 2, x: 719, y: 429 },
  { ring: 0, x: 960, y: 342 },
  { ring: 0, x: 838, y: 374 },
  { ring: 2, x: 893, y: 233 },
  { ring: 1, x: 861, y: 298 },
  { ring: 1, x: 1103, y: 387 },
  { ring: 2, x: 1045, y: 268 },
  { ring: 3, x: 1198, y: 310 },
  { ring: 4, x: 1308, y: 491 },
].map((p) => ({
  ring: p.ring,
  angle: Math.atan2(p.y - CENTER.y, p.x - CENTER.x),
}));

/** Área do título e dos logos: o emoji passa por trás e some um pouco, para o texto continuar legível */
const TEXT_BOX = { left: 660, right: 1260, top: 565, bottom: 800 };
/** Faixa, em px, em que o emoji vai apagando ao se aproximar do texto (e acendendo ao sair) */
const TEXT_FEATHER = 90;
/** Quanto o emoji está atrás do texto: 0 fora, 1 dentro, com transição suave na borda */
const overText = (x: number, y: number) => {
  const dx = Math.max(TEXT_BOX.left - x, 0, x - TEXT_BOX.right);
  const dy = Math.max(TEXT_BOX.top - y, 0, y - TEXT_BOX.bottom);
  const t = Math.min(Math.hypot(dx, dy) / TEXT_FEATHER, 1);
  return 1 - t * t * (3 - 2 * t);
};

/** Número pseudoaleatório fixo (sem Math.random: o desenho é sempre o mesmo) */
const rand = (i: number, n: number) => {
  const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Poeira de estrelas espalhada em volta de cada anel (parada: só os emojis giram) */
const DUST = RINGS.map((ring, k) =>
  Array.from({ length: Math.round(ring.r / 9) }, (_, i) => {
    const a = rand(i + k * 100, 1) * Math.PI * 2;
    const r = ring.r + (rand(i + k * 100, 2) - 0.5) * 56;
    return {
      x: CENTER.x + Math.cos(a) * r,
      y: CENTER.y + Math.sin(a) * r,
      s: 0.8 + rand(i + k * 100, 3) * 1.8,
      o: 0.15 + rand(i + k * 100, 4) * 0.35,
    };
  }),
);

/** Estrelas do fundo num zoom infinito, bem devagar: todas se afastam do centro, as da borda um
 *  pouco mais rápido. Cada uma vive um tempo, some aos poucos e renasce em outro ponto da tela,
 *  então a tela continua com o mesmo tanto de estrelas, sem nunca esvaziar. */
/** Quanto a distância até o centro cresce por segundo (zoom) */
const STAR_ZOOM = 0.007;
/** Velocidade mínima, em px por segundo: as do centro também andam */
const STAR_MIN = 4;
/** Segundos para aparecer e para sumir */
const STAR_FADE = 2.5;
/** Ponto novo da estrela, espalhado pela tela, fora da foto */
const starSpot = (i: number, cycle: number) => {
  for (let n = 0; ; n++) {
    const x = rand(i, 20 + cycle * 4 + n * 97) * 1920;
    const y = rand(i, 21 + cycle * 4 + n * 97) * 1080;
    if (Math.hypot(x - CENTER.x, y - CENTER.y) > 90 || n > 8)
      return { x, y, life: 25 + rand(i, 22 + cycle * 4) * 25 };
  }
};
const STARS = Array.from({ length: 130 }, (_, i) => {
  const spot = starSpot(i, 0);
  return {
    ...spot,
    age: rand(i, 5) * spot.life,
    s: 1.2 + rand(i, 7) * 1.8,
    d: rand(i, 8) * 6,
    o: 0.35 + rand(i, 9) * 0.55,
  };
});
/** Quanto a estrela aparece (entra e sai devagar) e o tamanho, que cresce um pouco longe do centro */
const starLook = (
  x: number,
  y: number,
  age: number,
  life: number,
  size: number,
) => ({
  r: (size / 2) * (0.7 + (0.5 * Math.hypot(x - CENTER.x, y - CENTER.y)) / 1100),
  a: Math.min(age / STAR_FADE, (life - age) / STAR_FADE, 1),
});

/** Largura do card que abre ao clicar num emoji */
const NOTE_W = 300;

/** Estrela cadente: de vez em quando uma risca a parte de cima da tela, rápida, com rastro */
const METEOR = {
  /** Intervalo entre uma e outra, em segundos (sorteado entre os dois) */
  gap: [5, 11],
  /** Velocidade, em px por segundo */
  speed: 1200,
  /** Duração, em segundos (sorteada entre os dois) */
  dur: [0.6, 0.9],
  /** Comprimento máximo do rastro */
  tail: 220,
};
const between = ([lo, hi]: number[]) => lo + Math.random() * (hi - lo);

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

export function AboutMe({ active }: SlideProps) {
  const t = useText().about;
  const [focus, setFocus] = useState<number | null>(null);
  const focusRef = useRef<number | null>(null);
  focusRef.current = focus;

  const planetRefs = useRef<(HTMLButtonElement | null)[]>([]);
  /** Card do emoji em destaque: fica com o último aberto enquanto some */
  const noteRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  /** Posição atual de cada emoji no board, para o card ir junto */
  const planetPos = useRef(PLANETS.map(() => ({ x: CENTER.x, y: CENTER.y })));
  const rootRef = useRef<HTMLDivElement>(null);
  const systemRef = useRef<SVGGElement>(null);
  const starsRef = useRef<SVGGElement>(null);
  const meteorsRef = useRef<SVGGElement>(null);
  const meteorRef = useRef<SVGLineElement>(null);
  const meteorHeadRef = useRef<SVGCircleElement>(null);
  const meteorTailRef = useRef<SVGLinearGradientElement>(null);
  /** Posição e idade de cada estrela do fundo: seguem de onde pararam quando o slide volta */
  const starState = useRef(
    STARS.map((s) => ({ x: s.x, y: s.y, age: s.age, life: s.life, cycle: 0 })),
  );
  /** Ângulo atual de cada anel: a saída continua de onde os emojis estavam */
  const turnRef = useRef(RINGS.map(() => 0));

  // Ao sair do slide, solta o destaque
  useEffect(() => {
    if (!active) setFocus(null);
  }, [active]);

  useEffect(() => {
    if (focus !== null) setShown(focus);
  }, [focus]);

  // Card ao lado do emoji (do lado esquerdo quando ele está perto da borda direita)
  const placeNote = () => {
    const el = noteRef.current;
    const f = focusRef.current;
    if (!el || f === null) return;
    const p = planetPos.current[f];
    const left = p.x > 1920 - NOTE_W - 90 ? p.x - 44 - NOTE_W : p.x + 44;
    el.style.left = `${left}px`;
    el.style.top = `${Math.min(Math.max(p.y, 150), 930)}px`;
  };
  useLayoutEffect(placeNote, [focus]);

  useEffect(() => {
    if (!active) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Ângulo de cada anel: os emojis do mesmo anel andam juntos
    const turn = RINGS.map(() => 0);
    turnRef.current = turn;
    systemRef.current?.removeAttribute("transform");
    systemRef.current?.removeAttribute("opacity");
    starsRef.current?.removeAttribute("transform");
    starsRef.current?.removeAttribute("opacity");
    meteorsRef.current?.removeAttribute("opacity");
    meteorsRef.current?.setAttribute("visibility", "hidden");
    /** Estrela cadente atual (ou null) e quando sai a próxima, em segundos do slide */
    let meteor: {
      x: number;
      y: number;
      dx: number;
      dy: number;
      t: number;
      dur: number;
    } | null = null;
    let nextMeteor = between([2.5, 5]);
    let clock = 0;
    let speed = 1;
    let orbit = 1;
    let last = performance.now();
    const start = last;
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const elapsed = now - start;
      const f = focusRef.current;
      // Com um emoji em destaque, os emojis param (freando suave) e as estrelas quase param
      speed += ((f === null ? 1 : 0.08) - speed) * Math.min(dt * 3, 1);
      orbit += ((f === null ? 1 : 0) - orbit) * Math.min(dt * 4, 1);
      if (!still)
        RINGS.forEach(
          (ring, k) => (turn[k] += ((Math.PI * 2) / ring.period) * orbit * dt),
        );

      // Estrelas do fundo chegando devagar (desaceleram junto com o destaque)
      const dots = starsRef.current?.children;
      if (!still && dots)
        starState.current.forEach((st, i) => {
          const dx = st.x - CENTER.x;
          const dy = st.y - CENTER.y;
          const dist = Math.hypot(dx, dy) || 1;
          const step = (dist * STAR_ZOOM + STAR_MIN) * speed * dt;
          st.x += (dx / dist) * step;
          st.y += (dy / dist) * step;
          st.age += speed * dt;
          const out = st.x < -20 || st.x > 1940 || st.y < -20 || st.y > 1100;
          if (st.age >= st.life || out) {
            st.cycle += 1;
            Object.assign(st, starSpot(i, st.cycle), { age: 0 });
          }
          const dot = dots[i];
          if (!dot) return;
          const p = starLook(st.x, st.y, st.age, st.life, STARS[i].s);
          dot.setAttribute("cx", st.x.toFixed(1));
          dot.setAttribute("cy", st.y.toFixed(1));
          dot.setAttribute("r", p.r.toFixed(2));
          dot.setAttribute("fill-opacity", p.a.toFixed(3));
        });

      // Estrela cadente: não sai nenhuma com um emoji em destaque
      clock += dt;
      if (!still && !meteor && clock >= nextMeteor && f === null) {
        // Nasce na parte de cima e desce na diagonal, para um lado ou para o outro
        const right = Math.random() < 0.5;
        const angle = ((18 + Math.random() * 20) * Math.PI) / 180;
        meteor = {
          x: right ? 200 + Math.random() * 900 : 820 + Math.random() * 900,
          y: 40 + Math.random() * 260,
          dx: Math.cos(angle) * (right ? 1 : -1),
          dy: Math.sin(angle),
          t: 0,
          dur: between(METEOR.dur),
        };
      }
      const line = meteorRef.current;
      const head = meteorHeadRef.current;
      const tail = meteorTailRef.current;
      if (meteor && line && head && tail) {
        meteor.t += dt;
        const k = meteor.t / meteor.dur;
        if (k >= 1) {
          meteor = null;
          nextMeteor = clock + between(METEOR.gap);
          meteorsRef.current?.setAttribute("visibility", "hidden");
        } else {
          const go = METEOR.speed * meteor.t;
          const hx = meteor.x + meteor.dx * go;
          const hy = meteor.y + meteor.dy * go;
          // O rastro cresce no começo e o brilho sobe e desce
          const len = Math.min(go, METEOR.tail);
          const tx = hx - meteor.dx * len;
          const ty = hy - meteor.dy * len;
          const glow = Math.sin(Math.PI * k);
          line.setAttribute("x1", tx.toFixed(1));
          line.setAttribute("y1", ty.toFixed(1));
          line.setAttribute("x2", hx.toFixed(1));
          line.setAttribute("y2", hy.toFixed(1));
          tail.setAttribute("x1", tx.toFixed(1));
          tail.setAttribute("y1", ty.toFixed(1));
          tail.setAttribute("x2", hx.toFixed(1));
          tail.setAttribute("y2", hy.toFixed(1));
          head.setAttribute("cx", hx.toFixed(1));
          head.setAttribute("cy", hy.toFixed(1));
          meteorsRef.current?.setAttribute("opacity", glow.toFixed(3));
          meteorsRef.current?.setAttribute("visibility", "visible");
        }
      }

      PLANETS.forEach((p, i) => {
        const el = planetRefs.current[i];
        if (!el) return;
        // Entrada: cada emoji sai de trás da foto e se afasta até o seu anel
        const grow = still ? 1 : easeOut((elapsed - 500 - i * 90) / 1600);
        const r = RINGS[p.ring].r * grow;
        const a = p.angle + turn[p.ring];
        const x = CENTER.x + Math.cos(a) * r;
        const y = CENTER.y + Math.sin(a) * r;
        const focused = f === i;
        let scale = 0.4 + 0.6 * grow;
        let opacity = grow * (1 - 0.7 * overText(x, y));
        if (f !== null) {
          scale *= focused ? 1.7 : 0.9;
          opacity = focused ? 1 : opacity * 0.3;
        }
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = focused ? "4" : "3";
        planetPos.current[i] = { x, y };
      });
      placeNote();

      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  // Passagem para a capa (classe tx-warp no deck): a câmera mergulha no centro. Anéis, estrelas e
  // emojis vêm para a frente e somem. Tudo vetorial, quadro a quadro: ampliar a camada inteira com
  // CSS criaria uma textura enorme, e o navegador pisca ao redesenhar.
  useEffect(() => {
    if (active) return;
    const deck = rootRef.current?.closest(".deck");
    if (!deck?.classList.contains("tx-warp")) return;
    const turn = turnRef.current;
    const around = (k: number) =>
      `translate(${CENTER.x} ${CENTER.y}) scale(${k}) translate(${-CENTER.x} ${-CENTER.y})`;
    const DURATION = 1100;
    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      const e = t * t * t; // acelera, como uma câmera ganhando velocidade
      const fade = String(Math.max(0, 1 - Math.pow(t, 1.6)));
      systemRef.current?.setAttribute("transform", around(1 + 2.4 * e));
      systemRef.current?.setAttribute("opacity", fade);
      starsRef.current?.setAttribute("transform", around(1 + 1.1 * e));
      starsRef.current?.setAttribute("opacity", fade);
      meteorsRef.current?.setAttribute("visibility", "hidden");
      PLANETS.forEach((p, i) => {
        const el = planetRefs.current[i];
        if (!el) return;
        const r = RINGS[p.ring].r * (1 + 2.2 * e);
        const a = p.angle + turn[p.ring];
        const x = CENTER.x + Math.cos(a) * r;
        const y = CENTER.y + Math.sin(a) * r;
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${1 + 1.4 * e})`;
        el.style.opacity = String(Math.max(0, 1 - Math.pow(t, 1.3)));
      });
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  // Clique no emoji não troca de slide
  const stop = (e: PointerEvent | MouseEvent) => e.stopPropagation();
  const focusRing = focus === null ? null : PLANETS[focus].ring;

  return (
    <div
      ref={rootRef}
      className={`dsSlide dsAbout${focus !== null ? " hasFocus" : ""}`}
      // Com um emoji aberto, clicar fora só fecha (não troca de slide)
      onClick={(e) => {
        if (focusRef.current === null) return;
        e.stopPropagation();
        setFocus(null);
      }}
    >
      <div
        className="dsAboutGlow dk dkFade"
        style={at(0, 0, { w: 1920, h: 1080, dur: 2000 })}
      />

      <svg className="dsAboutStars" width={1920} height={1080} aria-hidden>
        <g ref={starsRef}>
          {STARS.map((s, i) => {
            const p = starLook(s.x, s.y, s.age, s.life, s.s);
            return (
              <circle
                key={i}
                cx={s.x}
                cy={s.y}
                r={p.r}
                fillOpacity={p.a}
                style={
                  { "--o": s.o, animationDelay: `${-s.d}s` } as CSSProperties
                }
              />
            );
          })}
        </g>
        <defs>
          <linearGradient
            ref={meteorTailRef}
            id="dsMeteorTail"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.9} />
          </linearGradient>
        </defs>
        <g ref={meteorsRef} visibility="hidden">
          <line
            ref={meteorRef}
            stroke="url(#dsMeteorTail)"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <circle ref={meteorHeadRef} className="dsAboutMeteorHead" r={1.8} />
        </g>
      </svg>

      {/* Anéis: se desenham do topo para os dois lados, de dentro para fora */}
      <svg className="dsAboutSystem" width={1920} height={1080} aria-hidden>
        <g ref={systemRef}>
          {RINGS.map((ring, k) => (
            <g key={k}>
              <circle
                className={`dsAboutRing dk dkDraw${focusRing === k ? " isLit" : ""}`}
                cx={CENTER.x}
                cy={CENTER.y}
                r={ring.r}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
                transform={`rotate(-90 ${CENTER.x} ${CENTER.y})`}
                style={
                  {
                    "--d": 200 + k * 140,
                    "--dur": `${1600 + k * 150}ms`,
                    "--c": 0,
                  } as CSSProperties
                }
              />
              <g
                className="dsAboutDust dk dkFade"
                style={
                  { "--d": 700 + k * 140, "--dur": "1600ms" } as CSSProperties
                }
              >
                {DUST[k].map((d, i) => (
                  <circle key={i} cx={d.x} cy={d.y} r={d.s / 2} opacity={d.o} />
                ))}
              </g>
            </g>
          ))}
        </g>
      </svg>

      <div
        className="dsAboutPhoto dk dkPop"
        style={at(885, 403, { w: 144, h: 144, d: 100, dur: 1000 })}
      >
        <img src={`${IMG}/about-photo.webp`} alt="" />
      </div>

      {/* Luz no centro: só aparece na passagem para a capa */}
      <div
        className="dsAboutFlash"
        style={at(957 - 300, 475 - 300, { w: 600, h: 600 })}
      />

      <div className="dsAboutPlanets">
        {t.emojis.map((emoji, i) =>
          PLANETS[i] ? (
            <button
              key={i}
              type="button"
              className={`dsAboutEmoji${focus === i ? " isFocus" : ""}`}
              ref={(el) => {
                planetRefs.current[i] = el;
              }}
              onPointerDown={stop}
              onClick={(e) => {
                stop(e);
                setFocus((f) => (f === i ? null : i));
              }}
              aria-pressed={focus === i}
              style={{ opacity: 0 }}
            >
              {emoji}
            </button>
          ) : null,
        )}
      </div>

      {t.stories && (
        <div
          ref={noteRef}
          className={`dsAboutNote${focus !== null && t.stories[focus] ? " isOpen" : ""}`}
          style={{ width: NOTE_W }}
          onPointerDown={stop}
          onClick={stop}
          aria-live="polite"
          aria-hidden={focus === null}
        >
          {shown !== null && t.stories[shown] && (
            <>
              <h3>{t.stories[shown].title}</h3>
              <p>{t.stories[shown].text}</p>
            </>
          )}
        </div>
      )}

      <h2
        className="dsAboutTitle dk dkRise"
        style={at(0, 587, { w: 1920, d: 900, dur: 1100 })}
      >
        {t.title}
      </h2>
      <img
        className="dsAboutLogos dk dkRise"
        src={`${IMG}/about-logos.webp`}
        alt={t.companies}
        style={at(860, 724, { w: 202, h: 51, d: 1150 })}
      />
    </div>
  );
}
