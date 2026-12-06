import { useState, useEffect, useLayoutEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { arrived, closeCase, isEntering } from "../data/caseTransition";
import "../components/CaseTransition.css";
import CaseBody from "../components/CaseBody";
import CaseHero from "../components/CaseHero";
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
        setContent((await res.json()).content);
        setPassword("");
        writeHint(true);
        setStatus("open");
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
      <article className={`caseViewArticle ${enter ? "caseViewArticle--enter" : ""}`}>
        <CaseHero project={project} enter={enter} locked={status === "locked" || status === "error"}>
          {status === "locked" && (
            <form className="caseUnlock" onSubmit={handleLogin}>
              <p>This project is protected. Enter the password to view.</p>
              <div className="caseUnlockRow">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="caseViewInput"
                />
                <button type="submit" disabled={sending} className="primary caseViewBtn">
                  View project
                </button>
              </div>
              {error && (
                <p className="caseViewError" role="alert">
                  {error}
                </p>
              )}
            </form>
          )}
          {status === "error" && <p className="caseUnlock">Something went wrong. Please try again later.</p>}
        </CaseHero>
        {status === "open" && <CaseBody sections={content} />}
      </article>
    </div>
  );
}
