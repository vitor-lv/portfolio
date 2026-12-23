import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import castle from "./assets/dy-castelo.mp4";
import back from "./assets/dy-back.svg";
import backDark from "./assets/ds-back.svg";
import chat from "./assets/dy-chat.svg";
import user from "./assets/dy-user.svg";
import mickey from "./assets/dy-mickey.svg";
import car from "./assets/dy-car.svg";
import lounge from "./assets/dy-sala.jpg";
import cruise from "./assets/dy-cruise.jpg";
import chevron from "./assets/dy-chevron.svg";
import dots from "./assets/dy-dots.svg";
import arrow from "./assets/dy-arrow.svg";
import { Rise, TapButton } from "../journey/ui";
import type { Layer, Origin } from "../journey/nav";
import { HelpCard } from "./Concierge";
import { DISNEY, TileText } from "./Destinations";
import { Page, usePassed } from "./ui";
import type { ScreenId, TravelNav } from "./nav";

/**
 * 3 · Mickey, vídeo e página da Disney (Figma: Teste 2 / 7, Produto / 01 Template / 7 e 8).
 * O card cresce até virar a tela, o desenho dele vira o Mickey e o azul se dissolve até sobrar o vídeo.
 * Na volta, tudo se desfaz. A tela anima a si mesma (kind "own"): a entrada e a saída levam 1,5 s, como em journey/nav.ts.
 */
type Phase = "card" | "mickey" | "video" | "mickeyBack";

const TO_VIDEO = 1480;
const TO_CARD = 740;
const SCROLL_MS = 1000;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const K = 375 / 320; // a origem vem em px do aparelho

const BENEFITS = [
  {
    icon: user,
    title: "Concierge Personnalité",
    text: (
      <>
        Seu nível no <b>Minhas Vantagens</b> dá direito a uma pessoa que cuida de todos os detalhes da sua viagem.
      </>
    ),
  },
  { icon: mickey, title: "Lightning Lane Premier Pass", text: "TRON, Avatar e Guardiões da Galáxia pela fila rápida, sem hora marcada." },
  { icon: car, title: "Do avião direto para o carro", text: "Um SUV da categoria premium, em parceria com a Alamo, e isenção no seguro pelo cartão Black." },
];

const FAQ = ["Como funciona esse serviço?", "Como solicitar?", "Outras vantagens"];

/**
 * Os dois círculos do card viram o Mickey: o maior é a cabeça; o menor se divide nas duas orelhas.
 * Tudo é desenhado em volta de (0,0) = centro da cabeça, e o CSS anima posição, escala, raio e traço.
 */
function MickeyMark() {
  const uid = useId().replace(/:/g, "");
  const gold = `url(#${uid}-gold)`;
  return (
    <svg className="dyMark" viewBox="0 0 375 832" width="375" height="832" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#F2CF8C" />
          <stop offset="1" stopColor="#9C6D2D" />
        </linearGradient>
        {/* No Mickey, a cabeça esconde o pedaço das orelhas que fica atrás dela */}
        <mask id={`${uid}-behind`} maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600">
          <rect x="-300" y="-300" width="600" height="600" fill="#fff" />
          <circle className="dyHole" r="77" fill="#000" />
        </mask>
      </defs>
      <g className="dyMarkPos">
        <g mask={`url(#${uid}-behind)`}>
          <circle className="dyEar dyEar--left" stroke={gold} />
          <circle className="dyEar dyEar--right" stroke={gold} />
        </g>
        <circle className="dyHead" r="77.467" stroke={gold} />
      </g>
    </svg>
  );
}

/** Em que parte da tela a pessoa está: o Mickey da abertura, o vídeo ou a página da viagem */
export type DisneyPart = "mickey" | "video" | "page";

type Props = { nav: TravelNav; state: Layer<ScreenId>["state"]; origin?: Origin; onPart?: (part: DisneyPart) => void };

export function Disney({ nav, state, origin, onPart }: Props) {
  const [phase, setPhase] = useState<Phase>(state === "enter" ? "card" : "video");
  const stage = useRef<HTMLDivElement>(null);
  const leaving = state === "leave";
  const [onPage, setOnPage] = useState(false);

  const part: DisneyPart = phase !== "video" ? "mickey" : onPage ? "page" : "video";
  useLayoutEffect(() => {
    if (!leaving) onPart?.(part);
  }, [leaving, part, onPart]);

  useLayoutEffect(() => {
    if (phase !== "card" || leaving) return;
    stage.current?.getBoundingClientRect(); // desenha em cima do card antes de soltar a transição
    setPhase("mickey");
    // só na entrada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (leaving) {
      setPhase("mickeyBack");
      const t = window.setTimeout(() => setPhase("card"), TO_CARD);
      return () => clearTimeout(t);
    }
    const t = window.setTimeout(() => setPhase("video"), TO_VIDEO);
    return () => clearTimeout(t);
  }, [leaving]);

  const from = { "--x": `${(origin?.left ?? 17) * K}px`, "--y": `${(origin?.top ?? 222) * K}px` } as CSSProperties;

  return (
    <div className="dy" data-phase={phase}>
      <Experience nav={nav} onPageChange={setOnPage} />
      <div className="jyZ375 tvFit dyOver" aria-hidden>
        <div ref={stage} className="dyStage" style={from}>
          <MickeyMark />
          <TileText name={DISNEY.name} text={DISNEY.text} />
        </div>
      </div>
    </div>
  );
}

