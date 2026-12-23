import { useCallback, useEffect, useRef, useState } from "react";
import coinSmall from "./assets/ms-coin.svg";
import ddaSmall from "./assets/ms-dda.svg";
import cofrinho from "./assets/ms-cofrinho.svg";
import spark from "./assets/ms-spark.svg";
import invest from "./assets/ms-invest.svg";
import credit from "./assets/ms-credit.svg";
import help from "./assets/ms-help.svg";
import woman from "./assets/mulher.svg?raw";
import theRun from "./assets/the-run.jpg";
import alliance from "./assets/alliance.jpg";
import pedro from "./assets/pedro.jpg";
import valentina from "./assets/valentina.jpg";
import tiaAna from "./assets/tia-ana.jpg";
import laranjinha from "./assets/laranjinha.png";
import coin from "../mission/assets/coin.svg";
import * as sfx from "../mission/sound";
import { useConfetti } from "../mission/useConfetti";
import { CountTo, Glyph, Primary, Rise, StatusBar, TapButton } from "./ui";
import { Segments } from "./Home";
import { Memory } from "./Memory";
import type { Nav } from "./nav";

/** 10 · Prepare sua conta, 11 · Missões e 14 · Missão realizada (Figma: Intro A, — e Sucesso) */

export function Intro({ nav, active, rewarded, onReward }: { nav: Nav; active: boolean; rewarded: boolean; onReward: () => void }) {
  return (
    <div className="jyIntro">
      <StatusBar />
      <button type="button" className="jyClose" aria-label="Fechar" onClick={nav.back}>
        <Glyph name="close" />
      </button>
      <h3>
        Prepare sua conta para
        <br />o dia a dia da empresa
      </h3>
      <p>São 4 missões para começar, cada uma vale passos, que liberam benefícios para o seu negócio.</p>
      <Memory active={active} rewarded={rewarded} onReward={onReward} />
      <div className="jyIntroFooter">
        <Primary label="Começar" className="jyPrimary--big" onClick={() => nav.go("missions", { kind: "slide", replace: true })} />
      </div>
    </div>
  );
}

const SMALL = [
  { key: "dinheiro", icon: coinSmall, lines: ["Trazer dinheiro", "pra conta"] },
  { key: "dda", icon: ddaSmall, lines: ["Organizar boletos", "com DDA"] },
  { key: "cofrinho", icon: cofrinho, lines: ["Criar cofrinho"] },
];

const FRIENDS = [
  { name: "The Run", photo: theRun },
  { name: "Alliance Jiu Jitsu", photo: alliance },
  { name: "Pedro Moreira", photo: pedro },
  { name: "Valentina Ribeiro", photo: valentina },
  { name: "Tia Ana", photo: tiaAna },
];

const SOLUTIONS = [
  { icon: invest, lines: ["Meus", "Investimentos"] },
  { icon: credit, lines: ["Meu", "crédito"] },
  { icon: help, lines: ["Meus gastos"] },
  { icon: help, lines: ["Ajuda para", "economizar"] },
];

const money = (n: number) => n.toFixed(2).replace(".", ",");

