import type { CSSProperties } from "react";
import type { SlideProps } from "../Deck";
import CountUp from "../CountUp";
import { at, countDelay, delay, IMG, rich, SectionTitle, Squircle, useText } from "./shared";

/* Capa, paradoxo, papel, investigação, onde a jornada quebra e resultado.
 * O texto vem de useText(); aqui ficam posições do Figma, cores e animações. */

/* ---- Capa ---- */
export function Cover() {
  const t = useText().cover;
  return (
    <div className="dsSlide">
      <div className="dsGlow dk dkFade" style={at(-502, -109, { w: 761, h: 575, dur: 2400 })}>
        <span />
      </div>

      <img className="dk dkFade" src={`${IMG}/itau.webp`} alt="" style={at(1834, 43, { w: 42, h: 42, d: 200 })} />

      <Squircle id="dsCoverStroke" color="#ff5600" x={507} y={397} d={300} big />

      <img className="dsCoverPhone dk" src={`${IMG}/phone-cover.webp`} alt="" style={at(676, 512, { w: 568, h: 568, d: 450, dur: 1600 })} />
      <div className="dsCoverFade" style={at(212, 856, { w: 1512, h: 226 })} />

      <p className="dsCoverTitle dk dkBlur" style={at(0, 130, { w: 1920, d: 0, dur: 1200 })}>
        {t.title}
      </p>
      <p className="dsCoverSubtitle dk dkRise" style={at(0, 176, { w: 1920, d: 180 })}>
        {t.subtitle}
      </p>
      <p className="dsCoverLead dk dkRise" style={at(0, 230, { w: 1920, d: 280 })}>
        {t.lead}
      </p>
      <span className="dsDot dsDotSmall dk dkPop" style={at(952, 279, { w: 15, h: 15, d: 400 })} />
    </div>
  );
}

/* ---- Paradoxo: barras que crescem da base ---- */
const BAR_BASE = 929;
/** Presencial e digital de cada grupo, na ordem do texto; cx = centro do número */
const BAR_GROUPS = [
  { labelX: 677, bars: [{ x: 677, h: 435 }, { x: 963, h: 290 }] },
  { labelX: 1297, bars: [{ x: 1297, h: 218 }, { x: 1582, h: 87 }] },
];

