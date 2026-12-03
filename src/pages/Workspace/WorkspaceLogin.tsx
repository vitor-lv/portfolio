import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../data/login";
import { isWsAuthenticated, setWsAuthenticated } from "./WorkspaceGuard";
import "./WorkspaceLogin.css";

export default function WorkspaceLogin() {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (isWsAuthenticated()) {
    navigate("/workspace/home", { replace: true });
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (await login("workspace", pw)) {
        setWsAuthenticated();
        navigate("/workspace/home", { replace: true });
        return;
      }
      setError("Senha incorreta");
    } catch {
      setError("Não foi possível entrar. Tente de novo.");
    }
    setPw("");
  }

  return (
    <div className="wsLogin">
      <form className="wsLoginCard" onSubmit={handleSubmit}>
        <h1 className="wsLoginTitle">Workspace</h1>
        <div className="wsLoginField">
          <label className="wsLoginLabel" htmlFor="ws-pw">Senha</label>
          <input
            id="ws-pw"
            type="password"
            className={`wsLoginInput${error ? " wsLoginInput--error" : ""}`}
            value={pw}
            onChange={e => { setPw(e.target.value); setError(""); }}
            placeholder="••••••••"
            autoFocus
            autoComplete="current-password"
          />
          {error && <p className="wsLoginError">{error}</p>}
        </div>
        <button type="submit" className="wsLoginBtn">Entrar →</button>
      </form>
    </div>
  );
}

