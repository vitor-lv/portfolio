import { createContext, useContext } from "react";
import { at, delay, Squircle } from "../digitalScale/shared";
import { DisneyPhone } from "../../demos/travel/DisneyPhone";
import type { BeyondText } from "./content";

/* Slides do Beyond Banking. Posições em px do board do Figma (1920×1080); animações: classes dk* em Deck.css. */

const IMG = "/cases/beyond-banking";

export const BeyondContext = createContext<BeyondText | null>(null);

export function useText(): BeyondText {
  const text = useContext(BeyondContext);
  if (!text) throw new Error("BeyondText ausente");
  return text;
}

export function Head({ title, lead }: { title: string; lead: string }) {
  return (
    <>
      <span className="bbDot dk dkPop" style={at(98, 99, { w: 20, h: 20 })} />
      <h2 className="bbTitle dk dkRise" style={at(136, 79, { d: 60 })}>
        {title}
      </h2>
      <p className="bbLead dk dkRise" style={at(98, 155, { w: 1400, d: 140 })}>
        {lead}
      </p>
    </>
  );
}

/* ---- Capa ---- */
export function Cover({ active }: { active: boolean }) {
  const t = useText().cover;
  return (
    <>
      <div className="bbSlide">
        {/* bbCoverText, o contorno e o celular saem por conta própria: ver "Passagem da capa" no CSS */}
        <div className="bbCoverText">
          <h1 className="bbCoverTitle bbGold dk dkBlur" style={at(0, 132, { w: 1920, d: 100, dur: 1200 })}>
            {t.title}
          </h1>
          <p className="bbCoverSubtitle dk dkRise" style={at(0, 194, { w: 1920, d: 350 })}>
            {t.subtitle}
          </p>
          <img className="dk dkPop" src={`${IMG}/mark.svg`} alt="" style={at(951, 275, { d: 550 })} />
          <p className="bbCoverBrand dk dkFade" style={at(0, 306, { w: 1920, d: 650 })}>
            {t.brand}
          </p>
        </div>
        <Squircle id="bbCoverStroke" color="#c9a15c" x={507} y={380} d={300} big />
      </div>
      {/* Fora do .bbSlide: os estilos de texto do slide não podem alcançar o app */}
      <div className="bbCoverPhone dk" style={at(714, 490, { d: 500, dur: 1600 })}>
        <DisneyPhone scale={1.42} playing={active} />
      </div>
    </>
  );
}

/* ---- Provocação: as peças entram soltas, uma a uma; a frase que junta tudo vem por último ---- */
export function Provocation() {
  const t = useText().provocation;
  return (
    <div className="bbSlide">
      <p className="bbPieces" style={at(0, 392, { w: 1920 })}>
        {t.pieces.map((piece, i) => (
          <span key={piece} className="dk bbWord" style={delay(200 + i * 200, 1200)}>
            {piece}
            {i < t.pieces.length - 1 && ","}
          </span>
        ))}
      </p>
      <p className="bbJourney" style={at(0, 496, { w: 1920 })}>
        <span className="bbGold dk dkWipe" style={delay(1300, 1500)}>
          {t.line}
        </span>
      </p>
    </div>
  );
}

/* ---- A aposta ---- */
const COLUMN_X = [98, 686, 1274];

export function Bet() {
  const t = useText().bet;
  return (
    <div className="bbSlide">
      <Head {...t} />
      {t.turns.map((turn, i) => (
        <div key={turn.to} className="bbTurn" style={at(COLUMN_X[i], 490, { w: 540 })}>
          <span className="bbLine dk dkGrowX" style={delay(300 + i * 250, 1100)} />
          <p className="bbFrom dk dkFade" style={delay(500 + i * 250)}>
            {turn.from}
          </p>
          <h3 className="dk dkRise" style={delay(650 + i * 250)}>
            {turn.to}
          </h3>
          <p className="bbTurnText dk dkRise" style={delay(780 + i * 250)}>
            {turn.text}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ---- Valor e próximos passos ---- */
export function Value() {
  const t = useText().value;
  return (
    <div className="bbSlide">
      <Head {...t} />
      {t.columns.map((col, c) => (
        <div key={col.title} className="bbItems bbValue" style={at(c ? 1010 : 98, 340, { w: 780 })}>
          <p className="bbColumnTitle dk dkFade" style={delay(300 + c * 500)}>
            {col.title}
          </p>
          {col.items.map((item, i) => (
            <div key={item.title} className="dk dkRise" style={delay(450 + c * 500 + i * 180)}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---- Obrigado ---- */
export function Thanks() {
  return (
    <div className="bbSlide">
      <Squircle id="bbThanksStroke" color="#f2cf8c" x={596} y={170} fadeAt={0.65} />
      <p className="bbThanks dk dkTrack" style={at(0, 451, { w: 1920, d: 500, dur: 1600 })}>
        {useText().thanks}
      </p>
    </div>
  );
}
