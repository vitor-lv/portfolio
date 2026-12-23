import { useEffect, useLayoutEffect, useRef, type Dispatch, type ReactNode, type SetStateAction } from "react";
import luiza from "./assets/ch-luiza.jpg";
import back from "./assets/ch-back.svg";
import dots from "./assets/ch-dots.svg";
import add from "./assets/ch-add.svg";
import send from "./assets/ch-send.svg";
import chevron from "./assets/ch-chevron.svg";
import check from "./assets/ch-check.svg";
import arrow from "./assets/ch-arrow.svg";
import insurance from "./assets/ch-seguro.svg";
import alamo from "./assets/ch-alamo.jpg";
import discovery from "./assets/ch-discovery.svg";
import ok from "./assets/ch-ok.svg";
import { TapButton } from "../journey/ui";
import { Page } from "./ui";
import type { TravelNav } from "./nav";

/**
 * 5 · Conversa com o concierge (Figma: Itau Framework / 907, 896, 892, 900, 898, 901 e 908).
 * No Figma cada mensagem é uma tela; aqui é uma conversa só, em 6 tempos (beats).
 * Em cada um a Luiza digita, a mensagem chega e depois vem o que é tocável.
 */
export type Talk = { beat: number; phase: "typing" | "text" | "full" };

const TYPING = 1200;
const EXTRA = 420;

type Go = { next: (beat: number) => void; nav: TravelNav; beat: number };
type Beat = { said?: string; text: ReactNode; extra: (go: Go) => ReactNode };

function Option({ label, done, live, hint, onClick }: { label: string; done?: boolean; live?: boolean; hint?: boolean; onClick?: (el: HTMLButtonElement) => void }) {
  return (
    <TapButton className={`chOption${done ? " isDone" : ""}${hint ? " isHint" : ""}`} disabled={!live} onClick={onClick}>
      {label}
      <img src={done ? check : chevron} alt={done ? "Resolvido" : ""} />
    </TapButton>
  );
}

const READY = ["Voo direto para Orlando", "Hotel no complexo Disney", "Ingressos e Lightning Lane", "SUV premium no aeroporto", "Seguro viagem e aviso no cartão"];

const BEATS: Beat[] = [
  {
    text: (
      <>
        Olá, LV. Tudo bem?
        <br />
        Parabéns por adquirir o Disney Experience
        <br />
        <br />
        Estou aqui para te ajudar a organizar a sua viagem com todos os benefícios do <b>Personnalité Experience</b>.
        <br />
        <br />
        Preparei um checklist para você.
        <br />
        Vamos começar? ✈️
      </>
    ),
    extra: ({ beat, next }) => (
      <>
        <Option label="passagens aéreas" live={beat === 0} hint={beat === 0} done={beat >= 2} onClick={() => next(1)} />
        {["seguro viagem", "hospedagem", "aluguel de veículo", "ingressos da Disney", "compra de dólar"].map((l) => (
          <Option key={l} label={l} />
        ))}
      </>
    ),
  },
  {
    said: "passagens aéreas",
    text: (
      <>
        Legal, separei algumas passagens aéreas de acordo com as suas datas de viagem.
        <br />
        <br />É só acessar o link para escolher o voo que você preferir e finalizar a compra. 😉
      </>
    ),
    extra: ({ beat, nav }) => (
      <Option label="ver passagens aéreas" live={beat === 1} hint={beat === 1} done={beat >= 2} onClick={(el) => nav.go("decolar", { kind: "reveal", from: el, radius: 7 })} />
    ),
  },
  {
    text: (
      <>
        Olá, LV.
        <br />
        Vi que já está tudo certo com as passagens.
        <br />
        <br />
        Para facilitar, eu já ativei o aviso viagem no seu cartão e também o seu seguro viagem. Se quiser conferir os detalhes do seguro, é só acessar aqui embaixo.
      </>
    ),
    extra: ({ beat, next }) => (
      <TapButton className="chInsurance" disabled={beat !== 2} onClick={() => next(3)}>
        <img src={insurance} alt="" />
        <span>
          seguro viagem
          <img src={arrow} alt="" />
        </span>
        proteção e benefícios exclusivos
      </TapButton>
    ),
  },
  {
    text: (
      <>
        Olá LV, como vai?
        <br />
        estou mandando uma atualização do checklist da viagem. Em breve vou lhe mandar algumas opções de aluguel de veículo e pacotes de ingressos para os principais parques de Orlando.
      </>
    ),
    extra: ({ beat, next }) => (
      <>
        <Option label="passagens aéreas" done />
        <Option label="hospedagem" done />
        <Option label="aluguel de veículo" live={beat === 3} hint={beat === 3} done={beat >= 5} onClick={() => next(4)} />
        <Option label="ingressos" done={beat >= 5} />
        <Option label="compra de dólar" />
      </>
    ),
  },
  {
    said: "aluguel de veículo",
    text: (
      <>
        Além disso, tenho uma ótima notícia para você.
        <br />
        <br />
        Por ser cliente Personnalité, você tem acesso exclusivo à linha premium da Alamo para alugar um carro com muito conforto e ter mais liberdade em Orlando. 🛣
        <br />É só mostrar o seu cartão black na hora de retirar o veículo.
        <br />
        <br />
        Para saber mais detalhes, acesse o link abaixo.
      </>
    ),
    extra: ({ beat, next }) => (
      <TapButton className="chCar" disabled={beat !== 4} onClick={() => next(5)}>
        <img src={alamo} alt="" />
        <span className="chCarTop">Alamo</span>
        <span className="chCarText">
          Exclusivo para clientes
          <em>
            conheça os SUVs híbridos
            <br />
            premium que você pode alugar
          </em>
        </span>
      </TapButton>
    ),
  },
  {
    text: (
      <>
        LV,
        <br />
        Está tudo pronto para Orlando. Veja o que já deixei resolvido para vocês quatro.
        <br />
        <br />
        Agora é só escolher quem vai na janela.
      </>
    ),
    extra: ({ nav }) => (
      <TapButton className="chReady" onClick={(el) => nav.go("enjoy", { kind: "reveal", from: el, radius: 7 })}>
        <strong>
          <img src={discovery} alt="" />
          Tudo confirmado
        </strong>
        {READY.map((r, i) => (
          <span key={r} style={{ animationDelay: `${260 + i * 170}ms` }}>
            <img src={ok} alt="" style={{ animationDelay: `${380 + i * 170}ms` }} />
            {r}
          </span>
        ))}
      </TapButton>
    ),
  },
];

