import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import castelo from "./assets/castelo.mp4";
import parque from "./assets/parque.jpg";
import cruzeiro from "./assets/cruzeiro.jpg";
import iconBack from "./assets/icon-back-light.svg";
import iconChat from "./assets/icon-chat-light.svg";
import statusWifi from "./assets/status-wifi.svg";
import statusSignal from "./assets/status-signal.svg";
import statusBattery from "./assets/status-battery.svg";
import iconUser from "./assets/icon-user.svg";
import iconMickey from "./assets/icon-mickey.svg";
import iconCar from "./assets/icon-car.svg";
import iconChevron from "./assets/icon-chevron.svg";
import assessoriaLines from "./assets/assessoria-lines.svg";
import dots from "./assets/dots.svg";
import arrowNext from "./assets/arrow-next.svg";
import "./OrlandoExperience.css";

const SCROLL_MS = 1000;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const BENEFITS = [
  {
    icon: iconUser,
    width: 24,
    title: "Concierge Personnalité",
    text: "Conte com uma pessoa especialista para planejar e te ajudar em qualquer momento da viagem.",
  },
  {
    icon: iconMickey,
    width: 26.6736,
    title: "Fast Pass ilimitado",
    text: "Para você esquecer das filas e aproveitar cada minuto da sua viagem.",
  },
  {
    icon: iconCar,
    width: 24,
    title: "Aluguel de carro",
    text: "Você pode alugar os carros da categoria premium da Alamo, e ter isenção no seguro usando o seu cartão Black Personnalité",
  },
];

const FAQ = ["Como funciona esse serviço?", "Como solicitar?", "Outras vantagens"];

export type ExperienceHandle = {
  /** Se a página estiver rolada, volta ao vídeo e devolve true. */
  scrollToTop: () => boolean;
};

type Props = {
  /** O azul está se dissolvendo (ou já se dissolveu) por cima do vídeo? */
  open: boolean;
  /** O azul está voltando a cobrir o vídeo? */
  leaving: boolean;
  onBack: () => void;
};

/** Vídeo do castelo + página da viagem, num scroll só (Figma: Produto / 01 Template / 7 e 8). */
const OrlandoExperience = forwardRef<ExperienceHandle, Props>(function OrlandoExperience(
  { open, leaving, onBack },
  handle
) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [onPage, setOnPage] = useState(false);

  const stopScroll = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (scrollRef.current) scrollRef.current.style.scrollSnapType = "";
  }, []);

  const scrollTo = useCallback(
    (to: number) => {
      const el = scrollRef.current;
      if (!el) return;
      stopScroll();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.scrollTop = to;
        return;
      }
      const from = el.scrollTop;
      let t0 = 0;
      // O snap brigaria com a animação quadro a quadro
      el.style.scrollSnapType = "none";
      const step = (now: number) => {
        t0 ||= now;
        const t = Math.min((now - t0) / SCROLL_MS, 1);
        el.scrollTop = from + (to - from) * ease(t);
        if (t < 1) frame.current = requestAnimationFrame(step);
        else el.style.scrollSnapType = "";
      };
      frame.current = requestAnimationFrame(step);
    },
    [stopScroll]
  );

  useEffect(() => stopScroll, [stopScroll]);

  useImperativeHandle(
    handle,
    () => ({
      scrollToTop: () => {
        if (!scrollRef.current || scrollRef.current.scrollTop < 1) return false;
        scrollTo(0);
        return true;
      },
    }),
    [scrollTo]
  );

  return (
    <div
      className={`orlandoExp ${open ? "isOpen" : ""} ${leaving ? "isLeaving" : ""}`}
      {...(open ? {} : { inert: "" })}
    >
      <div
        ref={scrollRef}
        className="orlandoExpScroll"
        // Quem rola com a mão assume o controle
        onWheel={stopScroll}
        onTouchStart={stopScroll}
        onScroll={(e) => setOnPage(e.currentTarget.scrollTop > 480)}
      >
        <section className="orlandoHero">
          <video className="orlandoHeroVideo" src={castelo} autoPlay muted loop playsInline preload="auto" aria-hidden />
          <div className="orlandoHeroShade" />

          <div className="orlandoHeroStatus" aria-hidden>
            3:09
            <span>
              <img src={statusWifi} alt="" width={14} height={14} />
              <img src={statusSignal} alt="" width={14} height={14} />
              <img src={statusBattery} alt="" width={14} height={14} />
            </span>
          </div>

          <div className="orlandoHeroHeader">
            <button type="button" aria-label="Voltar" onClick={onBack}>
              <img src={iconBack} alt="" width={24} height={24} />
            </button>
            <img src={iconChat} alt="" width={24} height={24} />
          </div>

          <h3 className="orlandoHeroTitle">
            <span>Disney Experience</span>
            Uma experiência com diversão
            <br />
            para todos os gostos em Orlando.
          </h3>

          <button
            type="button"
            className="orlandoHeroCta"
            onClick={() => scrollTo(pageRef.current?.offsetTop ?? 0)}
          >
            Quero saber mais
          </button>
        </section>

        <div ref={pageRef} className="orlandoPage">
          <p className="orlandoIntro">
            <span>
              A partir de <b>01/Jul</b> até <b>25/Jul</b>
            </span>
            Conheça as vantagens de viver
            <br />
            uma experiência Personnalité na Disney.
          </p>

          <section className="orlandoBenefits">
            <h4>Benefícios</h4>
            {BENEFITS.map((b) => (
              <div key={b.title} className="orlandoBenefit">
                <span className="orlandoBenefitIcon">
                  <img src={b.icon} alt="" width={b.width} height={24} />
                </span>
                <strong>{b.title}</strong>
                <p>{b.text}</p>
              </div>
            ))}
          </section>

          <section className="orlandoGallery">
            <header>
              <h4>muitas vantagens</h4>
              <span className="orlandoCounter">
                1 <i /> 3
              </span>
            </header>
            <img src={parque} alt="Visitantes na rua principal do parque, com o castelo ao fundo" />
            <div className="orlandoGalleryText">
              <span>Fast pass</span>
              <p>com Itaú você ganha mais fast pass e não perde tempo em filas.</p>
            </div>
          </section>

          <section className="orlandoFaq">
            <h4>dúvidas</h4>
            <ul>
              {FAQ.map((q) => (
                <li key={q}>
                  {q}
                  <img src={iconChevron} alt="" width={12} height={12} />
                </li>
              ))}
            </ul>
          </section>

          <section className="orlandoHelp">
            <h4>Pra te ajudar na viagem</h4>
            <div className="orlandoHelpCard">
              <img src={assessoriaLines} alt="" width={80.1213} height={80.1213} />
              <strong>Assessoria premium</strong>
            </div>
          </section>

          <section className="orlandoMore">
            <h4>outros destinos</h4>
            <div className="orlandoMoreCard">
              <img src={cruzeiro} alt="" />
              <span>Disney Cruise</span>
              <p>Benefícios e vantagens em alto mar com a experiência Disney</p>
            </div>
            <img className="orlandoDots" src={dots} alt="" width={30} height={6} />
          </section>
        </div>
      </div>

      <div className={`orlandoBar ${onPage ? "isVisible" : ""}`}>
        <span>começar meu travel experience</span>
        <img src={arrowNext} alt="" width={17.2374} height={17.2374} />
        <i />
      </div>
    </div>
  );
});

export default OrlandoExperience;
