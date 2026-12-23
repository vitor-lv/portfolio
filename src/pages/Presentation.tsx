import { lazy, Suspense, useEffect, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { closeCase, PRESENTATIONS } from "../data/caseTransition";
import { loadCaseLang, tr } from "../data/caseLang";
import CustomCursor from "../components/CustomCursor";
import { isBeyondText } from "../components/deck/beyondBanking/content";
import { isDeckText } from "../components/deck/digitalScale/content";
import "./Presentation.css";

// Só carrega a apresentação quando alguém abre: não pesa na home
const DigitalScaleDeck = lazy(() => import("../components/deck/digitalScale/DigitalScaleDeck"));

const BeyondBankingDeck = lazy(() => import("../components/deck/beyondBanking/BeyondBankingDeck"));

type DeckConfig = {
  title: string;
  /** Cor de destaque dos controles e da tela de senha (sem ela, o laranja), e a do texto em cima dela */
  accent?: string;
  accentInk?: string;
  /** Monta os slides; null se o texto veio incompleto */
  render: (content: unknown, corner: ReactNode) => ReactNode;
};

const DECKS: Record<string, DeckConfig> = {
  "digital-scale": {
    title: "Digital Scale",
    render: (content, corner) => (isDeckText(content) ? <DigitalScaleDeck text={content} corner={corner} /> : null),
  },
  "beyond-banking": {
    title: "Beyond Banking",
    accent: "#c9a15c",
    accentInk: "#121214",
    render: (content, corner) => (isBeyondText(content) ? <BeyondBankingDeck text={content} corner={corner} /> : null),
  },
};

/** Como a dica do CaseView, mas própria (a senha é outra): só evita piscar o formulário; quem decide o acesso é o servidor */
const HINT_KEY = "lv:deck_open";
const readHint = () => {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
};
const writeHint = (open: boolean) => {
  try {
    if (open) localStorage.setItem(HINT_KEY, "1");
    else localStorage.removeItem(HINT_KEY);
  } catch {
    // sem armazenamento: o formulário aparece até o servidor responder
  }
};

const exitFullscreen = () => {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
};

type Status = "loading" | "locked" | "open" | "error";

/** Case em formato de apresentação: ocupa a tela toda; o logo no canto volta para o site.
 *  O texto dos slides só chega depois da senha (a senha das apresentações; a dos outros cases não abre). */
export default function Presentation({ slug }: { slug: string }) {
  const deck = DECKS[slug];
  const endpoint = `/api/case?slug=${slug}`;
  const navigate = useNavigate();
  const [lang] = useState(loadCaseLang);
  const t = (en: string, pt: string) => tr(lang, en, pt);
  const [status, setStatus] = useState<Status>(() => (readHint() ? "loading" : "locked"));
  const [text, setText] = useState<unknown>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("presenting");
    return () => {
      document.documentElement.classList.remove("presenting");
      // De uma apresentação para a outra, a tela cheia continua
      if (!PRESENTATIONS.some((s) => window.location.pathname === `/case/${s}`)) exitFullscreen();
    };
  }, []);

  const open = (content: unknown) => {
    if (!deck.render(content, null)) return setStatus("error");
    writeHint(true);
    setText(content);
    setStatus("open");
  };

  // Se a senha já foi digitada na outra apresentação, o cookie libera direto
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(endpoint, { signal: ctrl.signal })
      .then(async (res) => {
        if (res.status === 401) {
          writeHint(false);
          return setStatus("locked");
        }
        if (!res.ok) throw new Error();
        open((await res.json()).content);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setStatus("error");
      });
    return () => ctrl.abort();
  }, [endpoint]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.status === 401) return setError(t("Wrong password.", "Senha incorreta."));
      if (!res.ok) throw new Error();
      setPassword("");
      open((await res.json()).content);
    } catch {
      setError(t("Something went wrong. Please try again.", "Algo deu errado. Tente de novo."));
    } finally {
      setSending(false);
    }
  };

  const back = (e: MouseEvent<HTMLAnchorElement>) => {
    exitFullscreen();
    closeCase(e, slug, navigate);
  };

  const corner = (
    <Link to="/#work" className="presentationBack" aria-label={t("Back to site", "Voltar ao site")} onClick={back}>
      <img src="/logo-header.png" alt="" />
      <svg viewBox="0 0 16 16" aria-hidden>
        <path d="M10 3 5 8l5 5" />
      </svg>
    </Link>
  );

  return (
    <main className="presentation" style={{ "--deck-accent": deck.accent, "--deck-accent-ink": deck.accentInk } as CSSProperties}>
      {/* A apresentação fica fora do Layout, então traz a própria bolinha */}
      <CustomCursor />
      {status === "open" ? (
        <Suspense fallback={null}>{deck.render(text, corner)}</Suspense>
      ) : (
        <>
          <div className="presentationCorner">{corner}</div>
          {(status === "locked" || status === "error") && (
            <section className="presentationGate" aria-labelledby="presentationGateTitle">
              <svg className="presentationGateFrame" viewBox="0 0 729 740" aria-hidden>
                <path
                  pathLength={1}
                  d="M728.5 328L727.4 290.7C726 244.8 713.8 109.6 696 71.4 684.4 46.5 663.8 32.7 637.8 26.2 591.1 14.4 540.2 7.9 492.1 4.3 462.2 2 432.9 0 402.9 0L327.6 0C297.2 0 267.4 1.9 237.1 4.3 191.4 7.8 127.1 15.5 83.6 28.5 55.6 36.9 35.8 57.3 28 85.9 17.8 123 10.5 179.8 6.9 218.9-1 304.1-2 389.7 3.3 475.2 6.8 531.3 13.9 595.6 26.9 649.9 32.9 675 48.1 695.4 71.4 706.1 112.6 725.2 236.8 736.6 285 738L329.5 739.4C404.4 741.7 503.5 736.9 578.2 725.3 597.1 722.3 614.7 718.8 632.9 714.5 642.8 712.1 652 709.3 661.1 704.6 677.6 696 690.2 682.1 697.4 664.8 700.7 657 702.6 649.5 704.4 641.2 718.7 577 728.7 473.3 728.8 407.8L729 338.9Z"
                />
              </svg>
              <span className="presentationGateLock" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              <h1 id="presentationGateTitle">{deck.title}</h1>
              {status === "error" ? (
                <p className="presentationGateLead">{t("Something went wrong. Please try again later.", "Algo deu errado. Tente de novo mais tarde.")}</p>
              ) : (
                <>
                  <p className="presentationGateLead">
                    {t("This presentation covers confidential work. Enter the password to continue.", "Esta apresentação mostra um trabalho confidencial. Digite a senha para continuar.")}
                  </p>
                  <form className="presentationGateForm" onSubmit={submit}>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t("Password", "Senha")}
                      aria-label={t("Password", "Senha")}
                      aria-invalid={!!error}
                      autoFocus
                      autoComplete="current-password"
                    />
                    <button type="submit" disabled={sending || !password}>
                      {sending ? t("Checking…", "Verificando…") : t("Start", "Começar")}
                    </button>
                  </form>
                  <p className="presentationGateError" role="alert">
                    {error}
                  </p>
                  <p className="presentationGateHelp">
                    {t("Don’t have the password?", "Não tem a senha?")} <Link to="/contact">{t("Get in touch", "Fale comigo")}</Link>
                  </p>
                </>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
