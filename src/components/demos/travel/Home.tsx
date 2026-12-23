import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import disney from "./assets/hm-disney.svg";
import suitcase from "./assets/hm-mala.svg";
import mickey from "./assets/hm-mickey.svg";
import brand from "./assets/hm-marca.svg";
import pixMini from "./assets/hm-pix-mini.svg";
import mastercard from "./assets/hm-mastercard.svg";
import up from "./assets/hm-up.svg";
import level from "./assets/hm-nivel5.svg";
import avatar from "./assets/hm-avatar.jpg";
import invest from "../journey/assets/hm-invest.svg";
import { CardHead, CarOffer, Loan, Shortcuts, Skeleton, Tabs, TopActions } from "../journey/Home";
import { CountTo, Rise, StatusBar, TapButton } from "../journey/ui";
import { useFireworks } from "./useFireworks";
import type { TravelNav } from "./nav";

// O card da viagem, em ms desde que a home aparece
const SCROLL_AT = 1150; // a tela desce até o lugar dele
const SCROLL_MS = 950;
const ADD_AT = 1850; // os cards se afastam e ele se encaixa, ou o checklist se completa
const SKY_AT = ADD_AT + 1500; // os fogos surgem dentro do card
const SKY_MS = 5600;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export type Trip = {
  /** `add`: o card é criado na frente da pessoa. `party`: ele já está lá, se completa e solta fogos */
  mode?: "add" | "party";
  /** Etapas prontas, de 5 */
  done: number;
  days: number;
  /** A home está à vista */
  active: boolean;
};

const CARD_W = 328;
const CARD_H = 174;
const SPOTS: [number, number][] = [
  [262, 62],
  [70, 70],
  [168, 48],
  [292, 112],
  [36, 122],
  [214, 118],
];

/** Fogos dourados no branco do card */
function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useFireworks(canvas, CARD_W, CARD_H, SPOTS, { startAt: 350, scale: 0.8, until: SKY_MS - 2200, light: true });
  return <canvas ref={canvas} />;
}

/** Card "Disney Experience", com o checklist da viagem */
function TripCard({ scroller, trip, onOpen }: { scroller: RefObject<HTMLDivElement>; trip: Trip; onOpen: () => void }) {
  const { done, days, active } = trip;
  const slot = useRef<HTMLDivElement>(null);
  const [mode] = useState(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : trip.mode));
  const [step, setStep] = useState<"wait" | "on" | "show" | "fade" | "rest">(mode ? "wait" : "rest");
  const [ring, setRing] = useState(mode === "add");
  // Se a conversa avançou enquanto a home estava coberta, o checklist só anda quando ela reaparece
  const [shown, setShown] = useState(done);
  useEffect(() => {
    if (active) setShown(done);
  }, [active, done]);

  const waiting = step === "wait";
  const added = mode !== "add" || !waiting;
  const before = mode === "party" && waiting; // antes da festa: como a pessoa o deixou
  const count = !added ? 0 : before ? 4 : shown;

  useEffect(() => {
    const box = scroller.current;
    if (!mode || !box) return;
    let frame = 0;
    const scroll = () => {
      const el = slot.current;
      if (!el) return;
      const view = box.getBoundingClientRect();
      const k = view.width / box.offsetWidth || 1; // o aparelho e a tela têm zoom
      const from = box.scrollTop;
      const by = (el.getBoundingClientRect().top - view.top) / k - 330;
      let t0 = 0;
      const step = (now: number) => {
        t0 ||= now;
        const t = Math.min((now - t0) / SCROLL_MS, 1);
        box.scrollTop = from + by * ease(t);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const t1 = window.setTimeout(scroll, SCROLL_AT);
    const rest = [window.setTimeout(() => setStep("on"), ADD_AT)];
    if (mode === "party")
      rest.push(
        window.setTimeout(() => setStep("show"), SKY_AT),
        window.setTimeout(() => setStep("fade"), SKY_AT + SKY_MS),
        window.setTimeout(() => setStep("rest"), SKY_AT + SKY_MS + 1300), // já sumiram: desliga
      );
    // Quem rola com a mão assume o controle; o card se anima do mesmo jeito
    const stop = () => {
      clearTimeout(t1);
      cancelAnimationFrame(frame);
    };
    box.addEventListener("wheel", stop, { passive: true });
    box.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      rest.forEach(clearTimeout);
      box.removeEventListener("wheel", stop);
      box.removeEventListener("touchstart", stop);
    };
  }, [mode, scroller]);

  return (
    <div ref={slot} className={`thSlot${added ? " isIn" : ""}`} {...(added ? {} : { inert: "" as unknown as boolean })}>
      <div className="thSlotIn">
        <TapButton className={`hmCard thTrip${step === "show" ? " isShow" : ""}`} onClick={onOpen}>
          {mode !== "add" && <Skeleton />}
          {mode === "party" && (
            <span className="thSky" aria-hidden>
              {(step === "show" || step === "fade") && <Sky />}
            </span>
          )}
          <CardHead icon={disney} title="Disney Experience" />
          <span className="hmValue thDays">
            Faltam {mode === "party" ? before ? 90 : <CountTo from={90} to={days} ms={1300} format={(n) => String(Math.round(n))} /> : days} dias para sua viagem
          </span>
          <span className="thSteps" style={{ "--wait": mode === "add" && ring ? "1050ms" : "120ms" } as CSSProperties}>
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} className={i < count ? "isOn" : undefined} style={{ "--i": i } as CSSProperties} />
            ))}
          </span>
          <span key={`${added}${count}`} className="thDone">
            {count === 5 ? "Seu checklist está completo" : `Você já completou ${count || shown} de 5 no seu checklist`}
          </span>
        </TapButton>
        {/* Contorno dourado que se traça em volta do card recém-chegado e some */}
        {ring && added && (
          <svg className="thRing" aria-hidden onAnimationEnd={() => setRing(false)}>
            <defs>
              <linearGradient id="thRingGold" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#F2CF8C" />
                <stop offset="1" stopColor="#9C6D2D" />
              </linearGradient>
            </defs>
            <rect x="1" y="1" rx="23" pathLength="1" stroke="url(#thRingGold)" />
          </svg>
        )}
      </div>
    </div>
  );
}

