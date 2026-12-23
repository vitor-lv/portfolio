import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DeckInteractive, type SlideProps } from "../Deck";
import CountUp from "../CountUp";
import AccountOpening, { type Moment } from "../../demos/opening/AccountOpening";
import { PhoneFrame } from "../../demos/PhoneFrame";
import { at, countDelay, delay, IMG, rich, SectionTitle, Squircle, useText } from "./shared";

/* Solução e fechamento: decisões de design, telas, protótipo, pesquisa, entrega, aprendizados e obrigado */

/* ---- Decisões de design (fundo claro) ---- */
const DEFINITIONS: { y: number; w: number; icon: ReactNode }[] = [
  { y: 218, w: 834, icon: <img src={`${IMG}/ids.webp`} alt="" width={85} height={57} /> },
  { y: 399, w: 834, icon: <img src={`${IMG}/benchmarks.webp`} alt="" width={236} height={35} /> },
  { y: 587, w: 805, icon: <span className="dsEmoji">👀</span> },
  { y: 783, w: 834, icon: <span className="dsEmoji">🔎</span> },
];

export function DesignDefinitions() {
  const t = useText().design;
  return (
    <div className="dsSlide dsLight">
      <SectionTitle small>{t.title}</SectionTitle>

      {DEFINITIONS.map((def, i) =>
        t.items[i] ? (
          <div key={i} className="dsDefinition dk dkRise" style={at(98, def.y, { w: def.w, d: 200 + i * 150 })}>
            {def.icon}
            <p>{rich(t.items[i])}</p>
          </div>
        ) : null,
      )}

      <img className="dsHand dk" src={`${IMG}/hand-phone.webp`} alt="" style={at(1102, 177, { w: 783, h: 903, d: 300, dur: 1600 })} />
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
          <img className="dk dkWipe" src={`${IMG}/journey-screens.webp`} alt="" style={delay(200, 1600)} />
        </div>
        <div className="dsScreensBand dk dkRise" style={{ ...at(0, 0, { w: 1920, h: 1080, d: 700, dur: 1100 }), ...band(410, 670) }}>
          <img className="dk dkWipe" src={`${IMG}/journey-screens.webp`} alt="" style={delay(800, 1800)} />
        </div>
      </div>
    </div>
  );
}

