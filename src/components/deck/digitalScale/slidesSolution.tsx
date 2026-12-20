import type { CSSProperties, ReactNode } from "react";
import { DeckInteractive, type SlideProps } from "../Deck";
import CountUp from "../CountUp";
import AccountOpening from "../../demos/opening/AccountOpening";
import { at, countDelay, delay, IMG, rich, SectionTitle, Squircle, useText } from "./shared";

/* Solução e fechamento: decisões de design, telas, protótipo, pesquisa, aprendizados e obrigado */

/* ---- Decisões de design (fundo claro) ---- */
const DEFINITIONS: { y: number; w: number; icon: ReactNode }[] = [
  { y: 218, w: 834, icon: <img src={`${IMG}/ids.png`} alt="" width={85} height={57} /> },
  { y: 399, w: 834, icon: <img src={`${IMG}/benchmarks.png`} alt="" width={236} height={35} /> },
  { y: 587, w: 805, icon: <span className="dsEmoji">👀</span> },
  { y: 783, w: 834, icon: <span className="dsEmoji">🔎</span> },
];

export function DesignDefinitions() {
  const t = useText().design;
  return (
    <div className="dsSlide dsLight">
      <SectionTitle>{t.title}</SectionTitle>

      {DEFINITIONS.map((def, i) =>
        t.items[i] ? (
          <div key={i} className="dsDefinition dk dkRise" style={at(98, def.y, { w: def.w, d: 200 + i * 150 })}>
            {def.icon}
            <p>{rich(t.items[i])}</p>
          </div>
        ) : null,
      )}

      <img className="dsHand dk" src={`${IMG}/hand-phone.png`} alt="" style={at(1102, 177, { w: 783, h: 903, d: 300, dur: 1600 })} />
    </div>
  );
}

/* ---- As telas: 2025 em cima, 2026 embaixo, reveladas da esquerda para a direita ---- */
export function Screens() {
  const band = (top: number, height: number) => ({ clipPath: `inset(${top}px 0 ${1080 - top - height}px 0)` }) as CSSProperties;
  return (
    <div className="dsSlide dsLight">
      {/* A imagem é o board inteiro: reduzida um pouco para o título dela não ficar embaixo do logo */}
      <div className="dsScreens">
        <div className="dsScreensBand dk dkRise" style={{ ...at(0, 0, { w: 1920, h: 1080, d: 100, dur: 1100 }), ...band(0, 410) }}>
          <img className="dk dkWipe" src={`${IMG}/journey-screens.jpg`} alt="" style={delay(200, 1600)} />
        </div>
        <div className="dsScreensBand dk dkRise" style={{ ...at(0, 0, { w: 1920, h: 1080, d: 700, dur: 1100 }), ...band(410, 670) }}>
          <img className="dk dkWipe" src={`${IMG}/journey-screens.jpg`} alt="" style={delay(800, 1800)} />
        </div>
      </div>
    </div>
  );
}

/* ---- Protótipo navegável da nova abertura de conta ---- */
export function Prototype() {
  const t = useText().prototype;
  return (
    <div className="dsSlide dsLight">
      <SectionTitle>{t.title}</SectionTitle>
      <p className="dsProtoText dk dkRise" style={at(98, 170, { w: 860, d: 150 })}>
        {rich(t.text)}
      </p>
      <div className="dsProtoChips" style={at(98, 330, { w: 860 })}>
        {t.chips.map((c, i) => (
          <span key={c} className="dk dkPop" style={delay(400 + i * 90)}>
            {c}
          </span>
        ))}
      </div>
      <p className="dsProtoHint dk dkFade" style={at(98, 430, { d: 1000 })}>
        <i /> {t.hint}
      </p>

      <DeckInteractive className="dsProtoPhone dk dkRise" style={at(1120, 90, { d: 300, dur: 1400 })}>
        <AccountOpening caption="" scale={1.27} />
      </DeckInteractive>
    </div>
  );
}

/* ---- Pesquisa: grid de números ----
 * Cards na ordem do texto: dois de cima, dois do meio à esquerda, dois altos à direita */
