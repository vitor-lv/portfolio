import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import CaseHero from "../components/CaseHero";
import { loadCases } from "../data/casesStorage";
import "./CaseView.css";

type Status = "loading" | "locked" | "open" | "error";

export default function CaseView() {
  const { slug } = useParams<{ slug: string }>();
  const [status, setStatus] = useState<Status>("loading");
  const [content, setContent] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [cases] = useState(loadCases);

  const project = slug ? cases.find((c) => c.slug === slug) : null;
  const endpoint = `/api/case?slug=${encodeURIComponent(slug ?? "")}`;

  // Se a senha já foi digitada em outro case, o cookie libera este direto
  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    fetch(endpoint, { signal: ctrl.signal })
      .then(async (res) => {
        if (res.status === 401) return setStatus("locked");
        if (!res.ok) throw new Error();
        setContent((await res.json()).content);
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

  if (status === "loading") return <div className="caseViewGate" aria-busy="true" />;

  if (status === "error") {
    return (
      <div className="caseViewGate">
        <div className="caseViewGateInner">
          <h1>{project.title}</h1>
          <p>Something went wrong. Please try again later.</p>
          <Link to="/#work" className="caseViewBack">
            ← Back to work
          </Link>
        </div>
      </div>
    );
  }

  if (status === "locked") {
    return (
      <div className="caseViewGate">
        <div className="caseViewGateInner">
          <h1>{project.title}</h1>
          <p>This project is protected. Enter the password to view.</p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoFocus
              className="caseViewInput"
            />
            {error && <p className="caseViewError">{error}</p>}
            <button type="submit" disabled={sending} className="primary caseViewBtn">
              View project
            </button>
          </form>
          <Link to="/#work" className="caseViewBack">
            ← Back to work
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="caseView">
      <div className="caseViewHeader">
        <Link to="/#work" className="caseViewBackLink">
          ← Selected Work
        </Link>
      </div>
      <article className="caseViewArticle">
        <CaseHero project={project} />
        <div className="caseViewContent">
          {content.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
