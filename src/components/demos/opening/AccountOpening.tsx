import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { usePhoneScale } from "../usePhoneScale";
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
import back from "./assets/back.svg";
import help from "./assets/help.svg";
import info from "./assets/info.svg";
import arrowDisabled from "./assets/arrow-disabled.svg";
import arrowNavy from "./assets/arrow-navy.svg";
import arrowNavySmall from "./assets/arrow-navy-small.svg";
import planTransfer from "./assets/plan-transfer.svg";
import planQr from "./assets/plan-qr.svg";
import planWhatsapp from "./assets/plan-whatsapp.svg";
import planDivider from "./assets/plan-divider.svg";
import dotsPrev from "./assets/dots-prev.svg";
import dotsNext from "./assets/dots-next.svg";
import "./AccountOpening.css";

// O app que abre no fim é o protótipo do Kit Segurança inteiro: só carrega quando a pessoa chega perto dele
const loadJourney = () => import("../journey/Journey");
const Journey = lazy(loadJourney);

/**
 * Abertura de conta PJ (Figma: Portfolio WEB › nova jornada).
 * Página da conta PJ com o vídeo do Ronaldo →
 * escolha do CNPJ → confirmação dos dados → plano Adapt → senha no bottom sheet →
 * conta aberta na hora → App Store do Itaú Empresas → o app aberto (Jornada PJ: do acesso ao Kit Segurança).
 *
 * As telas do design system (CNPJ, plano, dados) vêm do Figma em 360px de largura:
 * ficam desenhadas nessa medida dentro de .aoNative, que tem zoom 320/360.
 */

const PHONE_HEIGHT = 708;
const SCREEN_HEIGHT = 696;
// Scroll da landing (px) em que cada parte da oferta entra. A oferta fica presa no topo de 423 a 843.
const REVEAL = {
  fade: [60, 200],
  machine: [100, 640],
  perk1: [580, 680],
  perk2: [650, 750],
} as const;
const VIDEO = "/cases/demos/ronaldo.mp4";
const POSTER = "/cases/demos/ronaldo-poster.jpg";

type Screen = "landing" | "cnpj" | "plan" | "data" | "done" | "store" | "app";
const ORDER: Screen[] = ["landing", "cnpj", "data", "plan", "done", "store", "app"];

const COMPANIES = [
  { name: "Panificadora Trigo Dourado", cnpj: "98.765.432/0001-00" },
  { name: "Lanchonete Pão Dourado", cnpj: "87.654.321/0001-00" },
  { name: "Restaurante Estrela Dourada", cnpj: "76.543.210/0001-00" },
];

type Perk = { icon: string; iconClass: string; title: string; text: ReactNode };
type Plan = { name: string; tag?: string; perks?: Perk[]; about?: ReactNode; was?: string; price: string; note?: string; pick: string };