/** Home do app: 1 · com o convite para as férias; com `trip`, com o card da viagem, em andamento ou pronta (Figma: os frames Exemplo) */
export function Home({ nav, trip }: { nav: TravelNav; trip?: Trip }) {
  const scroller = useRef<HTMLDivElement>(null);
  const booked = trip?.done === 5;
  const [hidden, setHidden] = useState(false);
  const [ready, setReady] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Os cards chegam vazios e o conteúdo aparece logo depois
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="jyHome thHome" data-phase={ready ? "ready" : "skeleton"}>
      <div ref={scroller} className="jyZ360 hmScroll" data-hidden={hidden || undefined}>
        <div className="hmBlobs" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        {(!trip || booked) && (
          <Rise className="hmPromo">
            <span className="thPromoIcons">
              <img src={suitcase} alt="" />
              {!trip && (
                <span>
                  <img src={mickey} alt="" />
                </span>
              )}
            </span>
            <p>
              {trip ? "Veja como você pode aproveitar" : "Suas férias de julho vêm aí,"}
              <br />
              {trip ? "enquanto espera o seu voo." : "separei 6 destinos para a família"}
            </p>
            <TapButton className="hmPill" onClick={(el) => (trip ? nav.go("vip", { kind: "reveal", from: el, radius: 18 }) : nav.go("destinations", { kind: "slide" }))}>
              {trip ? "Ver opções" : "Conhecer Destinos"}
            </TapButton>
          </Rise>
        )}

        <Rise delay={90}>
          <TapButton className="hmCard">
            <Skeleton />
            <CardHead icon={brand} title="Saldo" />
            <span className="hmValue">
              <span className="hmMoney">R$ 180.450,27</span>
            </span>
            <span className="hmSub">
              Limite disponível: <span className="hmMoney">R$ 120.000,00</span>
            </span>
            <i className="hmRule" />
            <span className="hmHintRow">
              <img src={pixMini} alt="" />
              Pix para Renato
              <b className="thRight">
                <span className="hmMoney">-R$ 410,80</span>
              </b>
            </span>
          </TapButton>
        </Rise>

        <Shortcuts />

        {trip && <TripCard scroller={scroller} trip={trip} onOpen={() => nav.go("chat", { kind: "slide" })} />}

        <Rise delay={120}>
          <TapButton className="hmCard">
            <Skeleton />
            <span className="thBlack">
              <CardHead icon={mastercard} title="Latam Black final 1234" />
            </span>
            <span className="thBill">
              <span>
                Fatura aberta
                <strong className="hmMoney">R$ 9.860,74</strong>
              </span>
              <span>
                Limite disponível
                <b className="hmMoney">R$ 42.500,00</b>
              </span>
            </span>
            <i className="thBar" />
            <span className="hmRow">
              Melhor data de compras <b>05 mai</b>
            </span>
          </TapButton>
        </Rise>

        <Rise>
          <TapButton className="hmCard">
            <Skeleton />
            <CardHead icon={invest} title="Total investido" />
            <span className="hmValue">
              <span className="hmMoney">R$ 104.800,20</span>
            </span>
            <i className="hmRule" />
            <span className="hmRow">
              Rendimento 12 meses
              <b className="thGain">
                <img src={up} alt="" />
                <span className="hmMoney">R$ 12.800,20</span>
              </b>
            </span>
          </TapButton>
        </Rise>

        <Loan />
        <CarOffer />
      </div>

      <div className="jyZ360 hmTop">
        <img className="hmAvatar" src={avatar} alt="" />
        <span className="hmLevel thLevel">
          <img src={level} alt="" />
          Nível 5
        </span>
        <TopActions hidden={hidden} onToggle={() => setHidden(!hidden)} />
      </div>
      <Tabs />
      <StatusBar />
    </div>
  );
}
