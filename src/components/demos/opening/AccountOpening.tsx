import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { usePhoneScale } from "../usePhoneScale";
import home from "./assets/home.jpg";
import spotlight from "./assets/spotlight.svg";
import store from "./assets/store.jpg";
import storeTime from "./assets/store-time.svg";
import storeWifi from "./assets/store-wifi.svg";
import storeCell from "./assets/store-cell.svg";
import storeBattery from "./assets/store-battery.svg";
import wifiWhite from "./assets/wifi-white.svg";
import batteryWhite from "./assets/battery-white.svg";
import wifiDark from "./assets/wifi-dark.svg";
import batteryDark from "./assets/battery-dark.svg";
import play from "./assets/play.svg";
import machine from "./assets/machine.png";
import arrowCurve from "./assets/arrow-curve.svg";
import credit from "./assets/credit.svg";
import earth from "./assets/earth.svg";
import dividerLine from "./assets/divider-line.svg";
import divider2 from "./assets/divider-2.svg";
import company from "./assets/company.svg";
import ia from "./assets/ia.svg";
import chevron from "./assets/chevron.svg";
import checkbox from "./assets/checkbox.svg";
import arrowButton from "./assets/arrow-button.svg";
import close from "./assets/close.svg";
import key from "./assets/key.svg";
import password from "./assets/password.svg";
import radioOn from "./assets/radio-on.svg";
import radioOff from "./assets/radio-off.svg";
import pedra from "./assets/pedra.svg";
import spot from "./assets/spot.svg";
import checkCircle from "./assets/check-circle.svg";
import checkCircle2 from "./assets/check-circle-2.svg";
import checkCircle3 from "./assets/check-circle-3.svg";
import copy from "./assets/copy.svg";
import circle from "./assets/circle.svg";
import smile from "./assets/smile.svg";
import arrowSmall from "./assets/arrow-small.svg";
import dividerTop from "./assets/divider-top.svg";
import external from "./assets/external.svg";
import "./AccountOpening.css";

/**
 * Abertura de conta PJ (Figma: Portfolio WEB › nova jornada).
 * Home do app PF com o atalho em destaque → página da conta PJ com o vídeo do Ronaldo →
 * escolha da senha no bottom sheet → conta aberta na hora → App Store do Itaú Empresas.
 */

const PHONE_HEIGHT = 708;
const VIDEO = "/cases/demos/ronaldo.mp4";
const POSTER = "/cases/demos/ronaldo-poster.jpg";

type Screen = "home" | "landing" | "done" | "store";
const ORDER: Screen[] = ["home", "landing", "done", "store"];

function StatusBar({ tone }: { tone: "light" | "dark" }) {
  return (
    <div className={`aoStatus aoStatus--${tone}`} aria-hidden>
      <span className="aoStatusTime">14:36</span>
      <span className="aoStatusBars">
        <i />
        <i />
        <i />
        <i />
      </span>
      <img className="aoStatusWifi" src={tone === "light" ? wifiWhite : wifiDark} alt="" />
      <img className="aoStatusBattery" src={tone === "light" ? batteryWhite : batteryDark} alt="" />
    </div>
  );
}

/** Botão com afundada no toque e onda saindo do ponto tocado */
function TapButton({
  className,
  onClick,
  children,
  disabled,
  label,
}: {
  className: string;
  onClick: () => void;
  children?: ReactNode;
  disabled?: boolean;
  label?: string;
}) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const add = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = r.width / e.currentTarget.offsetWidth || 1; // o celular tem zoom
    const ripple = { id: e.timeStamp, x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    setRipples((list) => [...list, ripple]);
    setTimeout(() => setRipples((list) => list.filter((x) => x.id !== ripple.id)), 700);
  };
  return (
    <button type="button" className={className} onPointerDown={disabled ? undefined : add} onClick={onClick} disabled={disabled} aria-label={label}>
      {ripples.map((r) => (
        <span key={r.id} className="aoRipple" style={{ left: r.x, top: r.y }} aria-hidden />
      ))}
      {children}
    </button>
  );
}

