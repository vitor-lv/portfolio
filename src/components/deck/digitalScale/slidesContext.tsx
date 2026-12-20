import type { CSSProperties } from "react";
import type { SlideProps } from "../Deck";
import CountUp from "../CountUp";
import { at, countDelay, delay, IMG, rich, SectionTitle, Squircle, useText } from "./shared";

/* Capa e contexto: capa, problema, papel, jornada (antes e depois) e processo.
 * O texto vem de useText(); aqui ficam posições do Figma, cores e animações. */

/* ---- Capa ---- */
export function Cover() {
  const t = useText().cover;
  return (
    <div className="dsSlide">
      <div className="dsGlow dk dkFade" style={at(259, 94, { w: 744, h: 234, dur: 2400 })}>
        <span />
      </div>

      <img className="dk dkFade" src={`${IMG}/itau.png`} alt="" style={at(1834, 43, { w: 42, h: 42, d: 200 })} />

      <Squircle id="dsCoverStroke" color="#ff5600" x={507} y={397} d={300} big />

      <img className="dsCoverPhone dk" src={`${IMG}/phone-cover.png`} alt="" style={at(676, 512, { w: 568, h: 568, d: 450, dur: 1600 })} />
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
      <p className="dsCoverBrand dk dkRise" style={at(0, 306, { w: 1920, d: 460 })}>
        {t.brand}
      </p>
    </div>
  );
}

/* ---- Problema: quatro cards com o título encaixado na borda ---- */
const PROBLEM_CARDS = [
  { x: 98, y: 388, h: 280 },
  { x: 705, y: 388, h: 280, data: true },
  { x: 98, y: 712, h: 243 },
  { x: 705, y: 712, h: 243 },
];

export function Problem() {
  const t = useText().problem;
  return (
    <div className="dsSlide">
      <SectionTitle>{t.title}</SectionTitle>
      <p className="dsIntro dsIntroSmall dk dkRise" style={at(98, 151, { w: 1189, d: 140 })}>
        {t.intro}
      </p>

      {PROBLEM_CARDS.map((c, i) => {
        const card = t.cards[i];
        if (!card) return null;
        return (
          <div key={i} className="dsOutline dk dkRise" style={at(c.x, c.y, { w: 554, h: c.h, d: 300 + i * 130 })}>
            <h3 className="dsOutlineTitle">{card.title}</h3>
            <p className={`dsOutlineBody${c.data ? " isData" : ""}`}>{rich(card.body)}</p>
            <div className="dsChips">
              {card.chips.map((chip) => (
                <span key={chip} className="dsChipSmall">
                  {chip}
                </span>
              ))}
            </div>
          </div>
        );
      })}

      <div className="dsFloatIn dk" style={at(1404, 288, { w: 417, h: 695, d: 500, dur: 1500 })}>
        <img className="dsFloat" src={`${IMG}/phone-problem.png`} alt="" />
      </div>
    </div>
  );
}

/* ---- Meu papel: linha do tempo que acende de cima para baixo ---- */
export function Role() {
  const t = useText().role;
  return (
    <div className="dsSlide">
      <SectionTitle>{t.title}</SectionTitle>
      <p className="dsStatement dk dkRise" style={at(98, 155, { w: 1100, d: 140 })}>
        {rich(t.statement)}
      </p>

      <span className="dsTimelineBar dk dkGrowY" style={at(98, 268, { w: 17, h: 812, d: 250, dur: 1800 })} />
      <span className="dsTimelineDot dk dkPop" style={at(103, 373, { w: 7, h: 7, d: 600 })} />
      <span className="dsTimelineDot dk dkPop" style={at(103, 798, { w: 7, h: 7, d: 1300 })} />

      <h3 className="dsRoleTitle dk dkRise" style={at(148, 357, { d: 550 })}>
        {t.method.title}
      </h3>
      <div className="dsRoleText dk dkRise" style={at(148, 424, { w: 619, d: 700 })}>
        {t.method.text.map((p, i) => (
          <p key={i}>{rich(p)}</p>
        ))}
      </div>

      <h3 className="dsRoleTitle dk dkRise" style={at(148, 782, { d: 1250 })}>
        {t.framework.title}
      </h3>
      <p className="dsRoleText dk dkRise" style={at(148, 835, { w: 653, d: 1400 })}>
        {rich(t.framework.text)}
      </p>
    </div>
  );
}