/** Abertura da Disney: o castelo com os fogos em vídeo. `playing` para o vídeo quando ninguém está vendo */
export function DisneyHero({ playing = true, onBack, onMore }: { playing?: boolean; onBack?: () => void; onMore?: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (playing) {
      video.current?.play().catch(() => {}); // o navegador pode recusar (economia de energia): fica o quadro parado
      return;
    }
    const t = window.setTimeout(() => video.current?.pause(), 1200); // segue rodando enquanto sai de cena
    return () => clearTimeout(t);
  }, [playing]);

  return (
    <section className="dyHero">
      <video ref={video} src={castle} autoPlay={playing} muted loop playsInline preload="auto" aria-hidden />
      <div className="dyShade" />
      <div className="tvHeader">
        <button type="button" aria-label="Voltar" onClick={onBack}>
          <img src={back} alt="" />
        </button>
        <img src={chat} alt="" />
      </div>
      <h3 className="tvHeroTitle">
        <span>Disney Experience</span>
        Uma experiência com diversão
        <br />
        para todos os gostos em Orlando.
      </h3>
      <TapButton className="dyCta" onClick={onMore}>
        Quero saber mais
      </TapButton>
    </section>
  );
}

/** Vídeo do castelo e página da viagem, num scroll só */
function Experience({ nav, onPageChange }: { nav: TravelNav; onPageChange: (onPage: boolean) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [onPage, onScroll] = usePassed(560);
  useEffect(() => onPageChange(onPage), [onPage, onPageChange]);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (scroller.current) scroller.current.style.scrollSnapType = "";
  }, []);
  useEffect(() => stop, [stop]);

  const toPage = () => {
    const el = scroller.current;
    const to = page.current?.offsetTop ?? 0;
    if (!el) return;
    stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollTop = to;
      return;
    }
    const from = el.scrollTop;
    let t0 = 0;
    el.style.scrollSnapType = "none"; // o snap brigaria com a animação quadro a quadro
    const step = (now: number) => {
      t0 ||= now;
      const t = Math.min((now - t0) / SCROLL_MS, 1);
      el.scrollTop = from + (to - from) * ease(t);
      if (t < 1) frame.current = requestAnimationFrame(step);
      else el.style.scrollSnapType = "";
    };
    frame.current = requestAnimationFrame(step);
  };

  return (
    <Page className="dyExp" tone={onPage ? "dark" : "light"}>
      <div ref={scroller} className="dyScroll" onWheel={stop} onTouchStart={stop} onScroll={onScroll}>
        <DisneyHero onBack={nav.back} onMore={toPage} />

        <div ref={page} className="dyPage">
          <p className="dyIntro">
            <strong>Suas férias de julho em Orlando</strong>
            Voo, hotel e carro planejados pelo
            <br />
            seu concierge, sem custo para você.
          </p>

          <section className="dyBenefits">
            <h4>Benefícios</h4>
            {BENEFITS.map((b) => (
              <Rise key={b.title} className="dyBenefit">
                <img src={b.icon} alt="" />
                <strong>{b.title}</strong>
                <p>{b.text}</p>
              </Rise>
            ))}
          </section>

          <section className="dyGallery">
            <header>
              <h4>Muitas vantagens</h4>
              <span className="dyCounter">
                1 <i /> 3
              </span>
            </header>
            <Rise className="dyPhoto">
              <img src={lounge} alt="Sala Pedra Preta, com sofá laranja em curva e poltronas escuras" />
            </Rise>
            <div className="dyGalleryText">
              <span>Sala Pedra Preta</span>
              <p>
                Um privilégio do seu
                <br />
                nível, antes do voo
                <br />
                para Orlando.
              </p>
            </div>
          </section>

          <section className="dyBlock">
            <h4>dúvidas</h4>
            <ul className="dyFaq">
              {FAQ.map((q) => (
                <li key={q}>
                  {q}
                  <img src={chevron} alt="" />
                </li>
              ))}
            </ul>
          </section>

          <section className="dyBlock">
            <h4>Pra te ajudar na viagem</h4>
            <Rise>
              <TapButton className="dyHelp" onClick={(el) => nav.go("concierge", { kind: "morph", from: el })}>
                <HelpCard />
              </TapButton>
            </Rise>
          </section>

          <section className="dyBlock">
            <h4>outros destinos</h4>
            <Rise className="dyMore">
              <img src={cruise} alt="Pôr do sol visto do convés de um navio" />
              <span>Disney Cruise</span>
              <p>Benefícios e vantagens em alto mar com a experiência Disney</p>
            </Rise>
            <img className="dyDots" src={dots} alt="" />
          </section>
        </div>
      </div>

      {/* Fora do Figma: sem ela, a volta sumiria ao rolar a página */}
      <div className={`tvTop${onPage ? " isOn" : ""}`}>
        <button type="button" aria-label="Voltar" tabIndex={onPage ? 0 : -1} onClick={nav.back}>
          <img src={backDark} alt="" />
        </button>
      </div>
      <TapButton className={`dyBar${onPage ? " isOn" : ""}`} onClick={() => nav.go("chat", { kind: "slide" })}>
        Planejar férias com meu concierge
        <img src={arrow} alt="" />
      </TapButton>
    </Page>
  );
}
