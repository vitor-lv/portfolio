import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { usePhoneScale } from "../usePhoneScale";
import time from "./assets/time.svg";
import wifi from "./assets/wifi.svg";
import cell from "./assets/cell.svg";
import battery from "./assets/battery.svg";
import divider from "./assets/divider.svg";
import iconFraud from "./assets/icon-fraud.svg";
import iconFraud2 from "./assets/icon-fraud-2.svg";
import iconLock from "./assets/icon-lock.svg";
import iconPlace from "./assets/icon-place.svg";
import iconBell from "./assets/icon-bell.svg";
import iconLike from "./assets/icon-like.svg";
import spotGeoloc from "./assets/spot-geoloc.svg?raw";
import spotHand from "./assets/spot-hand.svg";
import spotBell from "./assets/spot-bell.svg";
import checkCircle from "./assets/check-circle.svg";
import iconDiscovery from "./assets/icon-discovery.svg";
import checkSmall from "./assets/check-small.svg";
import checkSmall2 from "./assets/check-small-2.svg";
import arrowRight from "./assets/arrow-right.svg";
import "./SecurityKit.css";

/**
 * Kit Segurança (Figma: LV World › Face ID, Geoloc, Notificação, Fechamento).
 * Cada botão principal dispara a micro-interação do item: leitura do rosto, pedido de
 * localização do sistema e de notificações. No fim, a lista mostra só o que foi ativado.
 */

// Vetores da ilustração do Face ID, na posição do Figma (top, right, bottom, left em %)
const FACE_VECTORS = import.meta.glob<string>("./assets/faceid/v*.svg", { eager: true, import: "default" });
const FACE_INSETS: Record<string, string> = {
  v0: "14.93% 20.14% 2.5% 24.86%",
  v1: "8.99% 38.69% 26.67% 28.52%",
  v2: "24.9% 22.66% 2.64% 39.89%",
  v3: "2.5% 34.15% 24.5% 38.62%",
  v4: "2.5% 34.15% 35.84% 38.62%",
  v5: "14.92% 34.15% 35.85% 38.62%",
  v6: "48.73% 34.15% 35.85% 38.62%",
  v7: "8.54% 43.73% 89.74% 48.2%",
  v8: "38.07% 42.44% 40.64% 47.18%",
  v9: "18.77% 40.53% 54.97% 45.25%",
  v10: "18.79% 41.63% 68.71% 46.36%",
  v11: "38.07% 43.04% 49.09% 47.76%",
  v12: "18.18% 38.4% 54.1% 43.12%",
  v13: "37.97% 45.65% 60.14% 50.37%",
  v14: "24.84% 57.59% 59.5% 32.29%",
  v15: "35.07% 57.74% 50.88% 31.43%",
  v16: "44.51% 58.72% 42.93% 31.57%",
};
const faceVector = (name: string) => FACE_VECTORS[`./assets/faceid/${name}.svg`];

type Key = "face" | "location" | "notifications";

type Step = {
  key: Key;
  number: number;
  title: ReactNode;
  items: { icon: string; text: ReactNode; strong?: boolean }[];
  primary: string;
};

const STEPS: Step[] = [
  {
    key: "face",
    number: 3,
    title: (
      <>
        Facilite seu acesso com
        <br />
        reconhecimento facial
      </>
    ),
    items: [
      {
        icon: iconFraud,
        text: (
          <>
            Tecnologia focada em prevenir golpes
            <br />e fraudes
          </>
        ),
      },
      { icon: iconLock, text: "Acesse com a mesma agilidade de desbloquear o celular" },
    ],
    primary: "Habilitar reconhecimento facial",
  },
  {
    key: "location",
    number: 4,
    title: "Ative sua localização",
    items: [
      { icon: iconFraud2, text: "Proteger o app e identificar movimentações suspeitas" },
      { icon: iconPlace, text: "Ao compartilhar, selecione a opção “Permitir durante o uso do app”", strong: true },
    ],
    primary: "Ativar localização",
  },
  {
    key: "notifications",
    number: 5,
    title: "Ative as notificações do app",
    items: [
      {
        icon: iconBell,
        text: (
          <>
            Receba alertas de segurança, movimentações importantes e
            <br />
            ofertas exclusivas
          </>
        ),
      },
      { icon: iconLike, text: "Fique sempre no controle", strong: true },
    ],
    primary: "Ativar notificações",
  },
];

