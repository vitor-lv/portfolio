import { useEffect, useRef, useState } from "react";
import back from "./assets/dy-back.svg";
import backDark from "./assets/ds-back.svg";
import chat from "./assets/dy-chat.svg";
import chevron from "./assets/ch-arrow.svg";
import lounge from "./assets/vp-sala.jpg";
import headphones from "./assets/vp-fone.jpg";
import drinks from "./assets/cg-seguro.svg?raw";
import massage from "./assets/cg-auto.svg?raw";
import gifts from "./assets/cg-passagem.svg?raw";
import rest from "./assets/cg-hospedagem.svg?raw";
import exchange from "./assets/cg-atendimento.svg?raw";
import { Rise, TapButton } from "../journey/ui";
import { LineArt, Page, usePassed } from "./ui";
import type { TravelNav } from "./nav";

/** 10 · Sala VIP do aeroporto (Figma: Itaú vitrine e iupp / Telas / 15). Os desenhos são os mesmos do concierge */

const PERKS = [
  { title: "Bebidas", text: "que tal alguns drinks por nossa conta", art: drinks },
  { title: "quick massage", text: "relaxe um pouco antes de pegar seu voo", art: massage },
  { title: "brindes", text: "mimos para melhorar sua viagem", art: gifts },
  { title: "sala de descanso", text: "relaxe em nossas salas confortáveis", art: rest },
  { title: "compra de dólar", text: "caixa exclusivo", art: exchange },
];

const BOARDING = 4 * 3600; // 04:00:00

/** Segundos até o embarque. Conta pelo relógio, então não atrasa com a aba em segundo plano */
function useBoarding() {
  const start = useRef(Date.now());
  const [left, setLeft] = useState(BOARDING);
  useEffect(() => {
    const t = window.setInterval(() => setLeft(Math.max(0, BOARDING - Math.floor((Date.now() - start.current) / 1000))), 250);
    return () => clearInterval(t);
  }, []);
  return [left / 3600, (left / 60) % 60, left % 60].map((n) => String(Math.floor(n)).padStart(2, "0"));
}

/** Só o algarismo que mudou rola */
function Clock({ parts }: { parts: string[] }) {
  return (
    <span className="vpClock" role="timer" aria-label={`${parts[0]} horas, ${parts[1]} minutos e ${parts[2]} segundos`}>
      {parts.map((p, i) => (
        <span key={i} aria-hidden>
          {i > 0 && <i>:</i>}
          {[...p].map((n, j) => (
            <b key={j}>
              <em key={n}>{n}</em>
            </b>
          ))}
        </span>
      ))}
    </span>
  );
}

export function Vip({ nav }: { nav: TravelNav }) {
  const [past, onScroll] = usePassed(740);
  const parts = useBoarding();
  return (
    <Page className="vp" tone={past ? "dark" : "light"}>
      <div className="cgScroll" onScroll={onScroll}>
        <section className="vpHero">
          <img className="vpPhoto" src={lounge} alt="" />
          <i className="vpShade" />
          <div className="tvHeader">
            <button type="button" aria-label="Voltar" onClick={nav.back}>
              <img src={back} alt="" />
            </button>
            <button type="button" aria-label="Conversar com o concierge" onClick={() => nav.go("chat", { kind: "slide" })}>
              <img src={chat} alt="" />
            </button>
          </div>
          <h3 className="vpTitle">
            Estamos te esperando
            <br />
            na sala VIP do aeroporto.
            <span>
              Veja como você pode
              <br />
              aproveitar enquanto
              <br />
              espera o seu voo.
            </span>
          </h3>
          <div className="vpBoarding">
            Embarque em:
            <Clock parts={parts} />
          </div>
          <TapButton className="dyCta vpRoute">rota para sala</TapButton>
        </section>

        <div className="vpBody">
          <h4 className="cgTitle">Aproveite</h4>
          {PERKS.map((p) => (
            <Rise key={p.title}>
              <TapButton className="cgPerk vpPerk">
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
            <TapButton className="vpStore">
              <img src={headphones} alt="" />
              <small>Iupp Store</small>
              <span>
                Loja exclusiva
                <em>
                  conheça nosso espaço físico com
                  <br />
                  itens premium para a sua viagem
                </em>
              </span>
            </TapButton>
          </Rise>
        </div>
      </div>
      {/* Fora do Figma: a volta e a contagem continuam à mão ao rolar */}
      <div className={`tvTop${past ? " isOn" : ""}`}>
        <button type="button" aria-label="Voltar" tabIndex={past ? 0 : -1} onClick={nav.back}>
          <img src={backDark} alt="" />
        </button>
        <span className="vpTopTime" aria-hidden>
          Embarque em <Clock parts={parts} />
        </span>
      </div>
    </Page>
  );
}