function PrimaryButton({ label, icon, onClick, busy, disabled }: { label: string; icon: string; onClick: () => void; busy?: boolean; disabled?: boolean }) {
  return (
    <TapButton className={`aoPrimary${busy ? " isBusy" : ""}`} onClick={onClick} disabled={disabled}>
      <span className="aoPrimaryLabel">{label}</span>
      <span className="aoPrimaryIcon">{busy ? <i className="aoSpinner" aria-hidden /> : <img src={icon} alt="" />}</span>
    </TapButton>
  );
}

export default function AccountOpening({ caption = "Tap through the journey" }: { caption?: string }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [sheet, setSheet] = useState<"closed" | "open" | "closing">("closed");
  const [usePersonal, setUsePersonal] = useState(true);
  const [agree, setAgree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fading, setFading] = useState(false);
  const [run, setRun] = useState(0); // recomeça as animações de entrada
  const [seen, setSeen] = useState(false);
  const timers = useRef<number[]>([]);
  const phone = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const scale = usePhoneScale(PHONE_HEIGHT);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // A home só acende o destaque quando o celular aparece no scroll
  useEffect(() => {
    const el = phone.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        ob.disconnect();
        setSeen(true);
      },
      { threshold: 0.55 }
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  // O vídeo só roda com a página da conta PJ na tela
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (screen === "landing") {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else {
      later(() => v.pause(), 500);
    }
  }, [screen]);

  const at = ORDER.indexOf(screen);
  const place = (s: Screen) => {
    const i = ORDER.indexOf(s);
    return i === at ? "isActive" : i < at ? "isBefore" : "isAfter";
  };

  // Telas fora da vez ficam inertes: sem foco nem toque escondido
  const off = (s: Screen) => (s === screen ? {} : { inert: "" as unknown as boolean, "aria-hidden": true });

  const openLanding = () => {
    if (screen !== "home") return;
    later(() => setScreen("landing"), 180);
  };

  // "Abrir conta": desce até o fim da página (onde fica o aceite) e abre o bottom sheet
  const openSheet = () => {
    const el = scroller.current;
    if (!el || sheet !== "closed") return;
    const bottom = el.scrollHeight - el.clientHeight;
    const far = bottom - el.scrollTop > 4;
    if (far) el.scrollTo({ top: bottom, behavior: "smooth" });
    later(() => setSheet("open"), far ? 520 : 60);
  };

  const closeSheet = () => {
    setSheet("closing");
    later(() => setSheet("closed"), 320);
  };

  const confirm = () => {
    if (busy) return;
    setBusy(true);
    later(() => {
      setScreen("done");
      setRun((r) => r + 1);
    }, 1100);
    later(() => {
      setSheet("closed");
      setBusy(false);
    }, 1600);
  };

  const copyCode = () => {
    navigator.clipboard?.writeText("12345678").catch(() => {});
    setCopied(true);
    later(() => setCopied(false), 1800);
  };

  const restart = () => {
    setFading(true);
    later(() => {
      setScreen("home");
      setUsePersonal(true);
      setAgree(true);
      setCopied(false);
      scroller.current?.scrollTo({ top: 0 });
      setRun((r) => r + 1);
    }, 320);
    later(() => setFading(false), 420);
  };

  return (
    <figure className="aoDemo">
      <div className="aoPhone" ref={phone} style={{ zoom: scale }}>
        <div className={`aoScreen${fading ? " isFading" : ""}`}>
          {/* 1 · Home do app PF: o atalho "Abrir conta PJ" em destaque */}
          <section className={`aoPage aoHome ${place("home")}${seen ? " isLit" : ""}`} {...off("home")}>
            <img className="aoHomeShot" src={home} alt="" />
            <span className="aoHomeStatusCover" />
            <img className="aoSpotlight" src={spotlight} alt="" />
            <span className="aoHomeLabelCover" />
            <span className="aoHomeLabel">Abrir conta PJ</span>
            <span key={run} className="aoPulse" aria-hidden />
            <TapButton className="aoHomeTile" onClick={openLanding} label="Abrir conta PJ" />
            <StatusBar tone="dark" />
          </section>

          {/* 2 · Página da conta PJ, com o vídeo do Ronaldo no topo */}
          <section className={`aoPage aoLanding ${place("landing")}`} {...off("landing")}>
            <div className="aoScroll" ref={scroller}>
              <div className="aoHero">
                <video ref={video} className="aoVideo" src={VIDEO} poster={POSTER} muted loop playsInline preload="metadata" />
                <span className="aoHeroShade" />
                <p className="aoHeroTitle">
                  A conta PJ que joga junto
                  <br />
                  com a sua empresa
                </p>
                <span className="aoWatch">
                  <img src={play} alt="" />
                  Assista ao vídeo
                </span>
              </div>
              <StatusBar tone="light" />

              <div className="aoOffer">
                <h3 className="aoOfferTitle">
                  Crédito do Itaú para o seu
                  <br />
                  negócio crescer
                </h3>
                <div className="aoMachine">
                  <img className="aoMachineImg" src={machine} alt="" />
                  <img className="aoMachineMask" src={arrowCurve} alt="" />
                </div>
                <ul className="aoPerks">
                  <li>
                    <span className="aoPerkIcon aoPerkIcon--credit">
                      <img src={credit} alt="" />
                    </span>
                    <span>
                      <strong>Crédito certo para seu crescimento</strong>
                      Limite de R$ 10.000 no Pronampe, com taxa de 0,49% ao mês + Selic.
                    </span>
                  </li>
                  <li>
                    <span className="aoPerkIcon aoPerkIcon--earth">
                      <img src={earth} alt="" />
                    </span>
                    <span>
                      <strong>Facilidades para o seu dia a dia</strong>
                      Pix, cartões, maquininhas, gerente dedicado e muito mais.
                    </span>
                  </li>
                </ul>
              </div>

              <img className="aoRule aoRule--first" src={dividerLine} alt="" />

              <div className="aoForm">
                <p className="aoFor">Você vai abrir a conta para:</p>
                <div className="aoCompany">
                  <span className="aoCompanyIcon">
                    <img src={company} alt="" />
                  </span>
                  <span>
                    <strong>Fazemos pão</strong>
                    CNPJ: 98.765.432-0001/00
                  </span>
                </div>
                <img className="aoRule" src={divider2} alt="" />
                <p className="aoHelpTitle">Dúvidas?</p>
                <TapButton className="aoHelp" onClick={() => {}}>
                  <span className="aoHelpIcon">
                    <img src={ia} alt="" />
                  </span>
                  <span className="aoHelpLabel">Inteligência Itaú</span>
                  <span className="aoHelpChevron">
                    <img src={chevron} alt="" />
                  </span>
                </TapButton>
                <img className="aoRule" src={divider2} alt="" />
                <label className="aoAgree">
                  <span className="aoAgreeText">
                    Concordo com a <u>Proposta de Abertura de Conta</u> e <u>Declarações</u>.
                  </span>
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                  <span className={`aoCheck${agree ? " isOn" : ""}`} aria-hidden>
                    <img src={checkbox} alt="" />
                  </span>
                </label>
              </div>
            </div>

            <div className="aoFixed">
              <PrimaryButton label="Abrir conta" icon={arrowButton} onClick={openSheet} disabled={!agree} />
            </div>

            {/* 3 · Bottom sheet: qual senha usar na conta nova */}
            {sheet !== "closed" && (
              <div className={`aoSheetLayer${sheet === "closing" ? " isOut" : ""}`}>
                <button type="button" className="aoScrim" onClick={closeSheet} aria-label="Fechar" />
                <div className="aoSheet" role="dialog" aria-labelledby="aoSheetTitle">
                  <span className="aoGrab" aria-hidden />
                  <div className="aoSheetHead">
                    <p id="aoSheetTitle">Como prefere acessar a nova conta?</p>
                    <TapButton className="aoClose" onClick={closeSheet} label="Fechar">
                      <img src={close} alt="" />
                    </TapButton>
                  </div>
                  <div className="aoOptions" role="radiogroup">
                    {[
                      { on: true, icon: key, iconClass: "aoOptIcon--key", text: "Usar senha de acesso da conta pessoal" },
                      { on: false, icon: password, iconClass: "aoOptIcon--password", text: <>Criar senha exclusiva para<br />o Itaú Empresas</> },
                    ].map((o) => {
                      const checked = usePersonal === o.on;
                      return (
                        <button
                          key={String(o.on)}
                          type="button"
                          role="radio"
                          aria-checked={checked}
                          className={`aoOption${checked ? " isChecked" : ""}`}
                          onClick={() => setUsePersonal(o.on)}
                        >
                          <span className={`aoOptIcon ${o.iconClass}`}>
                            <img src={o.icon} alt="" />
                          </span>
                          <span className="aoOptText">{o.text}</span>
                          <span className="aoRadio">
                            <img className="aoRadioOff" src={radioOff} alt="" />
                            <img className="aoRadioOn" src={radioOn} alt="" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="aoSheetButton">
                    <PrimaryButton label="Confirmar" icon={arrowButton} onClick={confirm} busy={busy} />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 4 · Conta aberta na hora */}
          <section key={`done-${run}`} className={`aoPage aoDone ${place("done")}`} {...off("done")}>
            <StatusBar tone="dark" />
            <div className="aoCelebrate" aria-hidden>
              <img className="aoPedra" src={pedra} alt="" />
              <span className="aoSpotWrap">
                <img className="aoSpot" src={spot} alt="" />
              </span>
            </div>
            <div className="aoDoneBody">
              <h3 className="aoDoneTitle">
                Joana, sua conta PJ está aberta!
                <br />
                Baixe o app Itaú Empresas e acesse
              </h3>
              <ol className="aoTracker">
                {[
                  { icon: checkCircle, title: "Sua conta Itaú Empresas", sub: "Ag 3031 / Conta 36674-8" },
                  { icon: checkCircle2, title: "Código de acesso", sub: "12345678", copy: true },
                  { icon: checkCircle3, title: "Senha criada", note: usePersonal ? "Você escolheu usar a mesma senha de acesso da conta Itaú Personnalité" : "Você criou uma senha exclusiva para o Itaú Empresas" },
                ].map((s, i) => (
                  <li key={s.title} className="aoStep" style={{ "--i": i } as CSSProperties}>
                    <span className="aoStepRail">
                      <img className="aoStepCheck" src={s.icon} alt="" />
                      <i className="aoStepLine" />
                    </span>
                    <span className="aoStepBody">
                      <strong>{s.title}</strong>
                      {s.sub && <span className="aoStepSub">{s.sub}</span>}
                      {s.note && <span className="aoStepNote">{s.note}</span>}
                    </span>
                    {s.copy && (
                      <TapButton className={`aoCopy${copied ? " isCopied" : ""}`} onClick={copyCode} label="Copiar código">
                        <img src={copy} alt="" />
                      </TapButton>
                    )}
                  </li>
                ))}
                <li className="aoStep aoStep--todo" style={{ "--i": 3 } as CSSProperties}>
                  <span className="aoStepRail">
                    <img className="aoStepCircle" src={circle} alt="" />
                  </span>
                  <span className="aoStepBody">
                    <strong>Baixe o app Itaú Empresas</strong>
                  </span>
                </li>
              </ol>
              <div className="aoFeedback">
                <span className="aoFeedbackIcon">
                  <img src={smile} alt="" />
                </span>
                <span className="aoFeedbackText">
                  <strong>Compartilhe a sua opinião</strong>O quão fácil foi solicitar a abertura de conta?
                </span>
                <span className="aoFeedbackArrow">
                  <img src={arrowSmall} alt="" />
                </span>
              </div>
            </div>
            <div className={`aoToast${copied ? " isOn" : ""}`} role="status">
              Código copiado
            </div>
            <div className="aoFixed aoFixed--line">
              <img className="aoFixedLine" src={dividerTop} alt="" />
              <PrimaryButton label="Baixar app Itaú Empresas" icon={external} onClick={() => setScreen("store")} />
            </div>
          </section>

          {/* 5 · App Store do Itaú Empresas */}
          <section className={`aoPage aoStore ${place("store")}`} {...off("store")}>
            <img className="aoStoreShot" src={store} alt="" />
            <span className="aoStoreStatusCover" />
            <div className="aoStoreStatus" aria-hidden>
              <img className="aoStoreTime" src={storeTime} alt="" />
              <span className="aoStoreIcons">
                <img src={storeWifi} alt="" />
                <img src={storeCell} alt="" />
                <img src={storeBattery} alt="" />
              </span>
            </div>
            <TapButton className="aoStoreOpen" onClick={restart} label="Abrir e recomeçar" />
            <TapButton className="aoStoreBack" onClick={restart} label="Voltar ao início" />
          </section>
        </div>
      </div>
      <figcaption className="aoCaption">{caption}</figcaption>
    </figure>
  );
}
