import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import pix from "./assets/pr-pix.svg";
import dda from "./assets/pr-dda.svg";
import lic from "./assets/pr-lic.svg";
import card from "./assets/pr-card.svg";
import mv from "./assets/hm-mv.svg";
import bag from "./assets/hm-bag.svg";
import saldo from "./assets/hm-saldo.svg";
import dinheiro from "./assets/hm-dinheiro.svg";
import chevron from "./assets/hm-chevron.svg";
import scPix from "./assets/hm-pix.svg";
import scPagar from "./assets/hm-pagar.svg";
import scCartao from "./assets/hm-cartao.svg";
import scCofrinho from "./assets/hm-cofrinho.svg";
import prepare from "./assets/hm-prepare.svg";
import invest from "./assets/hm-invest.svg";
import emprestimo from "./assets/hm-emprestimo.svg";
import arrow from "./assets/hm-arrow.svg";
import arrowWhite from "./assets/hm-arrow2.svg";
import nivel from "./assets/hm-nivel.svg";
import eye from "./assets/hm-eye.svg";
import search from "./assets/hm-search.svg";
import bell from "./assets/hm-bell.svg";
import tbHome from "./assets/tb-home.svg";
import tbList from "./assets/tb-list.svg";
import tbTrans from "./assets/tb-trans.svg";
import tbGift from "./assets/tb-gift.svg";
import tbSquares from "./assets/tb-squares.svg";
import tbIa from "./assets/tb-ia.svg";
import avatar from "./assets/avatar.jpg";
import carro from "./assets/carro.jpg";
import { CountTo, Glyph, Primary, Rise, StatusBar, TapButton } from "./ui";
import { useLater, type Nav } from "./nav";

/** 8 · Etapa 4 e 9 · Home da conta (Figma: Fechamento e Exemplo) */

const PRODUCTS = [
  { icon: pix, title: "Chave Pix", text: "CNPJ: 29.499.258/0001-02" },
  { icon: dda, title: "Busca de Boletos (DDA)", text: "Acompanhe seus boletos" },
  { icon: lic, title: "Limite de Conta (LIC)", text: "Sujeito a aprovação de crédito taxa de 13,94% ao mês + IOF" },
  { icon: card, title: "Cartão de Débito", text: "Sem anuidade" },
];

export function Products({ nav }: { nav: Nav }) {
  const [on, setOn] = useState([true, true, true, true]);
  const [state, setState] = useState<"idle" | "loading" | "ok">("idle");
  const later = useLater();
  const confirm = (button: HTMLButtonElement) => {
    setState("loading");
    later(() => setState("ok"), 900);
    later(() => nav.go("home", { kind: "reveal", from: button, radius: 10.6, clear: true }), 1450);
  };
  return (
    <div className="jyProducts">
      <StatusBar />
      <div className="jyProgress" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={4}>
        <span style={{ width: state === "ok" ? "100%" : "90%" }} />
      </div>
      <p className="jyProgressLabel">Etapa 4 de 4</p>
      <h3 className="jyProductsTitle">Inicie com os produtos e serviços ideais para o seu negócio</h3>
      <div className="jyProductList">
        {PRODUCTS.map((p, i) => (
          <TapButton
            key={p.title}
            className={`jyProduct${on[i] ? " isOn" : ""}`}
            role="checkbox"
            aria-checked={on[i]}
            style={{ "--i": i } as CSSProperties}
            onClick={() => state === "idle" && setOn((list) => list.map((v, j) => (j === i ? !v : v)))}
          >
            <img src={p.icon} alt="" />
            <span>
              <strong>{p.title}</strong>
              {p.text}
            </span>
            <span className="jyCheck" aria-hidden>
              <Glyph name="check" size={11} />
            </span>
          </TapButton>
        ))}
      </div>
      <p className="jyMore">
        Mais detalhes <Glyph name="next" size={13} />
      </p>
      <p className="jyLegal">Ao cadastrar a chave Pix, outros usuários podem ver seu nome completo, parte do CNPJ e o banco ao fazerem uma transação.</p>
      <div className="jyProductsFooter">
        <Primary label="Confirmar" state={state} onClick={confirm} />
      </div>
    </div>
  );
}