const PLANS: Plan[] = [
  {
    name: "Adapt 1",
    tag: "Recomendado",
    perks: [
      { icon: planTransfer, iconClass: "aoPerk--transfer", title: "Transferências grátis", text: <>Pix sem custo e ilimitados para o Itaú e outros bancos por <b>{"{00} meses"}</b></> },
      { icon: planQr, iconClass: "aoPerk--qr", title: "Recebimentos imediatos", text: <>Emita Pix QR Code grátis e ilimitados por <b>{"{00} meses"}</b></> },
      { icon: planWhatsapp, iconClass: "aoPerk--whatsapp", title: "Emissões via WhatsApp", text: <>Você tem <b>{"{00} emissões"}</b> grátis todo mês. Conte também com valores individuais diferenciados</> },
    ],
    was: "R$ 179,00",
    price: "0,00",
    pick: "Selecionar plano",
  },
  {
    name: "Adapt 2",
    perks: [
      { icon: planTransfer, iconClass: "aoPerk--transfer", title: "Transferências ilimitadas", text: <>Pix sem custo e ilimitados entre contas Itaú e mais <b>{"{00}"}</b> para outros bancos todo mês</> },
      { icon: planQr, iconClass: "aoPerk--qr", title: "Recebimentos imediatos", text: "Cadastre sua chave Pix no Itaú e receba sem custos a qualquer hora" },
      { icon: planWhatsapp, iconClass: "aoPerk--whatsapp", title: "Emissões via WhatsApp", text: <>Até <b>{"{00}"}</b> boletos sem custo todo mês via WhatsApp, app ou Itaú Empresas na Internet</> },
    ],
    price: "279,00",
    pick: "Selecionar plano",
  },
  {
    name: "Adapt 3",
    perks: [
      { icon: planTransfer, iconClass: "aoPerk--transfer", title: "Transferências ilimitadas", text: <>Pix sem custo e ilimitados entre contas Itaú e mais <b>{"{00}"}</b> para outros bancos todo mês</> },
      { icon: planQr, iconClass: "aoPerk--qr", title: "Recebimentos imediatos", text: "Cadastre sua chave Pix no Itaú e receba sem custos a qualquer hora" },
      { icon: planWhatsapp, iconClass: "aoPerk--whatsapp", title: "Emissões via WhatsApp", text: <>Até <b>{"{00}"}</b> boletos sem custo todo mês via WhatsApp, app ou Itaú Empresas na Internet</> },
    ],
    price: "389,00",
    pick: "Selecionar plano",
  },
  {
    name: "Seguir sem plano",
    about: (
      <>
        <p>Ao continuar sem plano, sua conta terá uma tarifa de R$ 79,00 ao mês e mais valores das tarifas avulsas.</p>
        <p>
          Saiba mais sobre nossas tarifas avulsas em nossa <u>tabela geral de tarifas</u>
        </p>
      </>
    ),
    price: "79,00",
    note: "+ tarifas avulsas",
    pick: "Selecionar",
  },
];

const PERSON = [
  { label: "Nome", value: "Antônia Coutinho da Silva" },
  { label: "E-mail", value: "antonia.csilva@gmail.com" },
  { label: "Celular", value: "(11) 98765-6012" },
  { label: "Endereço pessoal", value: <>Rua Diana Costa Santos, 133<br />Perdizes, São Paulo - SP - 05542019</> },
];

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

/** Botão do design system nas telas em 360px (altura 48) */
function NativeButton({
  label,
  icon,
  onClick,
  disabled,
  variant = "primary",
}: {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "outline" | "primary-12";
}) {
  return (
    <TapButton className={`aoBtn aoBtn--${variant}${disabled ? " isOff" : ""}`} onClick={onClick} disabled={disabled}>
      <span className="aoBtnLabel">{label}</span>
      <span className="aoBtnIcon">
        <img src={disabled ? arrowDisabled : icon} alt="" />
      </span>
    </TapButton>
  );
}

/** Cabeçalho das telas do design system: voltar (+ ajuda) e título */
function NavHeader({ onBack, title, helpButton, tight }: { onBack: () => void; title: ReactNode; helpButton?: boolean; tight?: boolean }) {
  return (
    <header className={`aoNav${tight ? " aoNav--tight" : ""}`}>
      <div className="aoNavTop">
        <TapButton className="aoIconBtn" onClick={onBack} label="Voltar">
          <img className="aoBackIcon" src={back} alt="" />
        </TapButton>
        {helpButton && (
          <TapButton className="aoIconBtn" onClick={() => {}} label="Ajuda">
            <img className="aoHelpIcon" src={help} alt="" />
          </TapButton>
        )}
      </div>
      <h3 className="aoNavTitle">{title}</h3>
    </header>
  );
}