/* ---- Protótipo navegável, da abertura de conta às missões. O texto acompanha a jornada ---- */
export function Prototype() {
  const text = useText().prototype;
  const [moment, setMoment] = useState<Moment>("opening");
  const t = (moment !== "opening" && text[moment]) || text;
  return (
    <div className="dsSlide dsLight">
      {/* A key remonta o texto a cada momento: a animação de entrada roda de novo */}
      <Fragment key={moment}>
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
      </Fragment>
      <p className="dsProtoHint dk dkFade" style={at(98, 430, { d: 1000 })}>
        <i /> {text.hint}
      </p>

      <DeckInteractive className="dsProtoPhone dk dkRise" style={at(1120, 90, { d: 300, dur: 1400 })}>
        <AccountOpening caption="" scale={1.22} onMoment={setMoment} />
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
      <span className="dsAccent" style={pos(29, 301)} />
      <span className="dsLabel" style={pos(29, 314, { fontSize: 17 })}>
        {c(i).label}
      </span>
    </div>
  );

  return (
    <div className="dsSlide">
      <SectionTitle small>{t.title}</SectionTitle>
      <span className="dsCornerMark dk dkPop" style={at(1823, 68, { w: 44, h: 44, d: 300 })} />
      <p className="dsIntro dk dkRise" style={at(98, 155, { w: 1371, d: 140 })}>
        {t.intro}
      </p>

      <div className="dsBox dsBoxDeep dsBoxOutline dk dkRise" style={at(99, 266, { w: 853, h: 342, d: card(0) })}>
        <span className="dsLiveDot" style={pos(37, 157)} />
        <span className="dsBig dsGradOrange" style={pos(57, 41, { fontSize: 208 })}>
          <CountUp value={t.main.value} active={active} delay={countDelay(card(0))} duration={1800} />
        </span>
        <span className="dsOutOf" style={pos(328, 126)}>
          {t.main.outOf}
        </span>
        <p className="dsLead" style={pos(499, 88, { width: 300, fontSize: 22 })}>
          {rich(t.main.text)}
        </p>
        <span className="dsAccent" style={pos(499, 186, { width: 25, height: 3 })} />
        <span className="dsLabel" style={pos(499, 203, { fontSize: 23 })}>
          {t.main.label}
        </span>
      </div>

      {small(976, 0)}
      {small(1300, 1)}

      <div className="dsBox dsBoxDeep dk dkRise" style={at(99, 632, { w: 521, h: 197, d: card(3) })}>
        <span className="dsBig dsGradGrey" style={pos(26, 17, { fontSize: 130 })}>
          <CountUp value={c(2).value} active={active} delay={countDelay(card(3))} />
        </span>
        <span className="dsBigUnit" style={pos(188, 95, { fontSize: 59 })}>
          {c(2).unit}
        </span>
        <span className="dsLabel" style={pos(258, 46, { fontSize: 17 })}>
          {c(2).label}
        </span>
        <span className="dsAccent" style={pos(260, 76)} />
        <p className="dsCaption" style={pos(260, 88, { width: 245 })}>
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

/* ---- Do design à entrega: as etapas em colunas e o que aconteceu em cada uma ---- */
const PHASE_X = [118, 470, 820, 1170, 1460];
/** Na ordem de delivery.items */
const PILLS: { x: number; y: number; w: number; kind?: "isMine" | "isLive" | "isLater" }[] = [
  { x: 130, y: 460, w: 369 },
  { x: 230, y: 522, w: 357 },
  { x: 300, y: 584, w: 380 },
  { x: 480, y: 646, w: 324 },
  { x: 520, y: 708, w: 273 },
  { x: 600, y: 770, w: 382 },
  { x: 880, y: 646, w: 288, kind: "isMine" },
  { x: 920, y: 708, w: 333 },
  { x: 1060, y: 770, w: 274 },
  { x: 1180, y: 832, w: 309 },
  { x: 1200, y: 894, w: 316 },
  { x: 1240, y: 956, w: 213 },
  { x: 1560, y: 832, w: 149, kind: "isLive" },
  { x: 1600, y: 894, w: 150, kind: "isLive" },
  { x: 1600, y: 956, w: 211, kind: "isLater" },
];

export function Delivery() {
  const t = useText().delivery;
  return (
    <div className="dsSlide">
      <SectionTitle small>{t.title}</SectionTitle>
      <h3 className="dsDeliveryTitle dk dkRise" style={at(118, 150, { w: 820, d: 120 })}>
        {rich(t.headline)}
      </h3>
      <p className="dsIntro dsDeliveryText dk dkRise" style={at(1000, 160, { w: 800, d: 260 })}>
        {t.text}
      </p>

      {PHASE_X.map((x, i) => {
        const d = 400 + i * 130;
        return (
          <div key={x} className="dsRowWrap">
            <span className="dsPhaseLine dk dkGrowY" style={at(x, 330, { w: 1, h: 680, d, dur: 1400 })} />
            <span className="dsPhaseMark dk dkGrowY" style={at(x, 330, { w: 3, h: 84, d, dur: 700 })} />
            <span className="dsPhaseNum dk dkRise" style={at(x + 20, 330, { d: d + 80 })}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="dsPhaseName dk dkRise" style={at(x + 20, 370, { d: d + 140 })}>
              {t.phases[i]}
            </span>
          </div>
        );
      })}

      {/* As etiquetas se abrem da esquerda para a direita, na ordem do projeto */}
      {PILLS.map((p, i) =>
        t.items[i] ? (
          <span key={i} className={`dsTask ${p.kind ?? ""} dk dkWipe`} style={at(p.x, p.y, { w: p.w, h: 46, d: 900 + i * 110, dur: 800 })}>
            {t.items[i]}
          </span>
        ) : null,
      )}
    </div>
  );
}

/* ---- Aprendizados: texto à esquerda e celulares flutuando à direita ----
 * Telas: prints do protótipo atual (Jornada PJ), sem o aparelho. x e y são o centro do celular */
const LEARN_PHONES = [
  { screen: "home", x: 1277, y: 241 },
  { screen: "success", x: 1640, y: 51 },
  { screen: "welcome", x: 1851, y: 392 },
  { screen: "missions", x: 1484, y: 594 },
  { screen: "intro", x: 1120, y: 784 },
  { screen: "machine", x: 1694, y: 936 },
  { screen: "security", x: 1327, y: 1137 },
];

export function Learning() {
  const t = useText().learning;
  return (
    <div className="dsSlide">
      {LEARN_PHONES.map((p, i) => (
        <div key={p.screen} className="dsLearnPhone dk dkRise" style={at(p.x, p.y, { d: 300 + i * 110, dur: 1300 })} aria-hidden>
          <div className="dsLearnFloat" style={{ animationDelay: `${-i * 1.7}s` }}>
            <div className="dsLearnTilt">
              <PhoneFrame scale={0.67}>
                <img src={`${IMG}/screen-${p.screen}.webp`} alt="" width={320} height={710} />
              </PhoneFrame>
            </div>
          </div>
        </div>
      ))}

      <SectionTitle>{t.title}</SectionTitle>
      <h3 className="dsLearnHeading dk dkRise" style={at(98, 240, { w: 902, d: 150 })}>
        {t.heading}
      </h3>
      <div className="dsLearnText" style={at(98, 300, { w: 865 })}>
        {t.blocks.map((b, i) => (
          <div key={i} className="dk dkRise" style={delay(320 + i * 180)}>
            <h4>{b.h}</h4>
            <p>{rich(b.p)}</p>
          </div>
        ))}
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
      {/* Atalho para a outra apresentação: a senha é a mesma, então abre direto.
          No canto de baixo à direita, acima dos controles da apresentação */}
      <DeckInteractive className="dk dkRise" style={at(1352, 756, { w: 470, d: 1300, dur: 900 })}>
        <Link to="/case/beyond-banking" className="dsNext">
          <img src="/cases/beyond-banking.webp" alt="" width={152} height={114} />
          <span className="dsNextText">
            <span>Next</span>
            <strong>Beyond Banking</strong>
          </span>
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="m6 3 5 5-5 5" />
          </svg>
        </Link>
      </DeckInteractive>
    </div>
  );
}