/* ---- Jornada: o mesmo layout mostra o antes (slide 5) e o depois (slide 26) ---- */
type RowLayout = { y: number; color: string; dash: { x: number; w: number; color: string }; line: number; chips: { x: number; w: number }[] };
type JourneyLayout = {
  headlineWidth: number;
  principles?: { x: number; color: string }[];
  ruleY: number;
  rows: RowLayout[];
  rowRules: number[];
  statsLabelY?: number;
  statsY: number;
  stats: number[];
  statRules: number[];
};
type JourneyContent = {
  headline: string[];
  principles?: { label: string; text: string }[];
  overview: string;
  rows: { label: string; chips: string[] }[];
  statsLabel?: string;
  stats: { value: string; unit?: string; text: string }[];
};

const ROW_COLORS = ["#ff5600", "#ff8400", "#8f00d9"];

function Journey({ active, layout: l, text: t }: SlideProps & { layout: JourneyLayout; text: JourneyContent }) {
  const title = useText().journey.title;
  return (
    <div className="dsSlide">
      <SectionTitle size={32} top={89}>
        {title}
      </SectionTitle>

      <h3 className="dsHeadline" style={at(92, 168, { w: l.headlineWidth })}>
        {t.headline.map((line, i) => (
          <span className="dkMask" key={i}>
            <span className="dk dkLine" style={delay(120 + i * 90, 1000)}>
              {rich(line)}
            </span>
          </span>
        ))}
      </h3>

      {l.principles?.map((p, i) => {
        const c = t.principles?.[i];
        if (!c) return null;
        return (
          <div key={i} className="dsCard dsPrinciple dk dkRise" style={at(p.x, 290, { w: 253, h: 171, d: 450 + i * 110 })}>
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
            <span className="dsRowLabel dk dkRise" style={at(107, r.y - 14, { d })}>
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

const BEFORE: JourneyLayout = {
  headlineWidth: 900,
  principles: [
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
      dash: { x: 249, w: 228, color: "#3e3e3e" },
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
  stats: [92, 350, 608, 821, 1058],
  statRules: [298, 556, 769, 1006],
};

const AFTER: JourneyLayout = {
  headlineWidth: 1100,
  ruleY: 447,
  rows: [
    {
      y: 542,
      color: ROW_COLORS[0],
      dash: { x: 346, w: 132, color: "#ff5600" },
      line: 609,
      chips: [
        { x: 485, w: 212 },
        { x: 705, w: 233 },
        { x: 946, w: 221 },
        { x: 1177, w: 156 },
      ],
    },
    {
      y: 620,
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
      color: ROW_COLORS[2],
      dash: { x: 387, w: 91, color: "#353535" },
      line: 612,
      chips: [
        { x: 485, w: 180 },
        { x: 673, w: 149 },
      ],
    },
  ],
  rowRules: [580, 658, 741],
  statsLabelY: 791,
  statsY: 824,
  stats: [92, 310, 574, 816, 1038, 1264, 1490],
  statRules: [266, 530, 772, 994, 1220, 1446],
};

export function JourneyBefore({ active }: SlideProps) {
  return <Journey active={active} layout={BEFORE} text={useText().journey.before} />;
}

export function JourneyAfter({ active }: SlideProps) {
  return <Journey active={active} layout={AFTER} text={useText().journey.after} />;
}

/* ---- Processo: grid de números ---- */
export function Process({ active }: SlideProps) {
  const t = useText().process;
  const card = (i: number) => 250 + i * 100;
  const pos = (left: number, top: number, extra?: CSSProperties) => ({ left, top, ...extra });
  const col = (i: number) => t.column[i] ?? { value: "", text: "" };
  const plus = (color: string) => (
    <span className="dsPlus" style={{ fontSize: 87.45, color }}>
      +
    </span>
  );
  return (
    <div className="dsSlide">
      <SectionTitle>{t.title}</SectionTitle>
      <p className="dsIntro dk dkRise" style={at(98, 155, { w: 1371, d: 140 })}>
        {t.intro}
      </p>

      <div className="dsBox dk dkRise" style={at(99, 266, { w: 524, h: 342, d: card(0) })}>
        <span className="dsLabel" style={pos(44, 38, { fontSize: 20.7 })}>
          {t.insight.label}
        </span>
        <span className="dsAccent" style={pos(46, 73)} />
        <p className="dsQuote" style={pos(44, 113, { width: 439 })}>
          {t.insight.text}
        </p>
      </div>

      <div className="dsBox dk dkRise" style={at(652, 266, { w: 300, h: 342, d: card(1) })}>
        <span className="dsLabel" style={pos(30, 35, { fontSize: 17.15 })}>
          {t.data.label}
        </span>
        <span className="dsAccent" style={pos(33, 73)} />
        <span className="dsBig dsGradOrange" style={pos(26, 77, { fontSize: 137.7 })}>
          <CountUp value={t.data.value} active={active} delay={countDelay(card(1))} />
        </span>
        <p className="dsCaption" style={pos(30, 234, { width: 243 })}>
          {rich(t.data.text)}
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
        <p className="dsCaption" style={pos(21, 234, { width: 260, textAlign: "center" })}>
          {rich(t.gaps.text)}
        </p>
      </div>

      <div className="dsBox dk dkRise" style={at(1310, 266, { w: 300, h: 714, d: card(3) })}>
        <span className="dsBig dsGradGrey" style={pos(38, 14, { fontSize: 128.95 })}>
          <CountUp value={col(0).value} active={active} delay={countDelay(card(3))} />
          {col(0).plus && plus("#424242")}
        </span>
        <p className="dsCaption" style={pos(43, 155, { width: 221 })}>
          {rich(col(0).text)}
        </p>
        <span className="dsDivider" style={pos(28, 227, { width: 250 })} />
        <span className="dsBig dsGradOrange" style={pos(38, 255, { fontSize: 128.95 })}>
          <CountUp value={col(1).value} active={active} delay={countDelay(card(3) + 200)} />
          {col(1).plus && plus("#424242")}
        </span>
        <p className="dsCaption" style={pos(41, 396, { width: 200 })}>
          {rich(col(1).text)}
        </p>
        <span className="dsDivider" style={pos(28, 468, { width: 250 })} />
        <span className="dsBig dsGradGrey" style={pos(38, 496, { fontSize: 113.92 })}>
          <CountUp value={col(2).value} active={active} delay={countDelay(card(3) + 400)} />
          {col(2).plus && plus("#424242")}
        </span>
        <p className="dsCaption" style={pos(43, 622, { width: 235 })}>
          {rich(col(2).text)}
        </p>
      </div>

      <div className="dsBox dk dkRise" style={at(99, 637, { w: 853, h: 342, d: card(4) })}>
        <span className="dsBig dsGradSilver" style={pos(48, 62, { fontSize: 186 })}>
          <CountUp value={t.people.value} active={active} delay={countDelay(card(4))} duration={1800} />
          {plus("#505050")}
        </span>
        <p className="dsLead" style={pos(458, 111, { width: 333 })}>
          {rich(t.people.text)}
        </p>
        <span className="dsAccent" style={pos(458, 190, { width: 25, height: 3 })} />
        <span className="dsLabel" style={pos(458, 207, { fontSize: 22.55 })}>
          {t.people.label}
        </span>
      </div>

      <div className="dsBox dk dkRise" style={at(981, 637, { w: 300, h: 342, d: card(5) })}>
        <span className="dsBig dsGradGrey" style={pos(26, 31, { fontSize: 137.7 })}>
          <CountUp value={t.workshops.value} active={active} delay={countDelay(card(5))} />
        </span>
        <span className="dsFaces" style={pos(192, 4)}>
          :)
          <br />
          :(
        </span>
        <p className="dsCaption" style={pos(29, 215, { width: 243 })}>
          {rich(t.workshops.text)}
        </p>
        <span className="dsAccent" style={pos(29, 276)} />
        <span className="dsLabel" style={pos(29, 289, { fontSize: 17.15 })}>
          {t.workshops.label}
        </span>
      </div>
    </div>
  );
}