export function Research({ active }: SlideProps) {
  const t = useText().research;
  const card = (i: number) => 250 + i * 90;
  const pos = (left: number, top: number, extra?: CSSProperties) => ({ left, top, ...extra });
  const c = (i: number) => t.cards[i] ?? { value: "", text: "" };

  const small = (x: number, i: number) => (
    <div key={i} className="dsBox dsBoxDeep dk dkRise" style={at(x, 266, { w: 300, h: 342, d: card(i + 1) })}>
      <span className="dsLabel" style={pos(31, 33, { fontSize: 18 })}>
        {c(i).label}
      </span>
      <span className="dsAccent" style={pos(37, 73, { width: 22 })} />
      <span className="dsBig" style={pos(21, 77, { fontSize: 138, color: "#6a6a6a" })}>
        <CountUp value={c(i).value} active={active} delay={countDelay(card(i + 1))} />
      </span>
      <p className="dsCaption" style={pos(21, 234, { width: 260, fontWeight: 700 })}>
        {rich(c(i).text)}
      </p>
    </div>
  );
  const tall = (x: number, i: number) => (
    <div key={i} className="dsBox dsBoxDeep dk dkRise" style={at(x, 632, { w: 300, h: 348, d: card(i + 1) })}>
      <span className="dsBig dsGradGrey" style={pos(25, 31, { fontSize: 138 })}>
        <CountUp value={c(i).value} active={active} delay={countDelay(card(i + 1))} />
      </span>
      <p className="dsCaption" style={pos(29, 200, { width: 243 })}>
        {rich(c(i).text)}
      </p>
      <span className="dsAccent" style={pos(29, 285)} />
      <span className="dsLabel" style={pos(29, 298, { fontSize: 17 })}>
        {c(i).label}
      </span>
    </div>
  );

  return (
    <div className="dsSlide">
      <SectionTitle>{t.title}</SectionTitle>
      <span className="dsCornerMark dk dkPop" style={at(1823, 68, { w: 44, h: 44, d: 300 })} />
      <p className="dsIntro dk dkRise" style={at(98, 155, { w: 1371, d: 140 })}>
        {t.intro}
      </p>

      <div className="dsBox dsBoxDeep dsBoxOutline dk dkRise" style={at(99, 266, { w: 853, h: 342, d: card(0) })}>
        <span className="dsLiveDot" style={pos(37, 31)} />
        <span className="dsBig dsGradOrange" style={pos(54, 45, { fontSize: 208 })}>
          <CountUp value={t.main.value} active={active} delay={countDelay(card(0))} duration={1800} />
        </span>
        <span className="dsOutOf" style={pos(300, 114)}>
          {t.main.outOf}
        </span>
        <p className="dsLead" style={pos(458, 111, { width: 300, fontSize: 22 })}>
          {rich(t.main.text)}
        </p>
        <span className="dsAccent" style={pos(458, 212, { width: 25, height: 3 })} />
        <span className="dsLabel" style={pos(458, 229, { fontSize: 23 })}>
          {t.main.label}
        </span>
      </div>

      {small(976, 0)}
      {small(1300, 1)}

      <div className="dsBox dsBoxDeep dk dkRise" style={at(99, 632, { w: 521, h: 197, d: card(3) })}>
        <span className="dsBig dsGradGrey" style={pos(26, 8, { fontSize: 166 })}>
          <CountUp value={c(2).value} active={active} delay={countDelay(card(3))} />
        </span>
        <span className="dsBigUnit" style={pos(219, 95, { fontSize: 59 })}>
          {c(2).unit}
        </span>
        <span className="dsLabel" style={pos(292, 46, { fontSize: 17 })}>
          {c(2).label}
        </span>
        <span className="dsAccent" style={pos(294, 76)} />
        <p className="dsCaption" style={pos(294, 88, { width: 205 })}>
          {rich(c(2).text)}
        </p>
      </div>

      <div className="dsBox dsBoxDeep dk dkRise" style={at(644, 632, { w: 308, h: 197, d: card(4) })}>
        <span className="dsBig dsGradGrey" style={pos(24, 4, { fontSize: 77 })}>
          <CountUp value={c(3).value} active={active} delay={countDelay(card(4))} />
        </span>
        <span className="dsBigUnit" style={pos(116, 38, { fontSize: 39 })}>
          {c(3).unit}
        </span>
        <span className="dsAccent" style={pos(34, 101, { width: 20 })} />
        <p className="dsCaption" style={pos(34, 114, { width: 238, fontSize: 14 })}>
          {rich(c(3).text)}
        </p>
      </div>

      {tall(976, 4)}
      {tall(1300, 5)}

      <div className="dsBox dsBoxDeep dk dkRise" style={at(99, 853, { w: 853, h: 127, d: card(7) })}>
        <span className="dsQuoteMark" style={pos(23, 10)}>
          “
        </span>
        <p className="dsLead" style={pos(72, 35, { width: 732, fontSize: 22 })}>
          {rich(t.quote)}
        </p>
        <span className="dsQuoteMark" style={pos(797, 52)}>
          ”
        </span>
      </div>
    </div>
  );
}

/* ---- Aprendizados: texto à esquerda e celulares flutuando à direita ---- */
const LEARN_PHONES = [
  { n: 1, x: 1095, y: 0, w: 364, h: 509 },
  { n: 7, x: 1458, y: 0, w: 364, h: 319 },
  { n: 2, x: 1669, y: 124, w: 251, h: 537 },
  { n: 3, x: 1302, y: 326, w: 364, h: 536 },
  { n: 5, x: 938, y: 516, w: 364, h: 536 },
  { n: 4, x: 1512, y: 668, w: 364, h: 412 },
  { n: 6, x: 1145, y: 869, w: 364, h: 211 },
];

export function Learning() {
  const t = useText().learning;
  return (
    <div className="dsSlide">
      {LEARN_PHONES.map((p, i) => (
        <div key={p.n} className="dsLearnPhone dk dkRise" style={at(p.x, p.y, { w: p.w, h: p.h, d: 300 + i * 110, dur: 1300 })}>
          <img src={`${IMG}/learn-${p.n}.png`} alt="" style={{ animationDelay: `${-i * 1.7}s` } as CSSProperties} />
        </div>
      ))}

      <SectionTitle>{t.title}</SectionTitle>
      <div className="dsLearnText" style={at(98, 240, { w: 865 })}>
        {t.blocks.map((b, i) =>
          b.h ? (
            <h3 key={i} className="dk dkRise" style={delay(150 + i * 95)}>
              {b.h}
            </h3>
          ) : (
            <p key={i} className="dk dkRise" style={delay(150 + i * 95)}>
              {rich(b.p ?? "")}
            </p>
          ),
        )}
      </div>
    </div>
  );
}

/* ---- Obrigado ---- */
export function Thanks() {
  const t = useText().thanks;
  return (
    <div className="dsSlide dsInter">
      <Squircle id="dsThanksStroke" color="#ff5600" x={596} y={170} />
      <p className="dsThanks dk dkTrack" style={at(0, 451, { w: 1920, d: 500, dur: 1600 })}>
        {t}
      </p>
    </div>
  );
}
