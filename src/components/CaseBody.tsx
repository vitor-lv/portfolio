import { useState } from "react";
import type { CaseSection } from "../data/caseContent";
import RollingNumber from "./RollingNumber";
import WelcomeDemo from "./demos/WelcomeDemo";
import "./CaseBody.css";

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
      <line x1="3" y1="3" x2="21" y2="21" />
    </svg>
  );
}

export default function CaseBody({ sections }: { sections: CaseSection[] }) {
  // Como nos apps de banco: um olho esconde todos os valores de uma vez
  const [hidden, setHidden] = useState(false);

  return (
    <div className="caseBody">
      {sections.map((s, i) => (
        <section key={i} className={`caseSection ${s.title ? "" : "caseSection--full"}`}>
          {s.lead && <h2 className="caseLead">{s.lead}</h2>}
          {s.title && (
            <div>
              <h2 className="caseSectionTitle">{s.title}</h2>
              {s.stats && (
                <button
                  type="button"
                  className="valueToggle"
                  onClick={() => setHidden((h) => !h)}
                  aria-pressed={hidden}
                  aria-label="Hide values"
                  title={hidden ? "Show values" : "Hide values"}
                >
                  <EyeIcon />
                </button>
              )}
            </div>
          )}
          <div className="caseSectionBody">
            {s.stats && (
              <div className="caseStats">
                {s.stats.map((n) => (
                  <div key={n.label}>
                    <p className="caseStatValue">
                      <RollingNumber value={n.value} unit={n.unit} hidden={hidden} />
                    </p>
                    <p className="caseStatLabel">{n.label}</p>
                  </div>
                ))}
              </div>
            )}
            {s.demo === "welcome" && <WelcomeDemo />}
            {s.text?.map((t, j) => (
              <p key={j} className="caseText">
                {t}
              </p>
            ))}
            {s.items && (
              <div className="caseItems">
                {s.items.map((it) => (
                  <article key={it.title}>
                    {it.tag && <span className="tag">{it.tag}</span>}
                    <h3>{it.title}</h3>
                    <p>{it.text}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
