import { useEffect, useRef, useState } from "react";
import itoken from "./assets/ap-itoken.svg";
import help from "./assets/ap-help.svg";
import add from "./assets/ap-add.svg?raw";
import home from "./assets/ap-home.svg";
import bg from "./assets/bg.jpg";
import startArt from "./assets/st-ilustra.svg?raw";
import startLock from "./assets/st-lock.svg";
import startMobile from "./assets/st-mobile.svg";
import pwSpot from "./assets/pw-spot.svg?raw";
import { Glyph, Keypad, Primary, StatusBar, TapButton } from "./ui";
import { useLater, type Nav } from "./nav";

/** 1 · Boas-vindas, 2 · CPF, 3 · Senha e o Bem-vindo que vem depois (Figma: APL 2.0, Pré-login, _ e boas vindas) */

const TOKEN_MS = 30000;
const newToken = () => String(Math.floor(100000 + Math.random() * 900000)).replace(/(\d{3})/, "$1 ");

export function Welcome({ nav, onNotClient }: { nav: Nav; onNotClient?: () => void }) {
  const [token, setToken] = useState("");

  // O código do iToken vale 30 segundos e troca sozinho
  useEffect(() => {
    if (!token) return;
    const t = window.setTimeout(() => setToken(newToken()), TOKEN_MS);
    return () => clearTimeout(t);
  }, [token]);

  return (
    <div className="jyWelcome">
      <div className="jyWelcomeArt">
        <img className="jyWelcomeBg" src={bg} alt="" />
        <span className="jyWelcomeShade" />
        <TapButton className="jyToken" aria-pressed={!!token} onClick={() => setToken(token ? "" : newToken())}>
          <img src={itoken} alt="" />
          iToken
          {token && (
            <span className="jyTokenCode" key={token}>
              {token}
              <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden>
                <circle cx="7" cy="7" r="3.5" pathLength={1} />
              </svg>
            </span>
          )}
        </TapButton>
        <img className="jyWelcomeHelp" src={help} alt="" />
        <h3 className="jyWelcomeTitle">
          <span>Boas-vindas ao</span>
          <span>Itaú Empresas</span>
        </h3>
        <TapButton className="jyNotClient" onClick={onNotClient}>
          <span className="jyAdd" dangerouslySetInnerHTML={{ __html: add }} />
          Não sou cliente
        </TapButton>
      </div>
      <TapButton className="jyAccess" onClick={() => nav.go("cpf", { kind: "sheet" })}>
        <img src={home} alt="" />
        <span>Acessar</span>
        <Glyph name="next" />
      </TapButton>
      <StatusBar tone="light" />
    </div>
  );
}

const SAVED_CPF = "41368375899"; // o CPF que está no Figma

function mask(mode: "cpf" | "conta", d: string) {
  if (mode === "cpf")
    return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3}\.\d{3})(\d)/, "$1.$2").replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, "$1-$2");
  return d.replace(/^(\d{4})(\d)/, "$1 / $2").replace(/^(\d{4} \/ \d{5})(\d)/, "$1-$2");
}

export function Login({ nav, active }: { nav: Nav; active: boolean }) {
  const [mode, setMode] = useState<"cpf" | "conta">("cpf");
  const [digits, setDigits] = useState("");
  const [touched, setTouched] = useState(false);
  const [save, setSave] = useState(true);
  const size = mode === "cpf" ? 11 : 10;
  const ready = digits.length === size;
  const auto = active && !touched && mode === "cpf" && digits.length < SAVED_CPF.length;

  // O app preenche o CPF tecla a tecla; qualquer toque no teclado assume o controle
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => setDigits(SAVED_CPF.slice(0, digits.length + 1)), digits.length ? 85 : 350);
    return () => clearTimeout(t);
  }, [auto, digits]);

  const submit = () => ready && nav.go("password", { kind: "slide" });

  const onKey = (k: string) => {
    setTouched(true);
    if (k === "ok") submit();
    else if (k === "del") setDigits((d) => d.slice(0, -1));
    else setDigits((d) => (d + k).slice(0, size));
  };

  const pick = (m: "cpf" | "conta") => {
    if (m === mode) return;
    setMode(m);
    setDigits("");
    setTouched(true);
  };

  return (
    <div className="jyLogin">
      <StatusBar />
      <button type="button" className="jyBack" aria-label="Voltar" onClick={nav.back}>
        <Glyph name="back" />
      </button>
      <h3 className="jyLoginTitle">Acesse com seus dados</h3>

      <div className="jyTabs" data-mode={mode}>
        <i aria-hidden />
        <button type="button" aria-pressed={mode === "cpf"} onClick={() => pick("cpf")}>
          CPF
        </button>
        <button type="button" aria-pressed={mode === "conta"} onClick={() => pick("conta")}>
          Ag e Conta
        </button>
      </div>

      <div className={`jyField${ready ? " isReady" : ""}`}>
        {digits ? <span aria-live="off">{mask(mode, digits)}</span> : <span className="jyFieldHint">{mode === "cpf" ? "Digite seu CPF" : "Agência e conta com dígito"}</span>}
        {!ready && <i className="jyCaret" aria-hidden />}
      </div>

      <TapButton className="jySave" role="switch" aria-checked={save} onClick={() => setSave(!save)}>
        <span>
          <strong>Facilite os próximos acessos</strong>
          Aproveite e salve seus dados no app
        </span>
        <span className={`jySwitch${save ? " isOn" : ""}`} aria-hidden />
      </TapButton>

      <div className="jyAboveKeys">
        <Primary label="Continuar" disabled={!ready} onClick={submit} />
      </div>
      <Keypad onKey={onKey} hit={!touched && digits ? digits[digits.length - 1] : undefined} />
    </div>
  );
}