export function Paradox({ active }: SlideProps) {
  const t = useText().paradox;
  return (
    <div className="dsSlide">
      <SectionTitle small>{t.title}</SectionTitle>
      <h3 className="dsHeadline" style={at(99, 135, { w: 1200 })}>
        {t.headline.split("\n").map((line, i) => (
          <span className="dkMask" key={i}>
            <span className="dk dkLine" style={delay(120 + i * 90, 1000)}>
              {line}
            </span>
          </span>
        ))}
      </h3>

      {t.legend.slice(0, 2).map((l, i) => (
        <span key={l} className="dsLegend dk dkPop" style={at(99, 327 + i * 64, { d: 450 + i * 120 })}>
          <i className={i ? "isDigital" : undefined} />
          {l}
        </span>
      ))}

      {BAR_GROUPS.map((g, gi) => {
        const group = t.groups[gi];
        if (!group) return null;
        return (
          <div key={gi} className="dsRowWrap">
            {g.bars.map((b, i) => {
              const bar = group.bars[i];
              if (!bar) return null;
              // O segundo grupo (ativação) entra depois: é a virada do slide
              const d = 600 + gi * 900 + i * 250;
              const top = BAR_BASE - b.h;
              return (
                <div key={i} className="dsRowWrap">
                  <span
                    className={`dsBar${i ? " isDigital" : ""} dk dkGrowY`}
                    style={{ ...at(b.x, top, { w: 230, h: b.h, d, dur: 1500 }), transformOrigin: "50% 100%" }}
                  />
                  <span className="dsBarLabel dk dkRise" style={at(b.x - 24, top - 160, { w: 278, d: d + 250 })}>
                    {bar.label}
                  </span>
                  <span className={`dsBarValue${i ? " isDigital" : ""} dk dkRise`} style={at(b.x - 36, top - 134, { w: 302, d: d + 300 })}>
                    <CountUp value={bar.value} active={active} delay={countDelay(d)} />%
                  </span>
                </div>
              );
            })}
            <span className={`dsBarGroup${gi ? " isKey" : ""} dk dkFade`} style={at(g.labelX, 963, { w: 515, d: 600 + gi * 900 })}>
              {group.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ---- Meu papel e o time: linha horizontal que acende da esquerda para a direita ---- */
export function Role() {
  const t = useText().role;
  const block = (b: { title: string; text: string[] }, x: number, y: number, textY: number, w: number, d: number) => (
    <div className="dsRowWrap">
      <h3 className="dsRoleTitle dk dkRise" style={at(x, y, { d })}>
        {b.title}
      </h3>
      <div className="dsRoleText" style={at(x, textY, { w })}>
        {b.text.map((p, i) => (
          <p key={i} className="dk dkRise" style={delay(d + 120 + i * 110)}>
            {rich(p)}
          </p>
        ))}
      </div>
    </div>
  );
  return (
    <div className="dsSlide">
      <SectionTitle small>{t.title}</SectionTitle>
      <p className="dsStatement dk dkRise" style={at(98, 155, { w: 1077, d: 140 })}>
        {rich(t.statement)}
      </p>

      <span className="dsTimelineBar dk dkGrowX" style={at(0, 644, { w: 1920, h: 17, d: 300, dur: 1800 })} />
      <span className="dsTimelineDot dk dkPop" style={at(98, 649, { w: 7, h: 7, d: 500 })} />
      <span className="dsTimelineDot dk dkPop" style={at(899, 649, { w: 7, h: 7, d: 1000 })} />

      {block(t.led, 98, 357, 424, 619, 500)}
      {block(t.designed, 899, 503, 556, 653, 1000)}
      {block(t.team, 899, 690, 757, 780, 1300)}
    </div>
  );
}

/* ---- Jornada: o mesmo layout mostra a investigação e o resultado ---- */
type RowLayout = { y: number; labelX?: number; color: string; dash: { x: number; w: number; color: string }; line: number; chips: { x: number; w: number }[] };
type JourneyLayout = {
  /** Título de seção pequeno (24px) ou o de 32px */
  smallTitle?: boolean;
  headlineWidth: number;
  subY?: number;
  cards?: { x: number; color: string }[];
  ruleY: number;
  rows: RowLayout[];
  rowRules: number[];
  statsLabelY?: number;
  statsY: number;
  stats: number[];
  statRules: number[];
};
type JourneyContent = {
  title: string;
  headline: string[];
  sub?: string;
  cards?: { label: string; text: string }[];
  overview: string;
  rows: { label: string; chips: string[] }[];
  statsLabel?: string;
  stats: { value: string; unit?: string; text: string }[];
};

const ROW_COLORS = ["#ff5600", "#ff8400", "#8f00d9"];

function Journey({ active, layout: l, text: t }: SlideProps & { layout: JourneyLayout; text: JourneyContent }) {
  return (
    <div className="dsSlide">
      {l.smallTitle ? (
        <SectionTitle small>{t.title}</SectionTitle>
      ) : (
        <SectionTitle size={32} top={89}>
          {t.title}
        </SectionTitle>
      )}

      <h3 className="dsHeadline" style={at(92, 168, { w: l.headlineWidth })}>
        {t.headline.map((line, i) => (
          <span className="dkMask" key={i}>
            <span className="dk dkLine" style={delay(120 + i * 90, 1000)}>
              {rich(line)}
            </span>
          </span>
        ))}
      </h3>
      {t.sub && l.subY && (
        <p className="dsIntro dk dkRise" style={at(92, l.subY, { w: 745, d: 420 })}>
          {t.sub}
        </p>
      )}

      {l.cards?.map((p, i) => {
        const c = t.cards?.[i];
        if (!c) return null;
        return (
          <div key={i} className="dsCard dsPrinciple dk dkRise" style={at(p.x, 290, { w: 253, h: 166, d: 450 + i * 110 })}>
            <span className="dsAccent" style={{ background: p.color }} />
            <span className="dsLabel">{c.label}</span>
            <p>{c.text}</p>
          </div>
        );
      })}

      <span className="dsRule dk dkGrowX" style={at(92, l.ruleY, { w: 1828, d: 600, dur: 1400 })} />
      <span className="dsLabel dk dkFade" style={at(92, l.ruleY + 23, { d: 800 })}>
        {t.overview}
      </span>

      {l.rowRules.map((y, i) => (
        <span key={y} className="dsRowRule dk dkGrowX" style={at(92, y, { w: 1828, d: 850 + i * 120, dur: 1400 })} />
      ))}

      {l.rows.map((r, i) => {
        const row = t.rows[i];
        if (!row) return null;
        const d = 950 + i * 220;
        return (
          <div key={i} className="dsRowWrap">
            <span className="dsRowLine dk dkGrowX" style={{ ...at(r.line, r.y, { w: 1920 - r.line, d: d + 350, dur: 1800 }), background: r.color }} />
            <span className="dsRowDash dk dkGrowX" style={{ ...at(r.dash.x, r.y - 1, { w: r.dash.w, d: d + 120, dur: 700 }), color: r.dash.color }} />
            <span className="dsRowLabel dk dkRise" style={at(r.labelX ?? 107, r.y - 14, { d })}>
              <i style={{ background: r.color }} />
              {row.label}
            </span>
            {r.chips.map((c, j) =>
              row.chips[j] ? (
                <span key={j} className="dsChip dk dkPop" style={at(c.x, r.y - 16, { w: c.w, d: d + 250 + j * 110 })}>
                  {row.chips[j]}
                </span>
              ) : null,
            )}
          </div>
        );
      })}

      <div className="dsJourneyFade" style={at(1440, l.rows[0].y - 60, { w: 480, h: l.rows[l.rows.length - 1].y - l.rows[0].y + 120 })} />

      {t.statsLabel && l.statsLabelY && (
        <span className="dsLabel dk dkFade" style={at(92, l.statsLabelY, { d: 1550 })}>
          {t.statsLabel}
        </span>
      )}
      {l.stats.map((x, i) => {
        const s = t.stats[i];
        if (!s) return null;
        const d = 1650 + i * 110;
        return (
          <div key={x} className="dsStat dk dkRise" style={at(x, l.statsY, { w: 200, d })}>
            <span className="dsStatValue dsGradSilver">
              <CountUp value={s.value} active={active} delay={countDelay(d)} mode={s.value === "404" ? "scramble" : undefined} />
            </span>
            {s.unit && <span className="dsStatUnit">{s.unit}</span>}
            <p>{rich(s.text)}</p>
          </div>
        );
      })}
      {l.statRules.map((x, i) => (
        <span key={x} className="dsStatRule dk dkFade" style={at(x, l.statsY + 14, { h: 135, d: 1700 + i * 110 })} />
      ))}
    </div>
  );
}

const INVESTIGATION: JourneyLayout = {
  smallTitle: true,
  headlineWidth: 900,
  subY: 408,
  cards: [
    { x: 1032, color: ROW_COLORS[0] },
    { x: 1303, color: ROW_COLORS[1] },
    { x: 1574, color: ROW_COLORS[2] },
  ],
  ruleY: 526,
  rows: [
    {
      y: 621,
      color: ROW_COLORS[0],
      dash: { x: 346, w: 132, color: "#ff5600" },
      line: 609,
      chips: [
        { x: 485, w: 212 },
        { x: 718, w: 233 },
      ],
    },
    {
      y: 699,
      color: ROW_COLORS[1],
      dash: { x: 266, w: 211, color: "#3e3e3e" },
      line: 612,
      chips: [
        { x: 485, w: 178 },
        { x: 681, w: 156 },
      ],
    },
    { y: 776, color: ROW_COLORS[2], dash: { x: 387, w: 91, color: "#353535" }, line: 612, chips: [{ x: 485, w: 180 }] },
  ],
  rowRules: [659, 737, 820],
  statsY: 894,
  stats: [92, 518, 912, 1299, 1703],
  statRules: [398, 792, 1179, 1583],
};

const RESULT: JourneyLayout = {
  headlineWidth: 1100,
  ruleY: 447,
  rows: [
    {
      y: 542,
      labelX: 97,
      color: ROW_COLORS[0],
      dash: { x: 346, w: 132, color: "#ff5600" },
      line: 609,
      chips: [
        { x: 485, w: 212 },
        { x: 705, w: 233 },
        { x: 946, w: 156 },
      ],
    },
    {
      y: 620,
      labelX: 104,
      color: ROW_COLORS[1],
      dash: { x: 288, w: 190, color: "#3e3e3e" },
      line: 612,
      chips: [
        { x: 485, w: 178 },
        { x: 671, w: 146 },
      ],
    },
    {
      y: 697,
      labelX: 104,
      color: ROW_COLORS[2],
      dash: { x: 387, w: 91, color: "#353535" },
      line: 612,
      chips: [{ x: 673, w: 303 }],
    },
  ],
  rowRules: [580, 658, 741],
  statsLabelY: 764,
  statsY: 797, // a legenda do último número fica acima dos controles no celular deitado
  /* Seis colunas iguais, de 295px, até a margem direita */
  stats: [92, 387, 682, 977, 1272, 1567],
  statRules: [343, 638, 933, 1228, 1523, 1818],
};

export function Investigation({ active }: SlideProps) {
  return <Journey active={active} layout={INVESTIGATION} text={useText().investigation} />;
}

export function Result({ active }: SlideProps) {
  return <Journey active={active} layout={RESULT} text={useText().result} />;
}

/* ---- Onde a jornada quebra: a história da Joana e os números ---- */
const unit = (text: string | undefined, color: string, fontSize = 60) =>
  text ? (
    <span className="dsUnit" style={{ color, fontSize }}>
      {text}
    </span>
  ) : null;

export function Breaks({ active }: SlideProps) {
  const t = useText().breaks;
  const card = (i: number) => 250 + i * 130;
  const pos = (left: number, top: number, extra?: CSSProperties) => ({ left, top, ...extra });
  const col = (i: number) => t.column[i] ?? { value: "", text: "" };
  return (
    <div className="dsSlide">
      <SectionTitle small>{t.title}</SectionTitle>
      <p className="dsIntro dk dkRise" style={at(98, 155, { w: 1371, d: 140 })}>
        {t.intro}
      </p>

      <div className="dsBox dk dkRise" style={at(99, 266, { w: 524, h: 342, d: card(0) })}>
        <span className="dsLabel" style={pos(44, 38, { fontSize: 20.7 })}>
          {t.story.label}
        </span>
        <span className="dsAccent" style={pos(46, 73)} />
        <p className="dsQuote" style={pos(44, 113, { width: 439 })}>
          {t.story.text}
        </p>
      </div>

      <div className="dsBox dk dkRise" style={at(652, 266, { w: 300, h: 342, d: card(1) })}>
        <span className="dsLabel" style={pos(30, 35, { fontSize: 17.15 })}>
          {t.time.label}
        </span>
        <span className="dsAccent" style={pos(33, 73)} />
        <span className="dsBig dsGradOrange" style={pos(26, 77, { fontSize: 137.7 })}>
          <CountUp value={t.time.value} active={active} delay={countDelay(card(1))} />
        </span>
        <p className="dsCaption" style={pos(30, 234, { width: 243 })}>
          {rich(t.time.text)}
        </p>
      </div>

      {/* Lacunas: número tracejado, as linhas andam */}
      <div className="dsBox dk dkRise" style={at(981, 266, { w: 300, h: 342, d: card(2) })}>
        <span className="dsLabel" style={pos(31, 33, { fontSize: 20.7 })}>
          {t.gaps.label}
        </span>
        <span className="dsAccent" style={pos(37, 73, { width: 22 })} />
        <svg className="dsDashed" style={pos(21, 77)} width="200" height="178" viewBox="0 0 200 178" aria-label={t.gaps.value}>
          <text x="0" y="146">
            {t.gaps.value}
          </text>
        </svg>
        <p className="dsCaption" style={pos(21, 234, { width: 260 })}>
          {rich(t.gaps.text)}
        </p>
      </div>

      <div className="dsBox dk dkRise" style={at(1310, 266, { w: 300, h: 714, d: card(3) })}>
        <span className="dsBig dsGradGrey" style={pos(38, 14, { fontSize: 128.95 })}>
          <CountUp value={col(0).value} active={active} delay={countDelay(card(3))} />
          {unit(col(0).unit, "#424242")}
        </span>
        <p className="dsCaption" style={pos(43, 155, { width: 221 })}>
          {rich(col(0).text)}
        </p>
        <span className="dsDivider" style={pos(28, 227, { width: 250 })} />
        <span className="dsBig dsGradOrange" style={pos(38, 255, { fontSize: 128.95 })}>
          <CountUp value={col(1).value} active={active} delay={countDelay(card(3) + 200)} />
          {unit(col(1).unit, "#ffb586")}
        </span>
        <p className="dsCaption" style={pos(41, 396, { width: 210 })}>
          {rich(col(1).text)}
        </p>
        <span className="dsDivider" style={pos(28, 468, { width: 250 })} />
        <span className="dsBig dsGradGrey" style={pos(38, 496, { fontSize: 113.92 })}>
          <CountUp value={col(2).value} active={active} delay={countDelay(card(3) + 400)} mode="scramble" />
        </span>
        <p className="dsCaption" style={pos(43, 622, { width: 235 })}>
          {rich(col(2).text)}
        </p>
      </div>

      <div className="dsBox dk dkRise" style={at(99, 637, { w: 853, h: 342, d: card(4) })}>
        <span className="dsBig dsGradSilver" style={pos(64, 45, { fontSize: 208 })}>
          <CountUp value={t.access.value} active={active} delay={countDelay(card(4))} duration={1800} />
          {unit(t.access.unit, "#505050")}
        </span>
        <p className="dsLead" style={pos(458, 111, { width: 333 })}>
          {rich(t.access.text)}
        </p>
        <span className="dsAccent" style={pos(458, 186, { width: 25, height: 3 })} />
        <span className="dsLabel" style={pos(458, 203, { fontSize: 22.55 })}>
          {t.access.label}
        </span>
      </div>

      <div className="dsBox dk dkRise" style={at(981, 637, { w: 300, h: 342, d: card(5) })}>
        <span className="dsBig dsGradGrey" style={pos(26, 31, { fontSize: 137.7 })}>
          <CountUp value={t.rework.value} active={active} delay={countDelay(card(5))} />
          {unit(t.rework.unit, "#424242")}
        </span>
        <p className="dsCaption" style={pos(29, 215, { width: 243 })}>
          {rich(t.rework.text)}
        </p>
        <span className="dsAccent" style={pos(29, 283)} />
        <span className="dsLabel" style={pos(29, 296, { fontSize: 17.15 })}>
          {t.rework.label}
        </span>
      </div>
    </div>
  );
}
