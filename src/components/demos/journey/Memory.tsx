import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import * as sfx from "../mission/sound";
import { useConfetti } from "../mission/useConfetti";
import { CountTo } from "./ui";

/**
 * Jogo da memória na grade do Figma (Intro A): as 9 peças aparecem como no layout, viram,
 * se embaralham em 4 pares e mostram as figuras por um instante. O cofre do centro abre com o 4º par.
 */
const SAFE = 4; // cofre: a peça do centro, que não entra no jogo
const GIFT = 8; // o que sai do cofre
const FIGURES = [0, 1, 2, 3, 5, 6, 7];
const FIGMA = [0, 1, 2, 3, SAFE, 5, 6, 7, GIFT];
const PAIRS = 4;
const PEEK_MS = 3000; // cartas abertas para memorizar
const REWARD = 10; // passos no Mais Vantagens, só na primeira vitória
const W = 320;
const H = 710;

type Phase = "show" | "down" | "mix" | "peek" | "play" | "won";

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function deal() {
  const four = shuffle(FIGURES).slice(0, PAIRS);
  const cards = shuffle([...four, ...four]);
  cards.splice(SAFE, 0, SAFE);
  return cards;
}

/** Recorte da peça dentro da imagem da grade */
const cut = (figure: number) => ({ "--fc": figure % 3, "--fr": Math.floor(figure / 3) }) as CSSProperties;

export function Memory({ active, rewarded, onReward }: { active: boolean; rewarded: boolean; onReward: () => void }) {
  const [prize, setPrize] = useState(false); // esta partida deu os passos
  const [phase, setPhase] = useState<Phase>("show");
  const [cards, setCards] = useState(FIGMA);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [moves, setMoves] = useState(0);
  const [round, setRound] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const burst = useConfetti(canvas, W, H);

  // Cada rodada: vira, embaralha, mostra e esconde
  useEffect(() => {
    if (!active) return;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = round || quiet ? 0 : 1300; // na primeira vez, um tempo para ver a tela
    const start = () => {
      setOpen([]);
      setFound([]);
      setWrong(false);
      setMoves(0);
      setPrize(false);
      setPhase("down");
    };
    const steps: [number, () => void][] = [
      [wait, start],
      [wait + 520, () => setPhase("mix")],
      [wait + 860, () => setCards(deal())],
      [wait + 1300, () => setPhase("down")],
      [wait + 1800, () => setPhase("peek")],
      [wait + 1800 + PEEK_MS, () => setPhase("play")],
    ];
    const timers = steps.map(([ms, fn]) => window.setTimeout(fn, ms));
    return () => timers.forEach(clearTimeout);
  }, [active, round]);

  // Duas abertas: par ou engano
  useEffect(() => {
    if (open.length < 2) return;
    const [a, b] = open;
    const timers: number[] = [];
    if (cards[a] === cards[b]) {
      timers.push(
        window.setTimeout(() => {
          setFound((f) => [...f, a, b]);
          setOpen([]);
          sfx.pop();
        }, 420)
      );
    } else {
      timers.push(window.setTimeout(() => setWrong(true), 420));
      timers.push(
        window.setTimeout(() => {
          setWrong(false);
          setOpen([]);
        }, 900)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [open, cards]);

  // Último par: o cofre treme, abre e solta confete
  const complete = phase === "play" && found.length === PAIRS * 2;
  useEffect(() => {
    if (!complete) return;
    const t = window.setTimeout(() => {
      setPhase("won");
      sfx.fanfare();
      burst(160, 408, 70, -90, 150, [5, 11]);
      if (rewarded) return;
      setPrize(true);
      onReward();
    }, 760);
    return () => clearTimeout(t);
  }, [complete, burst, rewarded, onReward]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    el.width = W * 3;
    el.height = H * 3;
  }, []);

  const flip = useCallback(
    (i: number) => {
      sfx.unlock();
      if (phase !== "play" || i === SAFE || open.length === 2 || open.includes(i) || found.includes(i)) return;
      sfx.tick();
      if (open.length === 1) setMoves((n) => n + 1);
      setOpen([...open, i]);
    },
    [phase, open, found]
  );

  const isUp = (i: number) => i === SAFE || phase === "show" || phase === "peek" || phase === "won" || open.includes(i) || found.includes(i);

  const pairs = found.length / 2;
  const hint = {
    show: "",
    down: "Embaralhando…",
    mix: "Embaralhando…",
    peek: "Memorize os pares",
    play: "Ache os 4 pares e abra o cofre",
    won: `Você abriu o cofre em ${moves} jogadas`,
  }[phase];

  return (
    <>
      <div className={`mmGrid is-${phase}${complete ? " isOpening" : ""}`}>
        {cards.map((figure, i) => {
          const safe = i === SAFE;
          const cls = [
            "mmCard",
            isUp(i) ? "isUp" : "",
            safe ? "mmCard--safe" : "",
            found.includes(i) ? "isFound" : "",
            wrong && open.includes(i) ? "isWrong" : "",
          ].join(" ");
          return (
            <button
              key={i}
              type="button"
              className={cls}
              style={{ "--c": i % 3, "--r": Math.floor(i / 3) } as CSSProperties}
              aria-label={safe ? (phase === "won" ? "Cofre aberto" : "Cofre fechado") : `Carta ${i > SAFE ? i : i + 1}${isUp(i) ? ", aberta" : ", fechada"}`}
              onClick={() => flip(i)}
            >
              <span className="mmMove">
                <span className="mmFlip">
                  <i className="mmFace" style={cut(figure)} />
                  {safe ? (
                    <i className="mmFace mmBack" style={cut(GIFT)} />
                  ) : (
                    <svg className="mmBack" viewBox="0 0 70 70" aria-hidden>
                      <path d="M35 0c13 0 22 1 28 3 3 1 4 3 5 6 1.300 7 2 16 2 26s-.7 19-2 26c-1 3-2 5-5 6-6 2-15 3-28 3S13 69 7 67c-3-1-4-3-5-6C.7 54 0 45 0 35S.7 16 2 9c1-3 2-5 5-6 6-2 15-3 28-3z" />
                      <path className="mmSpark" d="M35 20c1.600 9.400 5.600 13.400 15 15-9.400 1.600-13.400 5.600-15 15-1.600-9.400-5.600-13.400-15-15 9.400-1.600 13.400-5.600 15-15z" />
                    </svg>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className={`mmStatus${phase === "show" ? "" : " isOn"}`}>
        {prize && (
          <strong className="mmPoints" role="status">
            +<CountTo from={0} to={REWARD} ms={700} format={(n) => String(Math.round(n))} /> passos no Mais Vantagens
          </strong>
        )}
        <span key={hint} className="mmHint" role="status">
          {hint}
        </span>
        {phase === "won" ? (
          <button type="button" className="mmAgain" onClick={() => setRound((n) => n + 1)}>
            Jogar de novo
          </button>
        ) : phase === "peek" ? (
          <span className="mmTimer" style={{ "--ms": `${PEEK_MS}ms` } as CSSProperties} aria-hidden>
            <i />
          </span>
        ) : (
          <span className="mmDots" role="img" aria-label={`${pairs} de ${PAIRS} pares`}>
            {Array.from({ length: PAIRS }, (_, i) => (
              <i key={i} className={i < pairs ? "isOn" : ""} />
            ))}
          </span>
        )}
      </div>
      <canvas ref={canvas} className="mmConfetti" aria-hidden />
    </>
  );
}
