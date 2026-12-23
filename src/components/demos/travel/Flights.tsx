import { useEffect, useState } from "react";
import logo from "./assets/dc-logo.svg";
import by from "./assets/dc-personnalite.svg";
import list from "./assets/fl-tela.jpg";
import bag from "./assets/fl-mala.svg";
import brand from "./assets/fl-marca.svg";
import { Glyph } from "../journey/ui";
import { useLater } from "../journey/nav";
import { Page } from "./ui";
import type { TravelNav } from "./nav";

/** 6 · Abertura da Decolar by Personnalité (Figma: pix 28). Segue sozinha para os voos */
export function Decolar({ nav, active }: { nav: TravelNav; active: boolean }) {
  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => nav.go("flights", { kind: "fade", replace: true }), 1500);
    return () => clearTimeout(t);
    // `nav` muda a cada render; a espera não pode recomeçar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  return (
    <Page className="dc" tone="light">
      <img className="dcLogo" src={logo} alt="Decolar" />
      <span className="dcBy">
        BY
        <img src={by} alt="Personnalité" />
      </span>
    </Page>
  );
}

const FLIGHTS = [
  { id: "manha", label: "Voo das 08:45, direto, R$ 59.263 para 4 pessoas", top: 255, height: 260 },
  { id: "meio-dia", label: "Voo das 11:40, direto, preço exclusivo Personnalité", top: 534, height: 259 },
];

/**
 * 7 · Voos (Figma: Frame 6576). A lista é uma captura da Decolar com os retoques do Figma por cima;
 * os cards são áreas tocáveis sobre a imagem.
 */
export function Flights({ nav, onBook }: { nav: TravelNav; onBook: () => void }) {
  const [picked, setPicked] = useState("");
  const later = useLater();
  const pick = (id: string) => {
    if (picked) return;
    setPicked(id);
    later(onBook, 1100);
  };
  return (
    <Page className="fl">
      <img className="flList" src={list} alt="Voos de São Paulo para Orlando, de 3 a 17 de julho, para 4 pessoas" />
      <i className="flPatch flPatch--status" />
      <i className="flPatch flPatch--strip" />
      <i className="flPatch flPatch--bag" />
      <i className="flPatch flPatch--bag flPatch--bag2" />
      <img className="flBag" src={bag} alt="" />
      <img className="flBag flBag--2" src={bag} alt="" />
      <i className="flPatch flPatch--chat" />
      <i className="flPatch flPatch--price" />
      <p className="flNote">
        <img src={brand} alt="" />
        Os preços mostrados nessa página são exclusivos
        <br />
        para você que é cliente Personnalité.
      </p>
      <button type="button" className="flBack" aria-label="Voltar" onClick={nav.back} />
      {FLIGHTS.map((f) => (
        <button
          key={f.id}
          type="button"
          className={`flCard${picked === f.id ? " isOn" : ""}${picked && picked !== f.id ? " isOff" : ""}`}
          style={{ top: f.top, height: f.height }}
          aria-label={f.label}
          aria-pressed={picked === f.id}
          onClick={() => pick(f.id)}
        >
          <span>
            <Glyph name="check" size={18} />
          </span>
        </button>
      ))}
    </Page>
  );
}
