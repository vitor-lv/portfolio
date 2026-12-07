import { Link } from "react-router-dom";
import type { CaseItem } from "../data/casesStorage";
import { localizeCase, tr, type CaseLang } from "../data/caseLang";
import "./CaseMore.css";

/** Fim da página: os outros cases, para seguir lendo sem voltar para a home */
export default function CaseMore({ cases, current, lang }: { cases: CaseItem[]; current: string; lang: CaseLang }) {
  const others = cases.filter((c) => c.slug && c.slug !== current && !c.hidden).map((c) => localizeCase(c, lang));
  if (!others.length) return null;

  return (
    <nav className="caseMore" aria-labelledby="caseMoreTitle">
      <h2 id="caseMoreTitle" className="caseMoreTitle">
        {tr(lang, "More cases", "Mais cases")}
      </h2>
      <ul className="caseMoreList">
        {others.map((c) => (
          <li key={c.slug}>
            <Link to={`/case/${c.slug}`} className="caseMoreCard">
              {(c.image || c.heroImage) && (
                <span className="caseMoreImage">
                  <img src={c.image || c.heroImage} alt="" decoding="async" />
                </span>
              )}
              <span className="caseMoreText">
                <span className="caseMoreYear">{c.year}</span>
                <span className="caseMoreName">{c.title}</span>
                <span className="caseMoreDescription">{c.description}</span>
                <span className="caseMoreLink">
                  {tr(lang, "View case", "Ver case")} <span aria-hidden>→</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
