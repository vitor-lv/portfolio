import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import back from "./assets/dy-back.svg";
import backDark from "./assets/ds-back.svg";
import chat from "./assets/dy-chat.svg";
import chevron from "./assets/ch-arrow.svg";
import advisor from "./assets/cg-assessora.jpg";
import hero from "./assets/cg-hero.svg?raw";
import insurance from "./assets/cg-seguro.svg?raw";
import car from "./assets/cg-auto.svg?raw";
import flight from "./assets/cg-passagem.svg?raw";
import hotel from "./assets/cg-hospedagem.svg?raw";
import service from "./assets/cg-atendimento.svg?raw";
import rings from "./assets/cg-aneis.svg?raw";
import { Rise, TapButton } from "../journey/ui";
import type { Layer, Origin } from "../journey/nav";
import { LineArt, Page, usePassed } from "./ui";
import type { ScreenId, TravelNav } from "./nav";

/** 4 · Concierge Personnalité (Figma: Frame 6577). Tudo que é tocável leva à conversa */

// Compra de dólar usa o mesmo desenho do atendimento no Figma
const PERKS = [
  { title: "Seguro viagem", text: "proteção total para sua viagem", art: insurance },
  { title: "aluguel de auto", text: "acesso ao plano premium da Alamo", art: car },
  { title: "Passagem aérea", text: "melhores condições do mercado", art: flight },
  { title: "hospedagem", text: "desconto em hotéis parceiros", art: hotel },
  { title: "atendimento exclusivo", text: "estaremos a disposição durante a viagem", art: service },
  { title: "compra de dólar", text: "melhores taxas cambiais", art: service },
];

const K = 375 / 320; // a origem vem em px do aparelho

/** Miolo do card "Mais detalhes do seu concierge". O desenho é o mesmo do topo desta tela, reduzido */
export function HelpCard() {
  return (
    <>
      <LineArt svg={hero} className="cgMark" />
      <strong>Mais detalhes do seu concierge</strong>
    </>
  );
}

/**
 * Vindo do card, a tela anima a si mesma (kind "morph"): o azul do card cresce até ser o fundo e o desenho
 * que já estava nele cresce até o lugar do topo, onde a luz passa pelos traços. Na volta, o caminho inverso. Com a tela parada, quem aparece
 * é o topo de verdade, igual ao último quadro.
 */
export function Concierge({ nav, state, origin }: { nav: TravelNav; state: Layer<ScreenId>["state"]; origin?: Origin }) {
  const [phase, setPhase] = useState<"card" | "open" | "page">(state === "enter" && origin ? "card" : "page");
  const [past, onScroll] = usePassed(500);
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const talk = () => nav.go("chat", { kind: "slide" });

  useLayoutEffect(() => {
    if (phase !== "card") return;
    stage.current?.getBoundingClientRect(); // desenha em cima do card antes de soltar a transição
    setPhase("open");
    // só na entrada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state === "idle") setPhase("page");
  }, [state]);

  useLayoutEffect(() => {
    const el = stage.current;
    if (state !== "leave" || !origin || !el) return;
    // O azul parte de onde a rolagem deixou o topo
    el.style.transition = "none";
    el.style.top = `${-Math.min(scroller.current?.scrollTop ?? 0, 560)}px`;
    el.getBoundingClientRect();
    el.style.transition = el.style.top = "";
    setPhase("card");
  }, [state, origin]);

  const from = origin && ({ "--x": `${origin.left * K}px`, "--y": `${origin.top * K}px` } as CSSProperties);

  return (
    <Page className={`cg is-${phase}`} tone={past ? "dark" : "light"}>
      <div ref={stage} className="cgStage" style={from} aria-hidden>
        <HelpCard />
      </div>
      <div ref={scroller} className="cgScroll" onScroll={onScroll}>
        <section className="cgHero">
          <LineArt svg={hero} className="cgHeroArt" />
          <LineArt svg={hero} className="cgHeroArt cgGlint" />
          <div className="tvHeader">
            <button type="button" aria-label="Voltar" onClick={nav.back}>
              <img src={back} alt="" />
            </button>
            <button type="button" aria-label="Conversar com o concierge" onClick={talk}>
              <img src={chat} alt="" />
            </button>
          </div>
          <h3 className="tvHeroTitle">
            <span>Concierge Personnalité</span>
            Uma forma exclusiva e prática
            <br />
            de programar a sua viagem.
          </h3>
        </section>

        <div className="cgBody">
          <p className="cgIntro">
            <strong>Assessoria Exclusiva</strong>
            Conte com um especialista para te ajudar
            <br />a organizar tudo que você precisa
          </p>

          <h4 className="cgTitle">Vantagens</h4>
          {PERKS.map((p) => (
            <Rise key={p.title}>
              <TapButton className="cgPerk" onClick={talk}>
                <LineArt svg={p.art} delay={200} />
                <span>
                  {p.title}
                  <img src={chevron} alt="" />
                </span>
                {p.text}
              </TapButton>
            </Rise>
          ))}

          <Rise>
            <TapButton className="cgTeam" onClick={talk}>
              <LineArt svg={rings} delay={200} />
              <span className="cgTeamTop">
                <img src={advisor} alt="" />
                assessores
              </span>
              <span className="cgTeamText">
                Equipe
                <br />
                conheça nossa equipe de assessores
              </span>
            </TapButton>
          </Rise>
        </div>
      </div>
      <div className={`tvTop${past ? " isOn" : ""}`}>
        <button type="button" aria-label="Voltar" tabIndex={past ? 0 : -1} onClick={nav.back}>
          <img src={backDark} alt="" />
        </button>
      </div>
    </Page>
  );
}
