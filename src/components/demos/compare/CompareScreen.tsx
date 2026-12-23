import { useEffect, useRef, useState } from "react";
import { FRAME_HEIGHT, PhoneFrame, StatusBar } from "../PhoneFrame";
import { usePhoneScale } from "../usePhoneScale";
import checkboxOff from "./assets/checkbox-off.svg";
import checkboxOn from "./assets/checkbox-on.svg";
import arrowUp from "./assets/arrow-up.svg";
import arrowRightSmall from "./assets/arrow-right-small.svg";
import arrowRight from "./assets/arrow-right.svg";
import search from "./assets/search.svg";
import CompareTable, { type CompareData } from "./CompareTable";
import { glass } from "./glass";
import "./CompareScreen.css";

/**
 * Tela "Comparar produtos" da vitrine de fundos PJ (Figma: LV World › Comparar - 2 item selecionado).
 * Micro-interações: o check aparece com um pulo, a borda do card acende, o contador rola,
 * o botão só acende com 2 fundos e os outros cards recuam quando o limite é atingido.
 * Os valores dos fundos são ilustrativos.
 */
type Fund = {
  id: string;
  name: string;
  risk: { label: string; level: 1 | 2 | 3 };
  partner?: boolean;
  rows: [string, string, boolean?][];
  /** Valores da tela de comparação */
  compare: CompareData["values"];
};

const FUNDS: Fund[] = [
  {
    id: "blackrock",
    name: "Blackrock Global Unconstrained USD Seleção",
    risk: { label: "Risco médio", level: 2 },
    partner: true,
    rows: [
      ["Rentabilidade (12 meses)", "14,50%", true],
      ["Aplicação mínima", "R$ 1.000,00"],
      ["Resgate", "D+1"],
      ["Taxas de produto", "0,45%"],
    ],
    compare: {
      Risco: "Médio",
      Juros: "Prefixado",
      Rentabilidade: "107% CDI",
      "Aplicação mínima": "R$ 1.000,00",
      "Aplicação adicionais": "R$ 1,00",
      Resgate: "1 dia útil",
      "Horário limite de movimentações": "18:00",
      "Valor mínimo de permanência": "R$ 10.000,00",
      "Taxas do produto": "0,18%",
      "Taxa de administração": "0,04%",
      "Taxa de gestão": "0,06%",
      "Taxa de distribuição": "0,03%",
      "Taxa de custódia": "0,03%",
      "Taxa de performance": "Não há",
      CNPJ: "03.557.198/0001-05",
      "Patrimônio líquido": "R$ 1.333.646.119,65",
      "Data de início": "11/08/2000",
    },
  },
  {
    id: "dinamico",
    name: "Itaú Global Dinâmico Renda Fixa Longo Prazo",
    risk: { label: "Risco baixo", level: 1 },
    rows: [
      ["Rentabilidade (12 meses)", "12,10%", true],
      ["Aplicação mínima", "R$ 500,00"],
      ["Resgate", "D+30"],
      ["Taxas de produto", "0,60%"],
    ],
    compare: {
      Risco: "Baixo",
      Juros: "Pós-fixado",
      Rentabilidade: "104% CDI",
      "Aplicação mínima": "R$ 500,00",
      "Aplicação adicionais": "R$ 50,00",
      Resgate: "30 dias corridos",
      "Horário limite de movimentações": "14:00",
      "Valor mínimo de permanência": "R$ 250,00",
      "Taxas do produto": "0,60%",
      "Taxa de administração": "0,40%",
      "Taxa de gestão": "0,10%",
      "Taxa de distribuição": "0,05%",
      "Taxa de custódia": "0,05%",
      "Taxa de performance": "Não há",
      CNPJ: "21.917.425/0001-10",
      "Patrimônio líquido": "R$ 812.408.233,17",
      "Data de início": "02/02/2015",
    },
  },
  {
    id: "institucional",
    name: "Itaú Institucional RF Plus",
    risk: { label: "Risco baixo", level: 1 },
    rows: [
      ["Rentabilidade (12 meses)", "12,90%", true],
      ["Aplicação mínima", "R$ 50.000,00"],
      ["Resgate", "D+15"],
      ["Taxas de produto", "0,30%"],
    ],
    compare: {
      Risco: "Baixo",
      Juros: "Pós-fixado",
      Rentabilidade: "115% CDI",
      "Aplicação mínima": "R$ 50.000,00",
      "Aplicação adicionais": "R$ 100,00",
      Resgate: "15 dias úteis",
      "Horário limite de movimentações": "16:00",
      "Valor mínimo de permanência": "R$ 5.000,00",
      "Taxas do produto": "0,75%",
      "Taxa de administração": "0,45%",
      "Taxa de gestão": "0,20%",
      "Taxa de distribuição": "0,05%",
      "Taxa de custódia": "0,05%",
      "Taxa de performance": "20%",
      CNPJ: "12.345.678/0001-90",
      "Patrimônio líquido": "R$ 4.250.000.000,00",
      "Data de início": "5/03/2015",
    },
  },
];

const MAX = 2;

// Folga para o celular e a legenda caberem inteiros na janela, com respiro em cima e embaixo
const PHONE_MARGIN = 120;

/** Lente do liquid glass: ruído suave que entorta o que está atrás do vidro */
function GlassFilter() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id="cmpGlass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="46" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

function RiskBars({ level }: { level: number }) {
  return (
    <span className="cmpRiskBars" aria-hidden>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n <= level ? "isOn" : ""} />
      ))}
    </span>
  );
}