const DONE_LABELS: Record<Key, string> = {
  face: "Face ID para acessar o app",
  location: "Localização ativada",
  notifications: "Notificações do app",
};

const PHONE_HEIGHT = 720;
const LEAVE_MS = 300;

/** Status bar do Figma */
function StatusBar() {
  return (
    <div className="skStatus" aria-hidden>
      <img src={time} alt="" width={23.987} height={7.124} />
      <span>
        <img src={wifi} alt="" width={11.379} height={11.379} />
        <img src={cell} alt="" width={11.379} height={11.379} />
        <img src={battery} alt="" width={11.379} height={11.379} />
      </span>
    </div>
  );
}

/** Botão com afundada no toque e onda saindo do ponto tocado */
function TapButton({
  className,
  onClick,
  children,
  disabled,
}: {
  className: string;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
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
    <button type="button" className={className} onPointerDown={disabled ? undefined : add} onClick={onClick} disabled={disabled}>
      {ripples.map((r) => (
        <span key={r.id} className="skRipple" style={{ left: r.x, top: r.y }} aria-hidden />
      ))}
      {children}
    </button>
  );
}

/** Leitura do rosto no estilo do sistema: cantos buscando, depois o check desenhado */
function FaceHud({ state }: { state: "scan" | "ok" }) {
  return (
    <div className={`skHud is-${state}`} role="status" aria-label={state === "ok" ? "Rosto reconhecido" : "Lendo o rosto"}>
      <svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <g className="skHudFace">
          <path d="M6 20V12a6 6 0 0 1 6-6h8" />
          <path d="M44 6h8a6 6 0 0 1 6 6v8" />
          <path d="M58 44v8a6 6 0 0 1-6 6h-8" />
          <path d="M20 58h-8a6 6 0 0 1-6-6v-8" />
          <path d="M23 24v4M41 24v4" />
          <path d="M32 24v12h-3" />
          <path d="M24 44c4.5 4 11.5 4 16 0" />
        </g>
        <path className="skHudCheck" d="M18 33l9.5 9.5L47 23" pathLength={1} />
      </svg>
    </div>
  );
}

type Alert = null | "location" | "notifications";

/**
 * `flow`: as mesmas telas dentro de outro protótipo (Jornada PJ): sem o aparelho em volta,
 * contando "Etapa 1 de 4" e com o Continuar do fim levando para a tela seguinte.
 */