export function CardHead({ icon, title, small }: { icon: string; title: string; small?: boolean }) {
  return (
    <span className="hmHead">
      <span className="hmHeadIcon">
        <img src={icon} alt="" style={small ? { width: 14 } : undefined} />
      </span>
      <strong>{title}</strong>
      <img src={chevron} alt="" />
    </span>
  );
}

const SHORTCUTS: { icon: string; label: ReactNode; key: string }[] = [
  { key: "pix", icon: scPix, label: "Pix e Transferir" },
  { key: "pagar", icon: scPagar, label: "Pagar" },
  {
    key: "cartao",
    icon: scCartao,
    label: (
      <>
        Cartão
        <br />
        virtual
      </>
    ),
  },
  { key: "cofrinhos", icon: scCofrinho, label: "Cofrinhos" },
];

const TABS = [tbHome, tbList, tbTrans, tbGift, tbSquares];

/** Barras no lugar do conteúdo enquanto o card carrega */
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <span className="hmSk" aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

/* Peças da home que o Travel Experience também usa */

export function Shortcuts() {
  return (
    <div className="hmShortcuts">
      {SHORTCUTS.map((s, i) => (
        <Rise key={s.key} delay={260 + i * 55}>
          <TapButton className="hmShortcut">
            <img src={s.icon} alt="" />
          </TapButton>
          <span>{s.label}</span>
        </Rise>
      ))}
    </div>
  );
}

export function Loan() {
  return (
    <Rise>
      <TapButton className="hmCard hmCard--loan">
        <Skeleton />
        <CardHead icon={emprestimo} title="Empréstimo pessoal" />
        <span className="hmValue hmRow">
          <span className="hmMoney">R$ 2.150,00</span>
          <small>Parcela 12 de 40</small>
        </span>
        <i className="hmRule" />
        <span className="hmRow">
          Vencimento <b>05 mai</b>
        </span>
        <span className="hmOffer">
          <span>
            Crédito de <b>R$ 20 mil em 30x de R$ 1 mil</b> para você realizar seus planos
          </span>
          <span className="hmOfferGo">
            <img src={arrow} alt="" />
          </span>
        </span>
      </TapButton>
    </Rise>
  );
}

export function CarOffer() {
  return (
    <Rise>
      <TapButton className="hmCar">
        <Skeleton />
        <span className="hmCarPhoto">
          <img src={carro} alt="" />
          <span>Financiamento de veículo</span>
        </span>
        <span className="hmCarBody">
          <strong>Taxas reduzidas para você comprar seu veículo</strong>
          R$ 150 mil em 36x de R$ 3.500
          <i className="hmRule" />
          <span className="hmRow">
            Fazer simulação
            <span className="hmCarGo">
              <img src={arrowWhite} alt="" />
            </span>
          </span>
        </span>
      </TapButton>
    </Rise>
  );
}

export function TopActions({ hidden, onToggle }: { hidden: boolean; onToggle: () => void }) {
  return (
    <span className="hmActions">
      <button type="button" className={hidden ? "isOff" : ""} aria-pressed={hidden} aria-label={hidden ? "Mostrar valores" : "Esconder valores"} onClick={onToggle}>
        <img src={eye} alt="" />
      </button>
      <span>
        <img src={search} alt="" />
      </span>
      <span className="hmBell">
        <img src={bell} alt="" />
      </span>
    </span>
  );
}

export function Tabs() {
  return (
    <div className="jyZ360 hmTabs" aria-hidden>
      <span className="hmTabBar">
        {TABS.map((t, i) => (
          <span key={i} className={i === 0 ? "isOn" : ""}>
            <img src={t} alt="" />
          </span>
        ))}
      </span>
      <span className="hmTabIa">
        <img src={tbIa} alt="" />
      </span>
    </div>
  );
}

