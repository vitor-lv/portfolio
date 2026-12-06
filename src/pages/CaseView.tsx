import { useState, useEffect, useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";
import { arrived, closeCase, isEntering } from "../data/caseTransition";
import "../components/CaseTransition.css";
import CaseBody from "../components/CaseBody";
import CaseHero from "../components/CaseHero";
import CaseGate from "../components/CaseGate";
import type { CaseSection } from "../data/caseContent";
import { loadCases } from "../data/casesStorage";
import "./CaseView.css";

type Status = "loading" | "locked" | "open" | "error";

/** Só uma dica para não piscar o formulário; quem decide o acesso é o servidor */
const HINT_KEY = "lv:cases_open";

function readHint() {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function writeHint(open: boolean) {
  try {
    if (open) localStorage.setItem(HINT_KEY, "1");
    else localStorage.removeItem(HINT_KEY);
  } catch {
    // sem armazenamento: o formulário aparece até o servidor responder
  }
}

export default function CaseView() {
  const { slug } = useParams<{ slug: string }>();
  const [status, setStatus] = useState<Status>(() => (readHint() ? "loading" : "locked"));
  const [content, setContent] = useState<CaseSection[]>([]);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [cases] = useState(loadCases);

  const project = slug ? cases.find((c) => c.slug === slug) : null;
  const navigate = useNavigate();
  const [enter] = useState(isEntering);
  /** Liberado pela tela de senha: a transição já anima a capa, sem repetir a entrada */
  const [viaGate, setViaGate] = useState(false);
  const endpoint = `/api/case?slug=${encodeURIComponent(slug ?? "")}`;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    arrived();
  }, [slug]);

  // Se a senha já foi digitada em outro case, o cookie libera este direto
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(endpoint, { signal: ctrl.signal })
      .then(async (res) => {
        if (res.status === 401) {
          writeHint(false);
          return setStatus("locked");
        }
        if (!res.ok) throw new Error();
        setContent((await res.json()).content);
        writeHint(true);
        setStatus("open");
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setStatus("error");
      });
    return () => ctrl.abort();
  }, [endpoint]);

  /** Da tela de senha para o case: a capa cresce até virar o topo da página */
  const reveal = (show: () => void) => {
    const root = document.documentElement;
    const animate =
      !!document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate) {
      show();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    root.classList.add("caseNav");
    const t = document.startViewTransition(() => {
      flushSync(show);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    t.finished.finally(() => root.classList.remove("caseNav"));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.status === 401) {
        setError("Wrong password.");
      } else if (!res.ok) {
        throw new Error();
      } else {
        const sections = (await res.json()).content as CaseSection[];
        writeHint(true);
        reveal(() => {
          setContent(sections);
          setPassword("");
          setViaGate(true);
          setStatus("open");
        });
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (!slug || !project) {
    return (
      <div className="caseViewGate">
        <div className="caseViewGateInner">
          <h1>Project not found</h1>
          <Link to="/#work" className="primary caseViewBtn">
            Back to work
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="caseView">
      <div className="caseViewHeader">
        <Link to="/#work" className="caseViewBackLink" onClick={(e) => closeCase(e, slug, navigate)}>
          ← Selected Work
        </Link>
      </div>
      {status === "locked" || status === "error" ? (
        <CaseGate
          project={project}
          enter={enter}
          failed={status === "error"}
          password={password}
          onPassword={setPassword}
          error={error}
          sending={sending}
          onSubmit={handleLogin}
        />
      ) : (
        <article className={`caseViewArticle ${enter && !viaGate ? "caseViewArticle--enter" : ""}`}>
          <CaseHero project={project} enter={enter && !viaGate} />
          {status === "open" && <CaseBody sections={content} />}
        </article>
      )}
    </div>
  );
}