const DEMO_PASSWORD = "482915"; // qualquer senha serve

export function Password({ nav, active }: { nav: Nav; active: boolean }) {
  const [pw, setPw] = useState("");
  const [touched, setTouched] = useState(false);
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "ok">("idle");
  const later = useLater();

  const onKey = (k: string) => {
    if (pw.length === 6) return;
    setTouched(true);
    if (k === "del") setPw((p) => p.slice(0, -1));
    else if (k !== "ok") setPw((p) => (p + k).slice(0, 6));
  };

  // Entra sozinha, como o CPF; qualquer toque no teclado assume o controle
  const auto = active && !touched && pw.length < 6;
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => setPw(DEMO_PASSWORD.slice(0, pw.length + 1)), pw.length ? 120 : 300);
    return () => clearTimeout(t);
  }, [auto, pw]);

  // Sexto número: segue sozinha (0,8 s no Figma)
  const sent = useRef(false);
  useEffect(() => {
    if (pw.length < 6 || sent.current) return;
    sent.current = true;
    later(() => {
      setShow(false);
      setState("loading");
    }, 220);
    later(() => setState("ok"), 1000);
    later(() => nav.go("start", { kind: "slide", clear: true }), 1500);
  }, [pw, later, nav]);

  return (
    <div className="jyLogin jyLogin--pw">
      <StatusBar />
      <button type="button" className="jyBack" aria-label="Voltar" onClick={nav.back}>
        <Glyph name="back" />
      </button>
      <span className={`jyPwSpot${state === "ok" ? " isOk" : ""}`} data-n={pw.length} dangerouslySetInnerHTML={{ __html: pwSpot }} />
      <h3 className="jyPwTitle">Digite a senha de acesso</h3>

      <div className="jyPwRow">
        <span className="jyDots" role="status" aria-label={`${pw.length} de 6 números digitados`}>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={`jyDot${i < pw.length ? " isOn" : ""}${show ? " isShown" : ""}`}>
              {show && pw[i]}
            </span>
          ))}
        </span>
        <button type="button" className={`jyEye${show ? " isOpen" : ""}`} aria-label={show ? "Esconder senha" : "Mostrar senha"} aria-pressed={show} onClick={() => setShow(!show)}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
            <circle cx="12" cy="12" r="3" />
            <path className="jyEyeSlash" d="M4 20 20 4" pathLength={1} />
          </svg>
        </button>
      </div>

      <button type="button" className="jyForgot">
        Esqueci minha senha
        <Glyph name="next" size={14} />
      </button>
      <div className="jyAboveKeys">
        <Primary label="Entrar" disabled={pw.length < 6} state={state} />
      </div>
      <Keypad onKey={onKey} hit={!touched && pw ? pw[pw.length - 1] : undefined} />
    </div>
  );
}

export function Start({ nav }: { nav: Nav }) {
  const [pop, setPop] = useState(0);
  return (
    <div className="jyStart">
      <h3>
        Bem-vindo, agora vamos
        <br />
        terminar de configurar o app
      </h3>
      <button type="button" className="stArt" tabIndex={-1} aria-hidden onClick={() => setPop((n) => n + 1)}>
        <span key={pop} className={pop ? "isPop" : ""} dangerouslySetInnerHTML={{ __html: startArt }} />
      </button>
      <div className="stCard">
        <p>O que você vai fazer:</p>
        <ol>
          <li>
            <span className="stIcon">
              <img src={startLock} alt="" />
            </span>
            <strong>Ativar os itens de proteção Itaú</strong>
            <span>
              Face ID, geolocalização e<br />
              notificações importantes
            </span>
          </li>
          <li>
            <span className="stIcon">
              <img src={startMobile} alt="" />
            </span>
            <strong>
              Preparar a conta pro seu
              <br />
              dia a dia
            </strong>
            <span>Selecione e ative serviços</span>
          </li>
        </ol>
      </div>
      <div className="stFooter">
        <Primary label="Continuar" onClick={() => nav.go("security", { kind: "slide", clear: true })} />
      </div>
      <StatusBar />
    </div>
  );
}
