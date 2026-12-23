import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import combo from "../opening/assets/machine.png";
import laranjinha from "./assets/laranjinha.png";
import link from "./assets/link.png";
import aluguel from "./assets/mq-aluguel.svg";
import b1 from "./assets/mq-b1.svg";
import b2 from "./assets/mq-b2.svg";
import b3 from "./assets/mq-b3.svg";
import b4 from "./assets/mq-b4.svg";
import receb from "./assets/lk-receb.svg";
import edit from "./assets/lk-edit.svg";
import l1 from "./assets/lk-b1.svg";
import l2 from "./assets/lk-b2.svg";
import l3 from "./assets/lk-b3.svg";
import { CountTo, Glyph, Primary, Rise, StatusBar, TapButton } from "./ui";
import type { Nav } from "./nav";

/**
 * 12 · Vendas físicas e 13 · Vendas online (Figma: Frame 2147216717 e 2147216716).
 * São uma tela só: a chave troca o produto no palco, o fundo escuro clareia e o conteúdo de baixo muda.
 */

type Mode = "fisicas" | "online";

function Benefit({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <Rise className="mqBenefit">
      <img src={icon} alt="" />
      <span>
        <strong>{title}</strong>
        {children}
      </span>
    </Rise>
  );
}

const RATES = {
  // 1 dia: valores do Figma. 30 dias: valores de exemplo, o Figma só traz a opção
  "1": [1.29, 3.09, 12.39],
  "30": [0.99, 2.69, 11.39],
};
const RATE_LABELS = ["Débito 1 dia útil", "Crédito a vista", "Crédito 12x"];
const percent = (n: number) => `${n.toFixed(2).replace(".", ",")}%`;