/** `scale` fixa o tamanho do celular (dentro de um slide, que já escala sozinho); `caption` vazio some com a legenda */
export default function AccountOpening({ caption = "Tap through the journey", scale: fixedScale }: { caption?: string; scale?: number }) {
  const [screen, setScreen] = useState<Screen>("landing");
  const [sheet, setSheet] = useState<"closed" | "open" | "closing">("closed");
  const [usePersonal, setUsePersonal] = useState(true);
  const [agree, setAgree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [firm, setFirm] = useState<number | null>(null);
  const [plan, setPlan] = useState(0);
  const [slide, setSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const [fading, setFading] = useState(false);
  const [run, setRun] = useState(0); // recomeça as animações de entrada
  const [seen, setSeen] = useState(false); // já apareceu no scroll: roda as entradas
  const [inView, setInView] = useState(false); // está na tela agora: o vídeo toca
  const timers = useRef<number[]>([]);
  const phone = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const carousel = useRef<HTMLDivElement>(null);
  const planScroll = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const autoScale = usePhoneScale(PHONE_HEIGHT);
  const scale = fixedScale ?? autoScale;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // O protótipo só começa (entradas e vídeo) quando o celular aparece no scroll
  useEffect(() => {
    const el = phone.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.4 }
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  // Entrada da maquininha guiada pelo scroll: a posição da página é a linha do tempo.
  // Um pequeno atraso suaviza os degraus da roda do mouse.
  useEffect(() => {
    const el = scroller.current;
    const box = reveal.current;
    if (!el || !box) return;
    let frame = 0;
    let shown = -1;
    const target = () => (el.scrollTop / (el.clientHeight || 1)) * SCREEN_HEIGHT; // em px do desenho, seja qual for o zoom
    const tick = () => {
      const goal = target();
      shown = shown < 0 || Math.abs(goal - shown) < 0.4 ? goal : shown + (goal - shown) * 0.2;
      const part = ([from, to]: readonly [number, number]) => Math.max(0, Math.min(1, (shown - from) / (to - from)));
      const m = part(REVEAL.machine);
      box.style.setProperty("--in", String(m * m * (3 - 2 * m)));
      box.style.setProperty("--fade", String(part(REVEAL.fade)));
      box.style.setProperty("--perk1", String(part(REVEAL.perk1)));
      box.style.setProperty("--perk2", String(part(REVEAL.perk2)));
      frame = shown === goal ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    tick();
    el.addEventListener("scroll", wake, { passive: true });
    return () => {
      el.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  // O vídeo só roda com a página da conta PJ na tela
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (screen === "landing" && inView) {
      v.play().catch(() => {});
    } else {
      later(() => v.pause(), screen === "landing" ? 0 : 500);
    }
  }, [screen, inView]);

  // Com a conta aberta, o app já vai carregando para abrir sem espera
  useEffect(() => {
    if (screen === "done") loadJourney().catch(() => {});
  }, [screen]);

  const at = ORDER.indexOf(screen);
  const place = (s: Screen) => {
    const i = ORDER.indexOf(s);
    return i === at ? "isActive" : i < at ? "isBefore" : "isAfter";
  };

  // Telas fora da vez ficam inertes: sem foco nem toque escondido
  const off = (s: Screen) => (s === screen ? {} : { inert: "" as unknown as boolean, "aria-hidden": true });

  // "Abrir conta": desce até o fim da página (onde fica o aceite) e segue para a escolha do CNPJ
  const openAccount = () => {
    const el = scroller.current;
    if (!el) return;
    const bottom = el.scrollHeight - el.clientHeight;
    const far = bottom - el.scrollTop > 4;
    if (far) el.scrollTo({ top: bottom, behavior: "smooth" });
    later(() => setScreen("cnpj"), far ? 760 : 160);
  };

  const go = (s: Screen, ms = 160) => later(() => setScreen(s), ms);

  // Carrossel de planos: um card por vez, com os pontinhos acompanhando
  const slideTo = (i: number) => {
    const el = carousel.current;
    if (!el) return;
    const n = PLANS.length;
    const k = Math.max(0, Math.min(n - 1, i));
    el.scrollTo({ left: ((el.scrollWidth - el.clientWidth) * k) / (n - 1), behavior: "smooth" });
  };
  const onSlide = () => {
    const el = carousel.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setSlide(max > 0 ? Math.round((el.scrollLeft / max) * (PLANS.length - 1)) : 0);
  };
  const pickPlan = (i: number) => {
    setPlan(i);
    if (i !== slide) slideTo(i);
  };

  const openSheet = () => {
    if (sheet !== "closed") return;
    later(() => setSheet("open"), 140);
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
      setScreen("landing");
      if (video.current) video.current.currentTime = 0;
      setUsePersonal(true);
      setAgree(true);
      setFirm(null);
      setPlan(0);
      setSlide(0);
      carousel.current?.scrollTo({ left: 0 });
      planScroll.current?.scrollTo({ top: 0 });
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
          {/* 1 · Página da conta PJ, com o vídeo do Ronaldo no topo */}
          <section className={`aoPage aoLanding ${place("landing")}${seen ? " isLit" : ""}`} {...off("landing")}>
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

              <div className="aoReveal" ref={reveal}>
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
              <PrimaryButton label="Abrir conta" icon={arrowButton} onClick={openAccount} disabled={!agree} />
            </div>

          </section>

          {/* 2 · Mais de um CNPJ no CPF: escolher a empresa */}
          <section className={`aoPage aoCnpj ${place("cnpj")}`} {...off("cnpj")}>
            <StatusBar tone="dark" />
            <div className="aoNative">
              <NavHeader onBack={() => go("landing", 120)} helpButton title="Encontramos mais de um CNPJ atrelado ao seu CPF" />
              <div className="aoNativeBody">
                <p className="aoLead">
                  Selecione um CNPJ para abrir uma conta.
                  <img className="aoInfo" src={info} alt="" />
                </p>
                <div className="aoList" role="radiogroup" aria-label="Empresas">
                  {COMPANIES.map((c, i) => (
                    <button
                      key={c.cnpj}
                      type="button"
                      role="radio"
                      aria-checked={firm === i}
                      className={`aoItem${firm === i ? " isChecked" : ""}`}
                      style={{ "--i": i } as CSSProperties}
                      onClick={() => setFirm(i)}
                    >
                      <span className="aoItemText">
                        <strong>{c.name}</strong>
                        CNPJ {c.cnpj}
                      </span>
                      <span className="aoItemRadio">
                        <img className="aoRadioOff" src={radioOff} alt="" />
                        <img className="aoRadioOn" src={radioOn} alt="" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="aoNativeFoot aoNativeFoot--stack">
                <NativeButton variant="primary-12" label="Continuar" icon={arrowButton} onClick={() => go("data")} disabled={firm === null} />
                <NativeButton variant="outline" label="Informar outro CNPJ" icon={arrowNavy} onClick={() => {}} />
              </div>
            </div>
          </section>

          {/* 3 · Confirmar dados pessoais */}
          <section className={`aoPage aoData ${place("data")}`} {...off("data")}>
            <StatusBar tone="dark" />
            <div className="aoNative">
              <NavHeader onBack={() => go("cnpj", 120)} tight title="Confirme seus dados pessoais" />
              <div className="aoNativeBody aoNativeBody--card">
                <div className="aoPersonCard">
                  <dl className="aoPersonList">
                    {PERSON.map((f, i) => (
                      <div key={f.label} className="aoPersonField" style={{ "--i": i } as CSSProperties}>
                        <dt>{f.label}</dt>
                        <dd>{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <TapButton className="aoEdit" onClick={() => {}}>
                    Editar dados pessoais
                    <img src={arrowNavySmall} alt="" />
                  </TapButton>
                </div>
              </div>
              <div className="aoNativeFoot aoNativeFoot--line">
                <NativeButton label="Confirmar e continuar" icon={arrowButton} onClick={() => go("plan")} />
              </div>
            </div>
          </section>

          {/* 4 · Plano Adapt (e, por cima, o bottom sheet da senha) */}
          <section className={`aoPage aoPlan ${place("plan")}`} {...off("plan")}>
            <StatusBar tone="dark" />
            <div className="aoNative">
              <div className="aoNativeScroll" ref={planScroll}>
                <NavHeader
                  onBack={() => go("data", 120)}
                  helpButton
                  title={
                    <>
                      Recomendamos sempre,
                      <br />o melhor para seu negócio
                    </>
                  }
                />
                <p className="aoPlanLead">Com um plano, você tem melhores valores nos produtos e serviços.</p>
                <div className="aoCarousel" ref={carousel} onScroll={onSlide}>
                  {PLANS.map((p, i) => {
                    const on = plan === i;
                    return (
                      <article key={p.name} className={`aoPlanCard${on ? " isOn" : ""}${p.about ? " aoPlanCard--none" : ""}`}>
                        <header className="aoPlanHead">
                          <h4>{p.name}</h4>
                          {p.tag && <span className="aoTag">{p.tag}</span>}
                        </header>
                        <div className="aoPlanBody">
                          {p.perks?.map((k) => (
                            <div key={k.title} className="aoPlanPerk">
                              <p className="aoPlanPerkTitle">
                                <span className={`aoPerkGlyph ${k.iconClass}`}>
                                  <img src={k.icon} alt="" />
                                </span>
                                {k.title}
                              </p>
                              <p className="aoPlanPerkText">{k.text}</p>
                            </div>
                          ))}
                          {p.about && <div className="aoPlanAbout">{p.about}</div>}
                        </div>
                        <div className="aoPlanFoot">
                          <img className="aoPlanRule" src={planDivider} alt="" />
                          <div className="aoPlanPriceRow">
                            <div className="aoPlanPrice">
                              {p.was && <s className="aoPlanWas">de {p.was}</s>}
                              <span className="aoPlanNow">
                                {p.was && <b>por </b>}
                                {p.was ? <b>R$</b> : "R$"} {p.price}
                              </span>
                              {p.note && <span className="aoPlanNote">{p.note}</span>}
                            </div>
                            <TapButton className={`aoPick${on ? " isOn" : ""}`} onClick={() => pickPlan(i)}>
                              <span className="aoPickLabel" key={String(on)}>
                                {on ? "Plano Selecionado" : p.pick}
                              </span>
                            </TapButton>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <div className="aoDots">
                  <TapButton className="aoIconBtn aoDotsArrow" onClick={() => slideTo(slide - 1)} disabled={slide === 0} label="Plano anterior">
                    <img src={dotsPrev} alt="" />
                  </TapButton>
                  <span className="aoDotsTrack" aria-hidden>
                    {PLANS.map((p, i) => (
                      <i key={p.name} className={i === slide ? "isOn" : undefined} />
                    ))}
                  </span>
                  <TapButton className="aoIconBtn aoDotsArrow" onClick={() => slideTo(slide + 1)} disabled={slide === PLANS.length - 1} label="Próximo plano">
                    <img src={dotsNext} alt="" />
                  </TapButton>
                </div>
              </div>
              <div className="aoNativeFoot aoNativeFoot--line">
                <NativeButton label="Seguir com plano selecionado" icon={arrowButton} onClick={openSheet} />
              </div>
            </div>

            {/* 5 · Bottom sheet: qual senha usar na conta nova */}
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

          {/* 6 · Conta aberta na hora */}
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

          {/* 7 · App Store do Itaú Empresas */}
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
            <TapButton className="aoStoreOpen" onClick={() => go("app", 140)} label="Abrir o app Itaú Empresas" />
            <TapButton className="aoStoreBack" onClick={restart} label="Voltar ao início" />
          </section>

          {/* 8 · O app Itaú Empresas; "Não sou cliente" recomeça a abertura de conta */}
          <section className={`aoPage aoApp ${place("app")}`} {...off("app")}>
            {screen === "app" && (
              <Suspense fallback={null}>
                <Journey bare onNotClient={restart} />
              </Suspense>
            )}
          </section>
        </div>
      </div>
      {caption && <figcaption className="aoCaption">{caption}</figcaption>}
    </figure>
  );
}