export default function CompareScreen({ caption = "Tap two funds to compare them" }: { caption?: string }) {
  const [selected, setSelected] = useState<string[]>([]);
  // Muda a cada tentativa de passar do limite, para reiniciar o "balanço" do contador
  const [nudge, setNudge] = useState(0);
  const [pressed, setPressed] = useState(false);
  // Tela de comparação aberta; a key recomeça a animação de montagem a cada entrada
  const [comparing, setComparing] = useState(false);
  const [run, setRun] = useState(0);
  const full = selected.length === MAX;
  const scale = usePhoneScale(FRAME_HEIGHT, PHONE_MARGIN);

  // Ao aparecer no scroll: a tela entra e um dedo "fantasma" marca um fundo,
  // para mostrar que o protótipo responde ao toque. Qualquer toque da pessoa interrompe.
  const phone = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [seen, setSeen] = useState(false);
  const [touch, setTouch] = useState<{ id: string; press: boolean } | null>(null);

  const stopDemo = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTouch(null);
  };

  useEffect(() => {
    const el = phone.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setSeen(true);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
        // Marca só o primeiro fundo: o segundo fica para a pessoa escolher
        const id = FUNDS[0].id;
        at(1300, () => setTouch({ id, press: false }));
        at(1750, () => {
          setTouch({ id, press: true });
          setSelected((prev) => (prev.includes(id) || prev.length >= MAX ? prev : [...prev, id]));
        });
        at(2150, () => setTouch(null));
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const toggle = (id: string) => {
    // Atualização funcional: toques rápidos seguidos não se atropelam
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= MAX) {
        setNudge((n) => n + 1);
        return prev;
      }
      return [...prev, id];
    });
  };

  const compare = () => {
    if (!full) {
      setNudge((n) => n + 1);
      return;
    }
    setPressed(true);
    // A seta sai pela direita e a tela de comparação entra logo atrás
    setTimeout(() => {
      setRun((r) => r + 1);
      setComparing(true);
    }, 280);
    setTimeout(() => setPressed(false), 900);
  };

  const picked = selected.map((id) => FUNDS.find((f) => f.id === id)!);

  return (
    <figure className="cmpDemo">
      <GlassFilter />
      <PhoneFrame scale={scale} phone={phone}>
        <div className={`cmpScreen${seen ? " isIn" : ""}${comparing ? " isComparing" : ""}`} onPointerDownCapture={stopDemo}>
          <div className="cmpScroll" aria-hidden={comparing}>
            <div className="cmpSearch" aria-hidden>
              <img src={search} alt="" width={24} height={24} />
              <span>Digite o nome do fundo</span>
            </div>

            <div className="cmpHead">
              <div>
                <h3>Comparar produtos</h3>
                <p>Selecione 2 produtos para comparar</p>
              </div>
              <button type="button" className="cmpCancel" onClick={() => setSelected([])}>
                Cancelar
              </button>
            </div>

            <ul className="cmpList">
              {FUNDS.map((f) => {
                const on = selected.includes(f.id);
                const locked = full && !on;
                const touched = touch?.id === f.id;
                return (
                  <li key={f.id}>
                    <div
                      role="checkbox"
                      aria-checked={on}
                      aria-disabled={locked}
                      tabIndex={0}
                      className={`cmpCard${on ? " isOn" : ""}${locked ? " isLocked" : ""}${touched && touch.press ? " isPressing" : ""}`}
                      onClick={() => toggle(f.id)}
                      onKeyDown={(e) => {
                        if (e.key === " " || e.key === "Enter") {
                          e.preventDefault();
                          toggle(f.id);
                        }
                      }}
                    >
                      <div className="cmpCardTop">
                        <h4>{f.name}</h4>
                        <span className="cmpCheck" aria-hidden>
                          <img className="cmpCheckOff" src={checkboxOff} alt="" width={30} height={30} />
                          <img className="cmpCheckOn" src={checkboxOn} alt="" width={30} height={30} />
                        </span>
                      </div>
                      <div className="cmpChips">
                        <span className="cmpChip">
                          <RiskBars level={f.risk.level} />
                          {f.risk.label}
                        </span>
                        {f.partner && <span className="cmpChip">Fundo parceiro</span>}
                      </div>
                      <dl className="cmpRows">
                        {f.rows.map(([label, value, up]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd className={up ? "isUp" : ""}>
                              {up && <img src={arrowUp} alt="" width={15} height={15} />}
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {touched && <span key={String(touch.press)} className={`cmpTouch${touch.press ? " isPress" : ""}`} aria-hidden />}
                      <div className="cmpMore">
                        <span>Conhecer</span>
                        <img src={arrowRightSmall} alt="" width={5.35} height={5.35} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={`cmpFooter ${glass}`}>
            <p key={nudge} className={`cmpCount${nudge ? " isNudge" : ""}`} aria-live="polite">
              <span className="cmpCountNumber">
                <span key={selected.length}>{selected.length}</span>
              </span>{" "}
              de 2 produtos selecionados
            </p>
            <button
              type="button"
              className={`cmpButton${full ? " isReady" : ""}${pressed ? " isPressed" : ""}`}
              aria-disabled={!full}
              onClick={compare}
            >
              <span>Comparar produtos</span>
              <img src={arrowRight} alt="" width={30} height={30} />
            </button>
          </div>

          <div className="cmpTablePane" aria-hidden={!comparing}>
            {run > 0 && full && (
              <CompareTable
                key={run}
                funds={picked.map((f) => ({ name: f.name, values: f.compare }))}
                onBack={() => setComparing(false)}
              />
            )}
          </div>
        </div>
        <StatusBar />
      </PhoneFrame>
      <figcaption className="cmpCaption">{caption}</figcaption>
    </figure>
  );
}
