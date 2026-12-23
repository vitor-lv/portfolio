import { useCallback, useEffect, useRef, useState } from "react";
import SecurityKit from "../security/SecurityKit";
import { Login, Password, Start, Welcome } from "./Access";
import { Home, Products } from "./Home";
import { Intro, Missions, Success } from "./Missions";
import { Machine } from "./Machine";
import { Phone } from "./Phone";
import { StatusBar } from "./ui";
import { PATH, useLater, useScreens, type Layer, type ScreenId } from "./nav";
import "./Journey.css";
import "./Pages.css";

/**
 * Jornada PJ (Figma: Portfolio-WEB › Prot): da abertura do app à primeira missão.
 * Boas-vindas → CPF → senha → bem-vindo → Kit Segurança (3 etapas) → produtos → home → missões → Pix ou maquininha.
 */

const SCREENS: { id: ScreenId; name: string; tip: string }[] = [
  { id: "welcome", name: "Boas-vindas", tip: "Toque em “Acessar”. O iToken também responde." },
  { id: "cpf", name: "CPF", tip: "O CPF entra sozinho. Se quiser, apague e digite outro." },
  { id: "password", name: "Senha", tip: "A senha entra sozinha. Se quiser, toque no teclado e digite." },
  { id: "start", name: "Bem-vindo", tip: "Toque em “Continuar”. O check da ilustração também responde." },
  { id: "security", name: "Kit Segurança", tip: "Ative ou pule cada item." },
  { id: "products", name: "Produtos", tip: "Marque o que quiser e confirme." },
  { id: "home", name: "Home", tip: "Role e toque em “Prepare sua conta”." },
  { id: "intro", name: "Prepare sua conta", tip: "Ache os 4 pares e ganhe 10 passos, ou toque em “Começar”." },
  { id: "missions", name: "Missões", tip: "Toque no card do Pix. A Laranjinha está mais abaixo." },
  { id: "machine", name: "Maquininha", tip: "Troque entre vendas físicas e online." },
  { id: "success", name: "Missão realizada", tip: "Toque na moeda para comemorar de novo." },
];

type Props = {
  /** Só a tela, dentro do celular de outro protótipo */
  bare?: boolean;
  /** O que faz o "Não sou cliente" */
  onNotClient?: () => void;
  /** Avisa a tela aberta (já no começo da troca) */
  onScreen?: (id: ScreenId) => void;
};

export default function Journey({ bare, onNotClient, onScreen }: Props) {
  const screen = useRef<HTMLDivElement>(null);
  const { layers, nav, jump } = useScreens<ScreenId>("welcome", PATH, screen);
  const [done, setDone] = useState(0); // missões concluídas
  const [rewarded, setRewarded] = useState(false); // passos do jogo da memória já ganhos
  const onReward = useCallback(() => setRewarded(true), []);
  const later = useLater();
  const top = layers[layers.length - 1];
  const staying = layers.filter((l) => l.state !== "leave");
  const current = (staying[staying.length - 1] ?? top).id;

  useEffect(() => onScreen?.(current), [current, onScreen]);

  const finishPix = () => {
    nav.back();
    later(() => setDone(1), 620); // a etapa enche com a lista já à vista
  };

  const render = (l: Layer, active: boolean) => {
    switch (l.id) {
      case "welcome":
        return <Welcome nav={nav} onNotClient={onNotClient} />;
      case "cpf":
        return <Login nav={nav} active={active} />;
      case "password":
        return <Password nav={nav} active={active} />;
      case "start":
        return <Start nav={nav} />;
      case "security":
        return (
          <div>
            <SecurityKit flow={{ total: 4, onDone: () => nav.go("products", { kind: "slide", clear: true }) }} />
            <StatusBar />
          </div>
        );
      case "products":
        return <Products nav={nav} />;
      case "home":
        return <Home nav={nav} done={done} />;
      case "intro":
        return <Intro nav={nav} active={active} rewarded={rewarded} onReward={onReward} />;
      case "missions":
        return <Missions nav={nav} done={done} />;
      case "machine":
        return <Machine nav={nav} />;
      case "success":
        return <Success active={active} onNext={finishPix} />;
    }
  };

  const goTo = (id: ScreenId) => {
    if (id !== "missions" && id !== "home") setDone(0);
    if (id === "intro") setRewarded(false); // pular direto para o jogo recomeça a demonstração
    jump(id);
  };

  return <Phone screen={screen} layers={layers} render={render} screens={SCREENS} current={top.id} onJump={goTo} bare={bare} />;
}
