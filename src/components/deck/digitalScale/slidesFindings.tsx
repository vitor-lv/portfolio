import type { CSSProperties } from "react";
import type { SlideProps } from "../Deck";
import CountUp from "../CountUp";
import type { DeckText } from "./content";
import { at, countDelay, delay, rich, SectionTitle, Squircle, useText } from "./shared";

/* Diagnóstico: slides de título, números grandes de cada problema e o Builder */

type ChapterKey = keyof DeckText["chapters"];

/* ---- Título de capítulo dentro do contorno ---- */
type TitleLayout = { labelTop: number; titleTop: number; titleSize: number; subTop: number; subSize: number };
const TITLE_DEFAULT: TitleLayout = { labelTop: 445, titleTop: 483, titleSize: 78, subTop: 587, subSize: 39 };

export function ChapterTitle({ chapter, color, layout = TITLE_DEFAULT }: { chapter: ChapterKey; color: string; layout?: TitleLayout }) {
  const t = useText().chapters[chapter];
  return (
    <div className="dsSlide dsInter">
      <Squircle id={`dsT-${chapter}`} color={color} x={596} y={269} />
      <p className="dsChapterLabel dk dkFade" style={at(0, layout.labelTop, { w: 1920, d: 250 })}>
        {t.label}
      </p>
      <h2 className="dsChapterTitle dk dkTrack" style={{ ...at(0, layout.titleTop, { w: 1920, d: 350, dur: 1300 }), fontSize: layout.titleSize }}>
        {t.title}
      </h2>
      <p className="dsSerif dk dkRise" style={{ ...at(0, layout.subTop, { w: 1920, d: 750 }), fontSize: layout.subSize, lineHeight: 1.2 }}>
        {t.sub}
      </p>
    </div>
  );
}

/* ---- Número em destaque dentro do contorno (slides 8, 10 e 12) ----
 * Chegando do slide de título, o título encolhe e sobe até virar o rótulo do topo. */
type FocusTheme = {
  color: string;
  gradient: [string, string];
  unitColor: string;
  unitBig?: boolean;
  pctColor?: string;
};
type FocusContent = { value: string; unit?: string; text: string; pill?: string; stats?: { value: string; text: string }[]; notes?: string[] };

// Do título (78px, centro em y 530) até o rótulo (19,9px, centro em y 249), e o mesmo para o subtítulo
const MORPH_KICKER = { "--my": "281px", "--ms": 78 / 19.9 } as CSSProperties;
const MORPH_SUB = { "--my": "335px", "--ms": 39 / 16.8 } as CSSProperties;

const STAT_CENTERS = [481, 960, 1443];
const NOTES = [
  { x: 308, w: 522 },
  { x: 1058, w: 506 },
];

export function Focus({ active, chapter, theme }: SlideProps & { chapter: Exclude<ChapterKey, "builder">; theme: FocusTheme }) {
  const text = useText();
  const head = text.chapters[chapter];
  const t: FocusContent = text.focus[chapter];
  return (
    <div className="dsSlide dsInter">
      <Squircle id={`dsF-${chapter}`} color={theme.color} x={596} y={173} morphY={96} />

      <p className="dsKicker dk dkRise dkMorph" style={{ ...at(0, 237, { w: 1920, d: 250 }), ...MORPH_KICKER }}>
        {head.title}
      </p>
      <p className="dsSerif dk dkRise dkMorph" style={{ ...at(0, 265, { w: 1920, d: 340 }), ...MORPH_SUB }}>
        {head.sub}
      </p>

      <div className="dsHero dk dkBlur" style={at(0, 318, { w: 1920, d: 450, dur: 1300 })}>
        <span className="dsHeroValue" style={{ backgroundImage: `linear-gradient(180deg, ${theme.gradient[0]} 15%, ${theme.gradient[1]} 90%)` }}>
          <CountUp value={t.value} active={active} delay={countDelay(450)} duration={1600} mode={t.value === "404" ? "scramble" : undefined} />
        </span>
        {t.unit && (
          <span className={theme.unitBig ? "dsHeroUnit isBig" : "dsHeroUnit"} style={{ color: theme.unitColor }}>
            {t.unit}
          </span>
        )}
      </div>

      <p className="dsHeroText dk dkRise" style={at(638, 576, { w: 644, d: 750 })}>
        {rich(t.text)}
      </p>
      {t.pill && (
        <p className="dsPill dk dkPop" style={at(790, 619, { w: 343, h: 30, d: 950 })}>
          <i />
          <span>{rich(t.pill)}</span>
        </p>
      )}

      {t.stats && (
        <>
          <span className="dsLink dk dkGrowX" style={at(638, 847, { w: 175, d: 1350, dur: 800 })} />
          <span className="dsLink dk dkGrowX" style={at(1126, 847, { w: 175, d: 1550, dur: 800 })} />
          {t.stats.slice(0, 3).map((s, i) => {
            const d = 1200 + i * 200;
            return (
              <div key={i} className="dsFocusStat" style={at(STAT_CENTERS[i] - 150, 776, { w: 300 })}>
                <span className="dsFocusValue dk dkRise" style={delay(d)}>
                  <CountUp value={s.value} active={active} delay={countDelay(d)} />
                  <span className="dsFocusPct" style={{ color: theme.pctColor }}>
                    %
                  </span>
                </span>
                <p className="dk dkRise" style={delay(d + 100)}>
                  {rich(s.text)}
                </p>
              </div>
            );
          })}
        </>
      )}

      {t.notes?.slice(0, 2).map((n, i) => (
        <p key={i} className="dsFocusNote dk dkRise" style={at(NOTES[i].x, 811, { w: NOTES[i].w, d: 1200 + i * 200 })}>
          {rich(n)}
        </p>
      ))}
    </div>
  );
}

