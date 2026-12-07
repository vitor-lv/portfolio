import { lazy, Suspense, useEffect, useRef } from "react";
import type { CaseSection } from "../data/caseContent";
import RollingNumber from "./RollingNumber";
import BeforeAfter from "./BeforeAfter";
import { tr, type CaseLang } from "../data/caseLang";
import "./CaseBody.css";

// Só baixa o protótipo quando o case usa
const CompareScreen = lazy(() => import("./demos/compare/CompareScreen"));
const SecurityKit = lazy(() => import("./demos/security/SecurityKit"));
const MissionDone = lazy(() => import("./demos/mission/MissionDone"));
const AccountOpening = lazy(() => import("./demos/opening/AccountOpening"));

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function CaseBody({ sections, lang = "en" }: { sections: CaseSection[]; lang?: CaseLang }) {
  const ref = useRef<HTMLDivElement>(null);

  // Cada seção surge ao entrar na tela, como numa landing page
  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...root.querySelectorAll<HTMLElement>(".caseSection")];
    els.forEach((el) => el.classList.add("caseSection--hidden"));
    const ob = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.remove("caseSection--hidden");
          ob.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -10% 0px" }
    );
    els.forEach((el) => ob.observe(el));
    return () => ob.disconnect();
    // Só pela quantidade: trocar de idioma mantém as seções e não repete a entrada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections.length]);

  return (
    <div className="caseBody" ref={ref}>
      {sections.map((s, i) => (
        <section key={i} className={`caseSection${s.quote && !s.title ? " caseSection--quote" : ""}`}>
          {(s.eyebrow || s.lead || s.title) && (
            <header className="caseSectionHead">
              {s.eyebrow && <span className="caseEyebrow">{s.eyebrow}</span>}
              {s.lead && <h2 className="caseLead">{s.lead}</h2>}
              {s.title && (
                <div>
                  <h2 className="caseSectionTitle">{s.title}</h2>
                </div>
              )}
            </header>
          )}
          <div className="caseSectionBody">
            {s.stats && (
              <div className="caseStats">
                {s.stats.map((n) => (
                  <div key={n.label}>
                    <p className="caseStatValue">
                      <RollingNumber value={n.value} unit={n.unit} />
                    </p>
                    <p className="caseStatLabel">{n.label}</p>
                  </div>
                ))}
              </div>
            )}
            {s.text?.map((t, j) => (
              <p key={j} className="caseText">
                {t}
              </p>
            ))}
            {s.facts && (
              <dl className="caseFacts">
                {s.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>
                      {/* Status no ar: bolinha verde que ecoa como radar */}
                      {/^(status)$/i.test(f.label) && /^(live|no ar)\b/i.test(f.value) && <span className="liveDot" aria-hidden />}
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {s.bullets && (
              <ul className="caseBullets">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {s.textAfter?.map((t, j) => (
              <p key={j} className="caseText">
                {t}
              </p>
            ))}
            {s.quote && (
              <figure className="caseQuote">
                <blockquote>“{s.quote.text}”</blockquote>
                {s.quote.source && <figcaption>{s.quote.source}</figcaption>}
              </figure>
            )}
            {s.compare && <BeforeAfter {...s.compare} labels={[tr(lang, "Before", "Antes"), tr(lang, "After", "Depois")]} />}
            {s.demo === "compare-funds" && (
              <Suspense fallback={<div className="caseDemoSlot" />}>
                <CompareScreen caption={tr(lang, "Select two funds to compare them.", "Selecione dois fundos para compará-los.")} />
              </Suspense>
            )}
            {s.demo === "security-kit" && (
              <Suspense fallback={<div className="caseDemoSlot" />}>
                <SecurityKit caption={tr(lang, "Tap the buttons to turn on each item.", "Toque nos botões para ativar cada item.")} />
              </Suspense>
            )}
            {s.demo === "mission-done" && (
              <Suspense fallback={<div className="caseDemoSlot" />}>
                <MissionDone caption={tr(lang, "Tap the coin or the check to celebrate again.", "Toque na moeda ou no check para comemorar de novo.")} />
              </Suspense>
            )}
            {s.demo === "account-opening" && (
              <Suspense fallback={<div className="caseDemoSlot" />}>
                <AccountOpening caption={tr(lang, "Tap the highlighted shortcut to open a business account.", "Toque no atalho em destaque para abrir a conta PJ.")} />
              </Suspense>
            )}
            {s.image && (
              <figure className="caseImage">
                <img src={s.image.src} alt={s.image.alt} loading="lazy" decoding="async" />
                {s.image.caption && <figcaption>{s.image.caption}</figcaption>}
              </figure>
            )}
            {s.items && (
              <div className={`caseItems caseItems--${s.layout ?? "cards"}`}>
                {s.items.map((it, j) => (
                  <article key={it.title}>
                    {s.layout === "numbered" || s.layout === "rows" ? (
                      <span className="caseItemNumber">{pad(j)}</span>
                    ) : (
                      it.tag && <span className="tag">{it.tag}</span>
                    )}
                    <div>
                      <h3>{it.title}</h3>
                      {it.text && <p>{it.text}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
            {s.chips && (
              <ul className="caseChips">
                {s.chips.map((c) => (
                  <li key={c} className="tag">
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