export function Missions({ nav, done }: { nav: Nav; done: number }) {
  const [invited, setInvited] = useState<string[]>([]);
  const pixDone = done > 0;
  const invite = (name: string) => setInvited((list) => (list.includes(name) ? list.filter((n) => n !== name) : [...list, name]));
  return (
    <div className="jyMissions">
      <div className="jyZ375 msScroll">
        <h3 className="mxTitle">Complete as missões e conquiste passos para subir de nível no Mais Vantagens</h3>
        <Segments done={done} />
        <p className="mxCount">{done} de 4 etapas concluídas</p>

        <Rise className="mxHeroWrap" delay={60}>
          <TapButton
            className={`mxHero${pixDone ? " isDone" : ""}`}
            disabled={pixDone}
            onClick={(el) => {
              sfx.unlock();
              nav.go("success", { kind: "reveal", from: el, radius: 17 });
            }}
          >
            <span className="mxWoman" dangerouslySetInnerHTML={{ __html: woman }} />
            <span className="mxBadge">
              {pixDone ? (
                <>
                  <Glyph name="check" size={14} /> Missão realizada
                </>
              ) : (
                <>
                  <em>+30</em> passos no Mais Vantagens
                </>
              )}
            </span>
            <strong>Cadastrar chave Pix</strong>
            <span className="mxText">Use seu CNPJ como chave e receba Pix direto na conta</span>
            <span className="mxCta">
              {pixDone ? "Chave cadastrada" : "Fazer o cadastro"}
              {!pixDone && <Glyph name="next" size={16} />}
            </span>
          </TapButton>
        </Rise>
        <div className="mxSmall">
          {SMALL.map((s, i) => (
            <Rise key={s.key} delay={140 + i * 70}>
              <TapButton className={`mxTile mxTile--${s.key}${pixDone && i === 0 ? " isNext" : ""}`}>
                <img src={s.icon} alt="" />
                <span>
                  {s.lines.map((l) => (
                    <b key={l}>{l}</b>
                  ))}
                </span>
              </TapButton>
            </Rise>
          ))}
        </div>

        <h4 style={{ marginTop: 80 }}>Dicas pra sua empresa</h4>
        <Rise className="mxTip">
          <img src={spark} alt="" />
          <p>
            Traga dinheiro para sua conta e guarde no Cofrinho PJ, ele rende até <b>105% do CDI</b> <u>Simule agora</u>
          </p>
        </Rise>

        <h4 style={{ marginTop: 80 }}>Juntos é mais fácil</h4>
        <p className="mxLead">Indique uma empresa para<br />o Itaú e avance no Minhas Vantagens.</p>
        <div className="mxFriends">
          {FRIENDS.map((f) => {
            const on = invited.includes(f.name);
            return (
              <TapButton key={f.name} className={`mxFriend${on ? " isOn" : ""}`} aria-pressed={on} aria-label={`Indicar ${f.name}`} onClick={() => invite(f.name)}>
                <img src={f.photo} alt="" />
                <span>
                  {on ? "Indicação enviada" : f.name}
                  <i className="mxPlus" aria-hidden>
                    <Glyph name="check" size={13} />
                  </i>
                </span>
              </TapButton>
            );
          })}
        </div>

        <h4 style={{ marginTop: 120 }}>Crédito para seu futuro</h4>
        <Rise className="mxMachineWrap">
          <TapButton className="mxMachine" onClick={(el) => nav.go("machine", { kind: "reveal", from: el, radius: 17 })}>
            <img src={laranjinha} alt="" />
            <small>+30 passos no Mais Vantagens</small>
            <strong>Laranjinha</strong>
            <span className="mxText">Contrate a maquininha, ganhe<br />o Link de Pagamento Rede</span>
            <s>de R$ 59,00</s>
            <span className="mxPrice">
              por{" "}
              <b>
                <CountTo from={59} to={0} ms={1500} format={money} />
              </b>{" "}
              ao mês
            </span>
            <span className="mxCta">
              Fazer simulação <Glyph name="next" size={16} />
            </span>
          </TapButton>
        </Rise>

        <h4 style={{ marginTop: 68 }}>Outras soluções para o seu futuro</h4>
        <div className="mxSolutions">
          {SOLUTIONS.map((s, i) => (
            <Rise key={i} delay={(i % 2) * 70}>
              <TapButton className="mxTile">
                <img src={s.icon} alt="" />
                <span>
                  {s.lines.map((l) => (
                    <b key={l}>{l}</b>
                  ))}
                </span>
              </TapButton>
            </Rise>
          ))}
        </div>
      </div>
      <div className="jyBarTop">
        <button type="button" className="jyBack" aria-label="Voltar" onClick={nav.back}>
          <Glyph name="back" />
        </button>
      </div>
      <StatusBar />
    </div>
  );
}