/* ---- Builder (gerente) e Builder Digital ---- */
function Builder({ digital }: { digital?: boolean }) {
  const b = useText().builder;
  const t = digital ? b.digital : b.human;
  const top = 512;
  const cardTop = top - 142 + (digital ? 0 : 29);
  const cardHeight = digital ? 640 : 553;
  return (
    <div className={`dsSlide dsBuilder ${digital ? "isDigital" : "isHuman"}`}>
      <SectionTitle>{t.title}</SectionTitle>
      <p className="dsProblem dk dkRise" style={at(98, 155, { w: digital ? 1556 : 1371, d: 140 })}>
        <b>{b.problemLabel}</b> {t.problem}
      </p>

      {/* Linha do tempo: abertura → conta aberta → 12 meses, com a bandeira do Builder */}
      <span className="dsBuilderLine dk dkGrowX" style={at(0, 411, { w: 682, d: 300, dur: 1400 })} />
      <span className="dsBuilderTick dk dkGrowY" style={at(289, 342, { w: 1, h: 71, d: 700 })} />
      <span className="dsBuilderFlag dk dkPop" style={at(284, 315, { d: 900 })}>
        🚩
      </span>
      <span className="dsBuilderFlagLabel dk dkFade" style={at(322, 319, { d: 950 })}>
        {b.flag}
      </span>
      {[96, 322, 543].map((x, i) => (
        <span key={x} className={`dsBuilderStep${i === 0 ? " isFirst" : ""} dk dkRise`} style={at(x, 367, { d: 400 + i * 200 })}>
          {b.steps[i]}
        </span>
      ))}

      <div className="dsBuilderGlow dk dkFade" style={at(-81, digital ? 434 : 480, { w: 778, h: digital ? 576 : 472, d: 500, dur: 1600 })} />
      <div className="dsBuilderAbout dk dkRise" style={at(96, top + (digital ? 0 : 18), { w: 521, d: 650 })}>
        <h3>
          👩🏼‍💻 <b>{b.ambition}</b>
        </h3>
        <p>{t.ambition}</p>
        <h3>✍🏽 {b.role}</h3>
        {t.role.map((r, i) => (
          <p key={i}>{rich(r)}</p>
        ))}
      </div>

      <div className="dsBuilderCard dk dkRise" style={at(738, cardTop, { w: 711, h: cardHeight, d: 800 })}>
        <h3>⚙️ {b.method}</h3>
        <ol className="dsMethod">
          {t.method.map((m, i) => (
            <li key={i} className={m.bullet ? "isBullet dk dkRise" : "dk dkRise"} style={delay(1000 + i * 120)}>
              {rich(m.text)}
            </li>
          ))}
        </ol>
      </div>

      <div className="dsBuilderCard dk dkRise" style={at(1492, cardTop, { w: 354, h: cardHeight, d: 950 })}>
        <h3>📊 {b.okrs}</h3>
        <ol className="dsOkrs">
          {t.okrs.map((o, i) => (
            <li key={o} className="dk dkRise" style={delay(1150 + i * 100)}>
              <span>{i + 1}.</span>
              {o}
            </li>
          ))}
        </ol>
        <h3 className="dsTiersTitle">▵ {b.tiers}</h3>
        <ul className="dsTiers">
          {t.tiers.map((tier) => (
            <li key={tier}>{tier}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const BuilderHuman = () => <Builder />;
export const BuilderDigital = () => <Builder digital />;