export default function SecurityKit({
  caption = "Tap the buttons to turn on each item",
  flow,
}: {
  caption?: string;
  flow?: { total: number; onDone: () => void };
}) {
  const [index, setIndex] = useState(0); // 0–2: itens; 3: fechamento
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState<Alert>(null);
  const [alertOut, setAlertOut] = useState(false);
  const [hud, setHud] = useState<null | "scan" | "ok">(null);
  const [granted, setGranted] = useState(false);
  const [banner, setBanner] = useState(false);
  const [enabled, setEnabled] = useState<Key[]>([]);
  const [run, setRun] = useState(0); // recomeça as animações de entrada
  const timers = useRef<number[]>([]);
  const scale = usePhoneScale(PHONE_HEIGHT);

  // A tela só monta (e faz a entrada) quando o celular aparece no scroll
  const phone = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(!!flow);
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

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const step = STEPS[Math.min(index, STEPS.length - 1)];
  const done = index >= STEPS.length;

  const advance = (on: boolean) => {
    if (on) setEnabled((list) => (list.includes(step.key) ? list : [...list, step.key]));
    setLeaving(true);
    later(() => {
      setIndex((i) => i + 1);
      setLeaving(false);
      setBusy(false);
      setGranted(false);
      setRun((r) => r + 1);
    }, LEAVE_MS);
  };

  const closeAlert = (then: () => void) => {
    setAlertOut(true);
    later(() => {
      setAlert(null);
      setAlertOut(false);
      then();
    }, 220);
  };

  const primary = () => {
    if (busy) return;
    setBusy(true);
    if (step.key === "face") {
      setHud("scan");
      later(() => setHud("ok"), 1500);
      later(() => setGranted(true), 1500);
      later(() => setHud(null), 2350);
      later(() => advance(true), 2500);
    } else {
      later(() => setAlert(step.key === "location" ? "location" : "notifications"), 140);
    }
  };

  const allow = () =>
    closeAlert(() => {
      setGranted(true);
      if (step.key === "notifications") {
        later(() => setBanner(true), 350);
        later(() => setBanner(false), 2300);
        later(() => advance(true), 2550);
      } else {
        later(() => advance(true), 1350);
      }
    });

  const deny = () => closeAlert(() => advance(false));

  const skip = () => {
    if (busy) return;
    setBusy(true);
    advance(false);
  };

  const restart = () => {
    setLeaving(true);
    later(() => {
      setIndex(0);
      setEnabled([]);
      setLeaving(false);
      setBusy(false);
      setRun((r) => r + 1);
    }, LEAVE_MS);
  };

  const doneItems = ["Dispositivo autorizado (iToken)", ...(["face", "location", "notifications"] as Key[]).filter((k) => enabled.includes(k)).map((k) => DONE_LABELS[k])];
  const progress = flow ? (Math.min(index, STEPS.length - 1) + 1) * (90 / flow.total) : 40 + Math.min(index, 2) * 10;

  const stepNumber = flow ? Math.min(index, STEPS.length - 1) + 1 : step.number;
  const stepTotal = flow ? flow.total : 7;

  const screen = (
        <div className={`skScreen${done ? " isDone" : ""}`}>
          <StatusBar />

          {!seen ? null : !done ? (
            <>
              <div className="skProgress">
                <div className="skBar" role="progressbar" aria-valuemin={0} aria-valuemax={stepTotal} aria-valuenow={stepNumber}>
                  <span style={{ width: `${progress}%` }} />
                </div>
                <p className="skStepLabel">
                  Etapa{" "}
                  <span className="skStepNumber">
                    <span key={stepNumber}>{stepNumber}</span>
                  </span>{" "}
                  de {stepTotal}
                </p>
              </div>

              <div key={run} className={`skContent${leaving ? " isLeaving" : ""}`}>
                <div className="skArt" data-step={step.key} data-granted={granted || undefined} data-scanning={hud === "scan" || undefined}>
                  {step.key === "face" && (
                    <div className="skArtFace">
                      {Object.entries(FACE_INSETS).map(([name, inset]) => (
                        <img key={name} className={`skVec skVec--${name}`} src={faceVector(name)} alt="" style={{ inset }} />
                      ))}
                      <span className="skScan" aria-hidden />
                    </div>
                  )}
                  {step.key === "location" && (
                    <div className="skArtGeo">
                      <span className="skGeoSpot" dangerouslySetInnerHTML={{ __html: spotGeoloc }} />
                      <span className="skPinRing" aria-hidden />
                    </div>
                  )}
                  {step.key === "notifications" && (
                    <div className="skArtNotif">
                      <img className="skHand" src={spotHand} alt="" />
                      <span className="skBell">
                        <img src={spotBell} alt="" />
                        <i className="skWave skWave--l" aria-hidden />
                        <i className="skWave skWave--r" aria-hidden />
                      </span>
                    </div>
                  )}
                </div>

                <div className="skText">
                  <h3 className="skTitle">{step.title}</h3>
                  <ul className="skItems">
                    {step.items.map((it, i) => (
                      <li key={i} className={`skItem${it.strong ? " isStrong" : ""}`} style={{ "--i": i } as CSSProperties}>
                        <span className="skIcon">
                          <img src={it.icon} alt="" />
                        </span>
                        <span>{it.text}</span>
                        {i === 0 && <img className="skDivider" src={divider} alt="" />}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="skButtons">
                <TapButton className={`skPrimary${busy ? " isBusy" : ""}`} onClick={primary}>
                  <span className="skLabel">
                    <span key={step.primary}>{step.primary}</span>
                  </span>
                </TapButton>
                <TapButton className="skSecondary" onClick={skip}>
                  Agora não
                </TapButton>
              </div>
            </>
          ) : (
            <div key={run} className={`skDone${leaving ? " isLeaving" : ""}`}>
              <div className="skDoneHead">
                <span className="skDoneIcon">
                  <i className="skBurst" aria-hidden />
                  <img src={checkCircle} alt="" />
                </span>
                <h3 className="skDoneTitle">Seu app está protegido!</h3>
                <p className="skDoneText">Quando quiser, você pode editar as configurações na Área de Segurança.</p>
              </div>
              <div className="skCard">
                <p className="skCardHead">
                  <span className="skIcon skIcon--md">
                    <img src={iconDiscovery} alt="" />
                  </span>
                  Itens ativados
                </p>
                <ul className="skDoneList">
                  {doneItems.map((label, i) => (
                    <li key={label} style={{ "--i": i } as CSSProperties}>
                      <span className="skIcon skIcon--md skCheck">
                        <img src={i === 0 ? checkSmall : checkSmall2} alt="" />
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="skDoneFooter">
                <TapButton className="skPrimary skPrimary--next" onClick={flow ? flow.onDone : restart}>
                  <span>Continuar</span>
                  <span className="skIcon skIcon--md skArrow">
                    <img src={arrowRight} alt="" />
                  </span>
                </TapButton>
              </div>
            </div>
          )}

          {hud && <FaceHud state={hud} />}

          {banner && (
            <div className="skBanner" role="status">
              <span className="skBannerIcon" aria-hidden>
                <img src={spotBell} alt="" />
              </span>
              <span className="skBannerText">
                <strong>
                  Itaú <small>agora</small>
                </strong>
                Notificações ativadas. Você vai receber os alertas de segurança por aqui.
              </span>
            </div>
          )}

          {alert && (
            <div className={`skScrim${alertOut ? " isOut" : ""}`}>
              {alert === "location" ? (
                <div className="skAlert" role="alertdialog" aria-labelledby="skAlertTitle">
                  <div className="skAlertBody">
                    <p id="skAlertTitle" className="skAlertTitle">
                      Permitir que “Itaú” use a sua localização?
                    </p>
                    <p className="skAlertText">Usamos a localização para proteger o app e identificar movimentações suspeitas.</p>
                    <div className="skAlertMap" aria-hidden>
                      <span className="skAlertDot" />
                    </div>
                  </div>
                  <div className="skAlertActions isStacked">
                    <button type="button" onClick={allow}>
                      Permitir uma vez
                    </button>
                    <button type="button" className="isHint" onClick={allow}>
                      Permitir durante o uso do app
                    </button>
                    <button type="button" onClick={deny}>
                      Não permitir
                    </button>
                  </div>
                </div>
              ) : (
                <div className="skAlert" role="alertdialog" aria-labelledby="skAlertTitle">
                  <div className="skAlertBody">
                    <p id="skAlertTitle" className="skAlertTitle">
                      “Itaú” deseja enviar notificações
                    </p>
                    <p className="skAlertText">As notificações podem incluir alertas, sons e indicadores nos ícones. Você pode mudar isso em Ajustes.</p>
                  </div>
                  <div className="skAlertActions">
                    <button type="button" onClick={deny}>
                      Não permitir
                    </button>
                    <button type="button" className="isBold" onClick={allow}>
                      Permitir
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
  );

  if (flow) return <div className="skDemo skDemo--flow">{screen}</div>;

  return (
    <figure className="skDemo">
      <div className="skPhone" ref={phone} style={{ zoom: scale }}>
        {screen}
      </div>
      <figcaption className="skCaption">{caption}</figcaption>
    </figure>
  );
}
