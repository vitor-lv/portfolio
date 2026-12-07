import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { titleLines, type CaseItem } from "../data/casesStorage";
import { tr, type CaseLang } from "../data/caseLang";
import "./CaseGate.css";

/** Tela intermediária: o case é protegido, então a senha vem antes de tudo */
type Props = {
  project: CaseItem;
  enter?: boolean;
  /** O servidor não respondeu: sem formulário, só o aviso */
  failed?: boolean;
  password: string;
  onPassword: (value: string) => void;
  error: string;
  sending: boolean;
  onSubmit: (e: FormEvent) => void;
  lang?: CaseLang;
};

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function CaseGate({ project, enter, failed, password, onPassword, error, sending, onSubmit, lang = "en" }: Props) {
  const cover = project.heroImage ?? project.image;
  const t = (en: string, pt: string) => tr(lang, en, pt);

  return (
    <section className={`caseGate ${enter ? "caseGate--enter" : ""}`} aria-labelledby="caseGateTitle">
      {/* Mesma classe da capa do case: na troca de página ela viaja do card até aqui, e daqui até o topo do case */}
      <div className="caseHeroMedia caseGateMedia">
        {cover && <img src={cover} alt="" decoding="sync" />}
        <span className="caseGateLock">
          <LockIcon />
        </span>
      </div>

      <div className="caseGateText">
        <span className="caseGateBadge">{t("Protected case", "Case protegido")}</span>
        <h1 id="caseGateTitle" className="caseGateTitle">
          {titleLines(project).join(" ")}
        </h1>

        {failed ? (
          <p className="caseGateLead">{t("Something went wrong. Please try again later.", "Algo deu errado. Tente de novo mais tarde.")}</p>
        ) : (
          <>
            <p className="caseGateLead">{t("This case covers confidential work. Enter the password to continue.", "Este case mostra um trabalho confidencial. Digite a senha para continuar.")}</p>
            <form className="caseGateForm" onSubmit={onSubmit}>
              <input
                type="password"
                value={password}
                onChange={(e) => onPassword(e.target.value)}
                placeholder={t("Password", "Senha")}
                aria-label={t("Password", "Senha")}
                aria-invalid={!!error}
                autoFocus
                autoComplete="current-password"
                className="caseViewInput"
              />
              <button type="submit" disabled={sending || !password} className="primary caseViewBtn">
                {sending ? t("Checking…", "Verificando…") : t("View case", "Ver case")}
              </button>
              {error && (
                <p className="caseViewError" role="alert">
                  {error}
                </p>
              )}
            </form>
            <p className="caseGateHelp">
              {t("Don’t have the password?", "Não tem a senha?")}{" "}
              <Link to="/contact">{t("Get in touch", "Fale comigo")}</Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
