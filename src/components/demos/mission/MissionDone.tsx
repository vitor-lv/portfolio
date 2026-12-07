import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { usePhoneScale } from "../usePhoneScale";
import time from "./assets/time.svg";
import wifi from "./assets/wifi.svg";
import cell from "./assets/cell.svg";
import battery from "./assets/battery.svg";
import spot from "./assets/spot.svg?raw";
import barTrack from "./assets/bar-track.svg";
import barFill from "./assets/bar-fill.svg";
import coin from "./assets/coin.svg";
import arrowRight from "./assets/arrow-right.svg";
import close from "./assets/close.svg";
import * as sfx from "./sound";
import "./MissionDone.css";

/**
 * Missão realizada (Figma: LV World › Sucesso). Tela desenhada na largura do Figma (543)
 * e reduzida para caber no aparelho. Sequência: título entra, a pessoa sobe de trás da barra,
 * o check estoura, a barra enche com a moeda rolando, "+10 passos" sai da moeda contando
 * e o confete explode. Tocar na moeda ou no check comemora de novo; Continuar e o X repetem tudo.
 */

const W = 543;
const H = 1205;
const PHONE_HEIGHT = 720;

// Posições do Figma, na tela de 543
const ART = { x: 115.05, y: 470.95 };
const FILL_END = 212.957; // largura final da barra cheia
const FILL_START = 118; // onde a barra estava antes da missão
const COIN = 82.9;
const COIN_OFFSET = 184.74 - FILL_END; // a moeda fica presa na ponta da barra
const STEPS = 10;

const TITLE = "Missão realizada!";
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

/** Confete com gravidade, arrasto e giro: cada papel vira de lado enquanto cai */
function useConfetti(canvas: React.RefObject<HTMLCanvasElement>) {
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
  }, [canvas]);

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

