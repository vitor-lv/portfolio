import { useRef, type CSSProperties } from "react";
import close from "./assets/en-close.svg";
import ear from "./assets/mk-ear.svg";
import head from "./assets/en-head.svg";
import center from "./assets/en-center.svg";
import f1 from "./assets/en-fogo-1.svg";
import f2 from "./assets/en-fogo-2.svg";
import f3 from "./assets/en-fogo-3.svg";
import f4 from "./assets/en-fogo-4.svg";
import f5 from "./assets/en-fogo-5.svg";
import f6 from "./assets/en-fogo-6.svg";
import { CountTo, TapButton } from "../journey/ui";
import { Page } from "./ui";
import { useFireworks } from "./useFireworks";

/** 8 · Enjoy your trip (Figma: Conteudo / 74) */

// Os desenhos do Figma só aparecem com "reduzir movimento"; no resto, os fogos são animados no canvas
const FIREWORKS = [
  { src: f1, x: 22, y: 215 },
  { src: f3, x: 280, y: 219 },
  { src: f4, x: 299, y: 554, turn: -90 },
  { src: f2, x: 306, y: 205 },
  { src: f6, x: 53, y: 546 },
  { src: f5, x: 37, y: 533 },
];

// Onde estouram: em volta do Mickey, longe do título e dos pontos
const SPOTS: [number, number][] = [
  [54, 262],
  [322, 262],
  [188, 272],
  [322, 580],
  [70, 562],
  [40, 440],
  [338, 455],
];

const points = (n: number) => Math.round(n).toLocaleString("pt-BR");

export function Enjoy({ onHome }: { onHome: () => void }) {
  const sky = useRef<HTMLCanvasElement>(null);
  const volley = useFireworks(sky, 375, 832, SPOTS, { startAt: 350, floor: 672 });
  return (
    <Page className="en" tone="light">
      <canvas ref={sky} className="enCanvas" aria-hidden />
      <button type="button" className="enClose" aria-label="Fechar" onClick={onHome}>
        <img src={close} alt="" />
      </button>
      <h3 className="enTitle">
        <span>ENJOY</span>
        <span>YOUR TRIP</span>
      </h3>
      <div className="enSky" aria-hidden>
        {FIREWORKS.map((f, i) => (
          <img key={i} src={f.src} alt="" style={{ left: f.x, top: f.y, rotate: `${f.turn ?? 0}deg` } as CSSProperties} />
        ))}
      </div>
      <button type="button" className="enMickey" aria-label="Soltar fogos" onClick={() => volley(4)}>
        <img className="enEar" src={ear} alt="" />
        <img className="enEar enEar--right" src={ear} alt="" />
        <img className="enHead" src={head} alt="" />
        <img className="enCenter" src={center} alt="" />
      </button>
      <p className="enPoints">
        <span>
          <CountTo from={0} to={200000} ms={1800} format={points} /> pontos
        </span>
        no Itaú Shop
      </p>
      <TapButton className="enButton" onClick={onHome}>
        Ir para página inicial
      </TapButton>
    </Page>
  );
}