// Missão realizada: medidas do Figma na tela de 320
const W = 320;
const H = 710;
const BAR = { x: 41.9, y: 393.7 };
const FILL_START = 34;
const FILL_END = 141; // até o centro da moeda
const COIN = 62.4;
const STEPS = 30;

export function Success({ onNext, active }: { onNext: () => void; active: boolean }) {
  const [fill, setFill] = useState(FILL_START);
  const [count, setCount] = useState(0);
  const [landed, setLanded] = useState(false);
  const [spin, setSpin] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const burst = useConfetti(canvas, W, H);
  const started = useRef(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    el.width = W * 3;
    el.height = H * 3;
  }, []);

  const play = useCallback(() => {
    const timers: number[] = [];
    let frame = 0;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, quiet ? 0 : ms));
    const tween = (ms: number, step: (t: number) => void, end?: () => void) => {
      const t0 = performance.now();
      const loop = (now: number) => {
        const t = quiet ? 1 : Math.min(1, Math.max(0, now - t0) / ms);
        step(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(loop);
        else end?.();
      };
      frame = requestAnimationFrame(loop);
    };
    let lastTick = 0;
    let lastCount = 0;
    at(620, () => {
      burst(95, 278, 22, -100, 140, [2.4, 5.4]);
      sfx.pop();
    });
    at(900, () =>
      tween(
        950,
        (t) => {
          const w = FILL_START + (FILL_END - FILL_START) * t;
          if (Math.floor(w / 9) !== lastTick) sfx.tick();
          lastTick = Math.floor(w / 9);
          setFill(w);
        },
        () => {
          setLanded(true);
          burst(BAR.x + FILL_END, 406, 60, -90, 120, [5, 10]);
          sfx.coin();
          tween(900, (t) => {
            const n = Math.round(t * STEPS);
            if (n !== lastCount && n % 3 === 0) sfx.step(n / 3);
            lastCount = n;
            setCount(n);
          });
          at(850, sfx.fanfare);
          at(1250, () => {
            burst(-6, 540, 50, -62, 30, [9, 14]);
            burst(W + 6, 540, 50, -118, 30, [9, 14]);
            sfx.confetti();
          });
        }
      )
    );
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
    };
  }, [burst]);

  // Começa quando a tela termina de abrir
  useEffect(() => {
    if (!active || started.current) return;
    const stop = play();
    started.current = true;
    return () => {
      stop();
      started.current = false;
    };
  }, [active, play]);

  const tapCoin = () => {
    if (!landed) return;
    sfx.unlock();
    sfx.coin();
    setSpin((n) => n + 1);
    burst(BAR.x + FILL_END, 406, 28, -90, 100, [4, 8]);
  };

  return (
    <div className="jySuccess">
      <StatusBar tone="light" />
      <h3>Missão realizada!</h3>
      <button type="button" className="jyClose" aria-label="Fechar" onClick={onNext}>
        <Glyph name="close" />
      </button>
      <p className={`suSteps${landed ? " isOn" : ""}`} aria-live="polite">
        +<span>{count}</span> passos
      </p>
      <div className="suClip">
        <span className="suWoman" dangerouslySetInnerHTML={{ __html: woman }} />
      </div>
      <span className="suCheck" aria-hidden>
        <Glyph name="check" size={34} />
      </span>
      <span className="suBar" aria-hidden>
        <i style={{ width: fill }} />
      </span>
      <button type="button" className={`suCoin${landed ? " isLanded" : ""}`} aria-label="Moeda: comemorar de novo" style={{ left: BAR.x + fill - COIN / 2 }} onClick={tapCoin}>
        <span style={{ transform: `rotate(${((fill - FILL_END) / (Math.PI * COIN)) * 360}deg)` }}>
          <img key={spin} className={spin ? "isSpin" : ""} src={coin} alt="" />
        </span>
      </button>
      <canvas ref={canvas} aria-hidden />
      <div className="jyIntroFooter">
        <Primary label="Completar próxima missão" className="jyPrimary--big" onClick={onNext} />
      </div>
    </div>
  );
}