export default function MissionDone({
  caption = "Tap the coin or the check to celebrate again",
}: {
  caption?: string;
}) {
  const [run, setRun] = useState(0);
  const [fill, setFill] = useState(FILL_START);
  const [count, setCount] = useState(0);
  const [landed, setLanded] = useState(false);
  const [coinSpin, setCoinSpin] = useState(0);
  const [checkPop, setCheckPop] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const timers = useRef<number[]>([]);
  const frames = useRef<number[]>([]);
  const burst = useConfetti(canvas);
  const scale = usePhoneScale(PHONE_HEIGHT);

  // Canvas nítido: a tela tem zoom, então a resolução segue o tamanho real na janela
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ratio = window.devicePixelRatio || 1;
    el.width = Math.round(320 * scale * ratio * 1.5);
    el.height = Math.round((el.width / W) * H);
  }, [scale]);

  const coinCenter = (w: number) => ({
    x: ART.x + w + COIN_OFFSET + COIN / 2,
    y: ART.y + 209.82 + COIN / 2,
  });

  /** Um valor anima de a até b, com saída suave */
  const tween = (ms: number, step: (t: number) => void, done?: () => void) => {
    const start = performance.now();
    const loop = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      step(1 - Math.pow(1 - t, 3));
      if (t < 1) frames.current.push(requestAnimationFrame(loop));
      else done?.();
    };
    frames.current.push(requestAnimationFrame(loop));
  };

  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    frames.current.forEach(cancelAnimationFrame);
    timers.current = [];
    frames.current = [];
    sfx.unlockIfAllowed();
    setFill(FILL_START);
    setCount(0);
    setLanded(false);
    setRun((r) => r + 1);
    let lastTick = FILL_START;
    let lastCount = 0;
    const at = (ms: number, fn: () => void) =>
      timers.current.push(window.setTimeout(fn, ms));

    // O check estoura com papéis verdes e amarelos
    at(1050, () => {
      burst(ART.x + 54, ART.y + 34, 26, -100, 140, [4, 9]);
      sfx.pop();
    });

    // A barra enche e a moeda rola junto
    at(1350, () =>
      tween(
        950,
        (t) => {
          const w = FILL_START + (FILL_END - FILL_START) * t;
          // Um tique a cada 14px rolados
          if (Math.floor(w / 14) !== Math.floor(lastTick / 14)) sfx.tick();
          lastTick = w;
          setFill(w);
        },
        () => {
          setLanded(true);
          const c = coinCenter(FILL_END);
          burst(c.x, c.y, 70, -90, 120, [9, 17]);
          sfx.coin();
          // "+10 passos" conta enquanto voa da moeda até o lugar
          tween(900, (t) => {
            const n = Math.round(t * STEPS);
            if (n !== lastCount) sfx.step(n);
            lastCount = n;
            setCount(n);
          });
          // Fanfarra quando a contagem termina; o acorde final casa com os canhões
          at(900, sfx.fanfare);
          // Canhões dos dois lados
          at(1300, () => {
            burst(-10, 900, 60, -62, 30, [16, 24]);
            burst(W + 10, 900, 60, -118, 30, [16, 24]);
            sfx.confetti();
          });
        },
      ),
    );
  }, [burst]);

  // Qualquer toque na página já libera o som para quando a animação começar
  useEffect(() => sfx.listenForGesture(), []);

  // Começa quando o celular aparece na tela, não quando a página carrega
  const phone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = phone.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        ob.disconnect();
        play();
      },
      { threshold: 0.55 },
    );
    ob.observe(el);
    const t = timers;
    const f = frames;
    return () => {
      t.current.forEach(clearTimeout);
      f.current.forEach(cancelAnimationFrame);
      ob.disconnect();
    };
  }, [play]);

  // Só um toque libera o som; a primeira rodada, que começa sozinha, fica muda
  const replay = () => {
    sfx.unlock();
    play();
  };

  const toggleSound = () => {
    sfx.unlock();
    sfx.setMuted(soundOn);
    setSoundOn(!soundOn);
  };

  const tapCoin = () => {
    if (!landed) return;
    sfx.unlock();
    sfx.coin();
    setCoinSpin((n) => n + 1);
    const c = coinCenter(FILL_END);
    burst(c.x, c.y, 30, -90, 100, [7, 13]);
  };

  const tapCheck = () => {
    setCheckPop((n) => n + 1);
    sfx.unlock();
    sfx.pop();
    burst(ART.x + 54, ART.y + 34, 24, -100, 150, [5, 10]);
  };

  // A moeda gira conforme anda: distância / circunferência
  const roll = ((fill - FILL_END) / (Math.PI * COIN)) * 360;

  return (
    <figure className="msDemo">
      <div className="msPhone" ref={phone} style={{ zoom: scale }}>
        <div className="msScreen" style={{ zoom: 320 / W }}>
          <div className="msStatus" aria-hidden>
            <img src={time} alt="" width={44.517} height={13.222} />
            <span>
              <img src={wifi} alt="" width={21.117} height={21.117} />
              <img src={cell} alt="" width={21.117} height={21.117} />
              <img src={battery} alt="" width={21.117} height={21.117} />
            </span>
          </div>

          {/* Tudo o que anima fica aqui dentro: trocar a key recomeça a sequência */}
          {run > 0 && (
            <div className="msStage" key={run}>
              <h3 className="msTitle" aria-label={TITLE}>
                {[...TITLE].map((ch, i) => (
                  <span
                    key={i}
                    aria-hidden
                    style={{ "--i": i } as CSSProperties}
                  >
                    {ch === " " ? " " : ch}
                  </span>
                ))}
              </h3>

              <button
                type="button"
                className="msClose"
                aria-label="Fechar"
                onClick={replay}
              >
                <img src={close} alt="" />
              </button>

              <div
                className="msArt"
                style={{ left: ART.x, top: ART.y }}
                data-landed={landed || undefined}
              >
                {/* A pessoa sobe de trás da barra; o recorte esconde o que fica abaixo dela */}
                <div className="msRise">
                  <div className="msRiseInner">
                    <div
                      className="msSpot"
                      data-pop={checkPop || undefined}
                      key={`c${checkPop}`}
                      dangerouslySetInnerHTML={{ __html: spot }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="msCheckHit"
                  aria-label="Comemorar de novo"
                  onClick={tapCheck}
                />
                <i className="msRing msRing--check" aria-hidden />
                <Sparkles className="msSparkles--check" />

                <div className="msBar">
                  <img className="msTrack" src={barTrack} alt="" />
                  <span className="msFill" style={{ width: fill }}>
                    <img src={barFill} alt="" />
                    <i className="msFillShine" aria-hidden />
                  </span>
                </div>

                <button
                  type="button"
                  className={`msCoin${landed ? " isLanded" : ""}`}
                  style={{ left: fill + COIN_OFFSET }}
                  aria-label="Moeda: comemorar de novo"
                  onClick={tapCoin}
                >
                  <span
                    className="msCoinRoll"
                    style={{ transform: `rotate(${roll}deg)` }}
                  >
                    <span
                      className="msCoinFlip"
                      key={coinSpin}
                      data-spin={coinSpin || undefined}
                    >
                      <img src={coin} alt="" />
                      <i className="msGlint" aria-hidden />
                    </span>
                  </span>
                </button>
                {landed && (
                  <i
                    className="msRing msRing--coin"
                    aria-hidden
                    style={{ left: FILL_END + COIN_OFFSET }}
                  />
                )}
                {landed && <Sparkles className="msSparkles--coin" />}
              </div>

              {landed && (
                <p className="msSteps" aria-live="polite">
                  +<span className="msCount">{count}</span> passos
                </p>
              )}
            </div>
          )}

          <canvas ref={canvas} className="msConfetti" aria-hidden />

          <div className="msFooter">
            <button type="button" className="msButton" onClick={replay}>
              <span>Continuar</span>
              <span className="msArrow">
                <img src={arrowRight} alt="" />
              </span>
            </button>
          </div>
        </div>
      </div>
      <figcaption className="msCaption">
        {caption}
        <button
          type="button"
          className="msSound"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Desligar som" : "Ligar som"}
          title={soundOn ? "Desligar som" : "Ligar som"}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M11 5 6 9H3v6h3l5 4V5z" />
            {soundOn ? (
              <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
            ) : (
              <path d="m16 9 6 6M22 9l-6 6" />
            )}
          </svg>
        </button>
      </figcaption>
    </figure>
  );
}

/** Brilhos de quatro pontas que piscam em volta */
function Sparkles({ className }: { className: string }) {
  return (
    <span className={`msSparkles ${className}`} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          width="20"
          height="20"
          style={{ "--i": i } as CSSProperties}
        >
          <path d="M10 0C11 6 14 9 20 10 14 11 11 14 10 20 9 14 6 11 0 10 6 9 9 6 10 0Z" />
        </svg>
      ))}
    </span>
  );
}