type Props = { nav: TravelNav; onBack: () => void; active: boolean; talk: Talk; setTalk: Dispatch<SetStateAction<Talk>>; next: (beat: number) => void };

export function Chat({ nav, onBack, active, talk, setTalk, next }: Props) {
  const { beat, phase } = talk;
  const list = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // A Luiza só escreve com a conversa à vista
  useEffect(() => {
    if (!active || phase === "full") return;
    const t = window.setTimeout(
      () => setTalk((k) => (k.beat === beat && k.phase === phase ? { beat, phase: phase === "typing" ? "text" : "full" } : k)),
      phase === "typing" ? TYPING : EXTRA
    );
    return () => clearTimeout(t);
  }, [active, beat, phase, setTalk]);

  // O começo do que acabou de chegar fica no alto da conversa. Se o que é tocável não couber,
  // desce até ele aparecer inteiro, sem passar do começo da mensagem
  useLayoutEffect(() => {
    const box = list.current;
    const el = current.current;
    if (!box || !el) return;
    const quick = first.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    let top = el.offsetTop - 14;
    const text = el.querySelector<HTMLElement>(".chText");
    const extra = el.querySelector<HTMLElement>(".chExtra");
    if (text && extra) top = Math.max(top, Math.min(text.offsetTop - 14, extra.offsetTop + extra.offsetHeight + 14 - box.clientHeight));
    box.scrollTo({ top, behavior: quick ? "auto" : "smooth" });
  }, [beat, phase]);

  return (
    <Page className="ch">
      <div className="chHead">
        <button type="button" aria-label="Voltar" onClick={onBack}>
          <img src={back} alt="" />
        </button>
        <img className="chFace" src={luiza} alt="" />
        <span>
          <strong>Concierge Personnalité</strong>
          {phase === "typing" && active ? "digitando…" : "Luiza Vanzella"}
        </span>
        <img src={dots} alt="" />
      </div>

      <div className="chList" ref={list} role="log">
        <span className="chDay">Hoje</span>
        {BEATS.slice(0, beat + 1).map((b, i) => {
          const now = i === beat;
          return (
            <div key={i} className="chBeat" ref={now ? current : undefined}>
              {b.said && <p className="chMine">{b.said}</p>}
              <img className="chAvatar" src={luiza} alt="" />
              {now && phase === "typing" ? (
                <span className="chTyping" aria-label="Luiza está digitando">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <p className="chText">{b.text}</p>
              )}
              {(!now || phase === "full") && <div className="chExtra">{b.extra({ next, nav, beat })}</div>}
            </div>
          );
        })}
      </div>

      <div className="chWrite" aria-hidden>
        <img src={add} alt="" />
        Escreva sua mensagem
        <img src={send} alt="" />
      </div>
    </Page>
  );
}