export function Machine({ nav }: { nav: Nav }) {
  const [mode, setMode] = useState<Mode>("fisicas");
  const [amount, setAmount] = useState(1);
  const [dir, setDir] = useState(1);
  const [days, setDays] = useState<"1" | "30">("1");
  const [scrolled, setScrolled] = useState(false);
  const swipe = useRef<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const toTop = useRef(false);

  useEffect(() => {
    if (toTop.current) scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
    toTop.current = false;
  }, [mode]);

  // Pelo card do fim da página: volta ao topo para a troca ser vista
  const switchFromEnd = (m: Mode) => {
    setMode(m);
    toTop.current = true;
  };

  const change = (by: number) => {
    setDir(by);
    setAmount((n) => Math.max(1, Math.min(9, n + by)));
  };

  // Arrastar o palco para o lado também troca o produto
  const endSwipe = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 36) setMode(dx < 0 ? "online" : "fisicas");
  };

  return (
    <div className="jyMachine" data-mode={mode}>
      <div className="jyZ360 mqScroll" ref={scroller} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 50)}>
        <div className="mqHero" onPointerDown={(e) => (swipe.current = e.clientX)} onPointerUp={endSwipe} onPointerCancel={() => (swipe.current = null)}>
          <i className="mqLight" aria-hidden />
          <h3 aria-hidden={mode !== "fisicas"} className="mqTitle mqTitle--fisicas">
            Contrate a maquininha, ganhe
            <br />o Link de Pagamento Rede
          </h3>
          <h3 aria-hidden={mode !== "online"} className="mqTitle mqTitle--online">
            Link de Pagamento Rede
            <br />
            pra vender de qualquer lugar
          </h3>
          <img className="mqCombo" src={combo} alt="" draggable={false} />
          <img className="mqSide" src={laranjinha} alt="" draggable={false} />
          <img className="mqLink" src={link} alt="" draggable={false} />
          <div className="mqSwitch">
            <i aria-hidden />
            <button type="button" aria-pressed={mode === "fisicas"} onClick={() => setMode("fisicas")}>
              Vendas físicas
            </button>
            <button type="button" aria-pressed={mode === "online"} onClick={() => setMode("online")}>
              Vendas online
            </button>
          </div>
        </div>

        {mode === "fisicas" ? (
          <div className="mqPanel" key="fisicas">
            <div className="mqRent">
              <h4>
                <img src={aluguel} alt="" /> Aluguel Zero
              </h4>
              <p>
                Fature a partir de 7 mil reais por mês pra zerar
                <br />o aluguel da maquininha.
              </p>
              <div className="mqStage">
                <span className="mqStack">
                  {[2, 1, 0].map((i) => (
                    <img key={i} src={laranjinha} alt="" className={i < amount ? "isOn" : ""} style={{ "--i": i } as CSSProperties} />
                  ))}
                </span>
                <span className="mqBuy">
                  <s>de R$ 59,00</s>
                  <span className="mxPrice">
                    por <b>0,00</b>
                  </span>
                  <span className="mqAsk">Quantas maquininhas?</span>
                  <span className="mqStepper">
                    <TapButton aria-label="Menos uma" disabled={amount === 1} onClick={() => change(-1)}>
                      –
                    </TapButton>
                    <span className="mqAmount" aria-live="polite">
                      <span key={amount} style={{ "--dir": dir } as CSSProperties}>
                        {String(amount).padStart(2, "0")}
                      </span>
                    </span>
                    <TapButton className="isPlus" aria-label="Mais uma" disabled={amount === 9} onClick={() => change(1)}>
                      +
                    </TapButton>
                  </span>
                </span>
              </div>
            </div>
            <div className="mqBenefits">
              <h4>Benefícios e vantagens</h4>
              <Benefit icon={b1} title="Mais opções de pagamento">
                Aceite diversas bandeiras e outras opções de pagamento, como aproximação ou Pix.
              </Benefit>
              <Benefit icon={b2} title="Link de Pagamento Rede">
                Venda por WhatsApp e redes sociais sem pagar mensalidade, apenas a taxa por transação negociada.
              </Benefit>
              <Benefit icon={b3} title="Relatório e gestão de vendas">
                Consulte, simule e antecipe suas vendas.
              </Benefit>
              <Benefit icon={b4} title="Suporte técnico 24 horas">
                Atendimento gratuito e rápido todos os dias da semana.
              </Benefit>
            </div>
            <div className="mqOther">
              <h4>Mais opções para seu negócio</h4>
              <TapButton className="mqOption" onClick={() => switchFromEnd("online")}>
                <img src={link} alt="" className="isPhone" />
                <span>
                  <strong>Vendas online</strong>
                  Link de Pagamento Rede por WhatsApp sem mensalidade
                </span>
                <Glyph name="next" />
              </TapButton>
            </div>
          </div>
        ) : (
          <div className="mqPanel" key="online">
            <div className="mqRates">
              <h4>
                <img src={receb} alt="" /> Recebimentos
                <span className="mqDays" data-days={days}>
                  <button type="button" aria-pressed={days === "1"} onClick={() => setDays("1")}>
                    1 dia
                  </button>
                  <button type="button" aria-pressed={days === "30"} onClick={() => setDays("30")}>
                    30 dias
                  </button>
                </span>
              </h4>
              <p>Simule o faturamento mensal nas maquininhas, quanto maior ele for, menores serão suas taxas.</p>
              <div className="mqRevenue">
                <strong>R$ 7.000,00</strong>
                <span>
                  <img src={edit} alt="" /> Alterar
                </span>
              </div>
              <small>Garanta o faturamento informado e continue com as melhores taxas e condições para sua empresa.</small>
              <ul>
                {RATE_LABELS.map((label, i) => (
                  <li key={label}>
                    <strong>
                      <CountTo from={0} to={RATES[days][i]} ms={700} format={percent} />
                    </strong>
                    {i === 0 && days === "30" ? "Débito 30 dias" : label}
                  </li>
                ))}
              </ul>
              <span className="mqLinkText">
                Mais parcelas e bandeiras <Glyph name="next" size={16} />
              </span>
            </div>
            <div className="mqBenefits">
              <h4>Benefícios e vantagens</h4>
              <Benefit icon={l1} title="Mensalidade zero">
                Crie quantos links quiser sem pagar mensalidade, apenas a taxa por transação negociada.
              </Benefit>
              <Benefit icon={l2} title="Um link, várias formas de pagar">
                Ofereça ao seu cliente a praticidade de pagar como preferir. Crédito à vista, parcelado em até 12x sem juros e Pix
              </Benefit>
              <Benefit icon={l3} title="Prevenção à fraude grátis">
                Antifraude integrado para reduzir riscos em suas vendas.
              </Benefit>
            </div>
            <div className="mqOther">
              <h4>Mais opções para seu negócio</h4>
              <TapButton className="mqOption" onClick={() => switchFromEnd("fisicas")}>
                <img src={combo} alt="" className="isCombo" />
                <span>
                  <strong>Vendas físicas e online</strong>
                  Maquininha e Link para alavancar suas vendas.
                </span>
                <Glyph name="next" />
              </TapButton>
            </div>
          </div>
        )}
      </div>
      <div className="jyZ360 mqFooter">
        <Primary key={mode} label={mode === "fisicas" ? "Ir para entrega" : "Seguir com Link de Pagamento"} />
      </div>
      <i className={`mqTop${scrolled ? " isOn" : ""}`} aria-hidden />
      <button type="button" className="jyBack" aria-label="Voltar" onClick={nav.back}>
        <Glyph name="back" />
      </button>
      <button type="button" className="jyClose" aria-label="Fechar" onClick={nav.back}>
        <Glyph name="close" />
      </button>
      <StatusBar tone={mode === "fisicas" ? "light" : "dark"} />
    </div>
  );
}