const brl = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Entrada da home: o botão Confirmar vira a tela laranja (splash), que se fecha no avatar;
 * por baixo, os cards sobem ainda vazios (skeleton) e o conteúdo surge de cima para baixo (ready).
 */
type Phase = "splash" | "skeleton" | "ready";
const SKELETON_AT = 1650;
const READY_AT = 2450;

export function Home({ nav, done }: { nav: Nav; done: number }) {
  const [hidden, setHidden] = useState(false);
  const [phase, setPhase] = useState<Phase>(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "ready" : "splash"));

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase((p) => (p === "ready" ? p : "skeleton")), SKELETON_AT),
      window.setTimeout(() => setPhase("ready"), READY_AT),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="jyHome" data-phase={phase}>
      <div className="jyZ360 hmScroll" data-hidden={hidden || undefined}>
        <div className="hmBlobs" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        <Rise className="hmPromo" delay={80}>
          <span className="hmPromoIcons">
            <span>
              <img src={mv} alt="" />
            </span>
            <span>
              <img src={bag} alt="" />
            </span>
          </span>
          <p>Sua conta tem um programa de benefícios exclusivos!</p>
          <TapButton className="hmPill">Conhecer Mais Vantagens</TapButton>
        </Rise>

        <Rise delay={170}>
          <TapButton className="hmCard">
            <Skeleton />
            <CardHead icon={saldo} title="Saldo" />
            <span className="hmValue">
              <span className="hmMoney">R$ 0,00</span>
            </span>
            <span className="hmSub">
              Limite disponível: <span className="hmMoney">R$ {phase === "ready" ? <CountTo from={0} to={120000} ms={1300} format={brl} /> : "120.000,00"}</span>
            </span>
            <i className="hmRule" />
            <span className="hmHintRow">
              <img src={dinheiro} alt="" />
              Traga dinheiro pra sua conta
            </span>
          </TapButton>
        </Rise>

        <Shortcuts />

        <Rise delay={120}>
          <TapButton className="hmCard hmCard--prepare" onClick={(el) => nav.go("intro", { kind: "reveal", from: el, radius: 21 })}>
            <Skeleton />
            <CardHead icon={prepare} title="Prepare sua conta" small />
            <span className="hmText">Complete as etapas para aproveitar sua conta ao máximo</span>
            <Segments done={done} />
            <span className="hmSteps">{done} de 4 etapas concluídas</span>
          </TapButton>
        </Rise>

        <Rise>
          <TapButton className="hmCard">
            <Skeleton />
            <CardHead icon={invest} title="Total investido" />
            <span className="hmValue">
              <span className="hmMoney">R$ 0,00</span>
            </span>
            <i className="hmRule" />
            <span className="hmText">Comece a investir</span>
          </TapButton>
        </Rise>

        <Loan />

        <CarOffer />
      </div>

      <div className="jyZ360 hmTop">
        <img className="hmAvatar" src={avatar} alt="" />
        <span className="hmLevel">
          <img src={nivel} alt="" />
          Nível 1
        </span>
        <TopActions hidden={hidden} onToggle={() => setHidden(!hidden)} />
      </div>
      <Tabs />
      <div className="hmSplash" role="status" aria-hidden={phase !== "splash"}>
        <span className="hmSplashRing">
          <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden>
            <circle cx="48" cy="48" r="45" />
            <circle cx="48" cy="48" r="45" pathLength={1} />
          </svg>
          {PRODUCTS.map((p, i) => (
            <img key={p.title} src={p.icon} alt="" style={{ "--i": i } as CSSProperties} />
          ))}
        </span>
        <strong>Preparando sua conta</strong>
      </div>
      <StatusBar tone={phase === "splash" ? "light" : "dark"} />
    </div>
  );
}

/** As quatro etapas das missões */
export function Segments({ done }: { done: number }) {
  return (
    <span className="jySegments" role="img" aria-label={`${done} de 4 etapas concluídas`}>
      {[0, 1, 2, 3].map((i) => (
        <i key={i} className={i < done ? "isDone" : ""} />
      ))}
    </span>
  );
}
