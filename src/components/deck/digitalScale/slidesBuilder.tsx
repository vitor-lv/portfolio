import { at, delay, rich, SectionTitle, useText } from "./shared";

/* ---- Builder (gerente) e Builder Digital ---- */
function Builder({ digital }: { digital?: boolean }) {
  const b = useText().builder;
  const t = digital ? b.digital : b.human;
  const top = 512;
  const cardTop = digital ? 370 : 399;
  const cardHeight = digital ? 640 : 553;
  return (
    <div className={`dsSlide dsBuilder ${digital ? "isDigital" : "isHuman"}`}>
      <SectionTitle small>{t.title}</SectionTitle>
      <p className="dsProblem dk dkRise" style={at(98, 155, { w: digital ? 1556 : 1371, d: 140 })}>
        {rich(t.lead)}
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
        {t.roadmap ? (
          <>
            <h3>🗓️ {b.roadmap}</h3>
            <dl className="dsRoadmap">
              {t.roadmap.map((r, i) => (
                <div key={r.label} className="dk dkRise" style={delay(1150 + i * 150)}>
                  <dt>{r.label}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <>
            <h3>📊 {b.okrs}</h3>
            <ol className="dsOkrs">
              {t.okrs?.map((o, i) => (
                <li key={o} className="dk dkRise" style={delay(1150 + i * 100)}>
                  <span>{i + 1}.</span>
                  {o}
                </li>
              ))}
            </ol>
            <h3 className="dsTiersTitle">▵ {b.tiers}</h3>
            <ul className="dsTiers">
              {t.tiers?.map((tier) => (
                <li key={tier}>{tier}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export const BuilderHuman = () => <Builder />;
export const BuilderDigital = () => <Builder digital />;
