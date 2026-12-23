import type { CSSProperties } from "react";
import back from "./assets/ds-back.svg";
import search from "./assets/ds-search.svg";
import chat from "./assets/ds-chat.svg";
import disney from "./assets/ds-disney.svg";
import paris from "./assets/ds-paris.svg";
import maldivas from "./assets/ds-maldivas.svg";
import japao from "./assets/ds-japao.svg";
import africa from "./assets/ds-africa.svg";
import italiaDown from "./assets/ds-italia-a.svg";
import italiaUp from "./assets/ds-italia-b.svg";
import { TapButton } from "../journey/ui";
import { Page } from "./ui";
import type { TravelNav } from "./nav";

/** 2 · Os seis destinos (Figma: Teste 2 / 9) */

type Art = { src: string; x: number; y: number; turn?: string };

/** `x` e `y`: centro do desenho dentro do card, como no Figma. Itália e África são montadas com triângulos */
const TILES: { id: string; name: string; text: [string, string]; art: Art[] }[] = [
  { id: "disney", name: "Disney", text: ["Mickey, fogos e", "zero fila"], art: [{ src: disney, x: 33, y: 34 }] },
  { id: "paris", name: "Paris", text: ["Torre Eiffel, crepes e", "muita manteiga"], art: [{ src: paris, x: 35.5, y: 31.4, turn: "rotate(-90deg)" }] },
  { id: "maldivas", name: "Maldivas", text: ["Snorkel, caiaque e o", "mar mais cristalino"], art: [{ src: maldivas, x: 35, y: 38 }] },
  {
    id: "italia",
    name: "Itália",
    text: ["Pasta, gelato e", "mais gelato"],
    art: [16, 26, 36].flatMap((x) => [
      { src: italiaDown, x: x + 7.94, y: 36.94, turn: "rotate(45deg)" },
      { src: italiaUp, x: x + 7.94, y: 31.94, turn: "rotate(135deg) scaleX(-1)" },
    ]),
  },
  {
    id: "africa",
    name: "África do Sul",
    text: ["Leões, savana e", "céu estrelado"],
    art: [
      [22.5, 49.5],
      [33.5, 49.5],
      [44.4, 49.5],
      [22.5, 38.5],
      [33.5, 38.5],
    ].map(([x, y]) => ({ src: africa, x, y, turn: "rotate(-45deg)" })),
  },
  { id: "japao", name: "Japão", text: ["Sushi, trem bala e", "ancestralidade"], art: [{ src: japao, x: 36, y: 36 }] },
];

export function TileText({ name, text }: { name: string; text: [string, string] }) {
  return (
    <span className="dsText">
      <strong>{name}</strong>
      {text[0]}
      <br />
      {text[1]}
    </span>
  );
}

export const DISNEY = TILES[0];

export function Destinations({ nav }: { nav: TravelNav }) {
  return (
    <Page className="ds">
      <div className="dsScroll">
        <div className="tvHeader">
          <button type="button" aria-label="Voltar" onClick={nav.back}>
            <img src={back} alt="" />
          </button>
          <img src={search} alt="" />
          <img src={chat} alt="" />
        </div>
        <h3 className="dsTitle">
          <strong>Itaú Travel Experience</strong>
          Seu concierge separou 6 destinos
          <br />
          para você e sua família aproveitarem.
        </h3>
        <div className="dsGrid">
          {TILES.map((t, i) => (
            <TapButton
              key={t.id}
              className={`dsTile dsTile--${t.id}`}
              style={{ "--i": i } as CSSProperties}
              onClick={t.id === "disney" ? (el) => nav.go("disney", { kind: "own", from: el }) : undefined}
            >
              {t.art.map((a, j) => (
                <img key={j} src={a.src} alt="" style={{ left: a.x, top: a.y, transform: `translate(-50%, -50%) ${a.turn ?? ""}` }} />
              ))}
              <TileText name={t.name} text={t.text} />
            </TapButton>
          ))}
        </div>
      </div>
    </Page>
  );
}
