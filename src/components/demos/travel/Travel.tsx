import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Phone } from "../journey/Phone";
import { useScreens, type Layer } from "../journey/nav";
import { Home } from "./Home";
import { Destinations } from "./Destinations";
import { Disney, type DisneyPart } from "./Disney";
import { Concierge } from "./Concierge";
import { Chat, type Talk } from "./Chat";
import { Decolar, Flights } from "./Flights";
import { Enjoy } from "./Enjoy";
import { Vip } from "./Vip";
import type { ScreenId } from "./nav";
import "../journey/Journey.css";
import "../journey/Pages.css";
import "./Travel.css";
import "./Chat.css";

/**
 * Itaú Travel Experience (Figma: Portfolio-WEB › Prot 2): da home do app à viagem pronta.
 * Home → destinos → Mickey → vídeo e página da Disney → concierge → conversa → voos na Decolar →
 * volta à conversa; daí, voltar cria o card da viagem na home, e o card retoma a conversa (seguro, checklist, carro, tudo confirmado) → Enjoy your trip →
 * home com a viagem marcada → sala VIP do aeroporto.
 */

/** Telas que ficam embaixo quando se pula direto para uma */
const PATH: Record<ScreenId, ScreenId[]> = {
  home: ["home"],
  destinations: ["home", "destinations"],
  disney: ["home", "destinations", "disney"],
  concierge: ["home", "destinations", "disney", "concierge"],
  chat: ["home", "chat"],
  decolar: ["home", "chat", "decolar"],
  flights: ["home", "chat", "flights"],
  enjoy: ["home", "chat", "enjoy"],
  planning: ["planning"],
  trip: ["trip"],
  vip: ["trip", "vip"],
};

type Stop = { id: StopId; screen: ScreenId; beat?: number; name: string; tip: string };

type StopId =
  | Exclude<ScreenId, "chat">
  | "chat"
  | "chat-link"
  | "chat-insurance"
  | "chat-checklist"
  | "chat-car"
  | "chat-ready";
/** O que está à vista: a parada do fluxo; a Disney se divide em três partes */
export type TravelView = Exclude<StopId, "disney"> | `disney-${DisneyPart}`;
export type TravelHandle = { goTo: (id: StopId) => void };

/** `beat`: em que ponto da conversa a parada cai (ver Chat.tsx) */
const STOPS: Stop[] = [
  { id: "home", screen: "home", name: "Home", tip: "Toque em “Conhecer Destinos”." },
  { id: "destinations", screen: "destinations", name: "Destinos", tip: "Toque em Disney." },
  { id: "disney", screen: "disney", name: "Disney Experience", tip: "Toque em “Quero saber mais” ou role a tela." },
  { id: "concierge", screen: "concierge", name: "Concierge", tip: "Role e toque em qualquer vantagem para falar com a Luiza." },
  { id: "chat", screen: "chat", beat: 0, name: "Conversa", tip: "Toque em “passagens aéreas”." },
  { id: "chat-link", screen: "chat", beat: 1, name: "Passagens", tip: "Toque em “ver passagens aéreas”." },
  { id: "decolar", screen: "decolar", beat: 1, name: "Decolar", tip: "Abrindo a Decolar by Personnalité." },
  { id: "flights", screen: "flights", beat: 1, name: "Voos", tip: "Escolha um dos voos." },
  { id: "chat-insurance", screen: "chat", beat: 2, name: "Seguro viagem", tip: "Volte para ver o card nascer na home, ou toque no seguro viagem." },
  { id: "planning", screen: "planning", beat: 2, name: "Home com 1 de 5", tip: "O card da viagem entra na home. Toque nele para retomar a conversa." },
  { id: "chat-checklist", screen: "chat", beat: 3, name: "Checklist", tip: "Toque em “aluguel de veículo”." },
  { id: "chat-car", screen: "chat", beat: 4, name: "Carro", tip: "Toque no card da Alamo." },
  { id: "chat-ready", screen: "chat", beat: 5, name: "Tudo confirmado", tip: "Toque em “Tudo confirmado”." },
  { id: "enjoy", screen: "enjoy", beat: 5, name: "Enjoy your trip", tip: "Toque no Mickey para soltar mais fogos ou em “Ir para página inicial”." },
  { id: "trip", screen: "trip", beat: 5, name: "Home com a viagem", tip: "Fogos no card da viagem. No topo, toque em “Ver opções”." },
  { id: "vip", screen: "vip", beat: 5, name: "Sala VIP", tip: "Role para ver o que aproveitar antes do voo." },
];

const START: Talk = { beat: 0, phase: "typing" };

type Props = {
  /** Fixa o tamanho do celular e some com a legenda (dentro de um slide) */
  scale?: number;
  /** Avisa a cada mudança do que está à vista */
  onView?: (view: TravelView) => void;
};

const Travel = forwardRef<TravelHandle, Props>(function Travel({ scale, onView }, ref) {
  const screen = useRef<HTMLDivElement>(null);
  const { layers, nav, jump } = useScreens<ScreenId>("home", PATH, screen);
  const [talk, setTalk] = useState<Talk>(START);
  const top = layers[layers.length - 1].id;
  const [part, setPart] = useState<DisneyPart>("mickey");

  const next = useCallback((beat: number) => setTalk((t) => (t.beat === beat - 1 ? { beat, phase: "typing" } : t)), []);

  // Itens já resolvidos no checklist da conversa
  const done = talk.beat < 2 ? 0 : talk.beat === 2 ? 1 : talk.beat < 5 ? 2 : 4;

  // Com as passagens resolvidas, sair da conversa leva à home, que ganha o card da viagem
  const leaveChat = () => {
    const below = layers[layers.length - 2]?.id;
    if (done && below !== "planning" && below !== "trip") nav.backTo("planning");
    else nav.back();
  };

  const render = (l: Layer<ScreenId>, active: boolean) => {
    switch (l.id) {
      case "home":
        return <Home nav={nav} />;
      case "destinations":
        return <Destinations nav={nav} />;
      case "disney":
        return <Disney nav={nav} state={l.state} origin={l.origin} onPart={setPart} />;
      case "concierge":
        return <Concierge nav={nav} state={l.state} origin={l.origin} />;
      case "chat":
        return <Chat nav={nav} onBack={leaveChat} active={active} talk={talk} setTalk={setTalk} next={next} />;
      case "decolar":
        return <Decolar nav={nav} active={active} />;
      case "flights":
        return (
          <Flights
            nav={nav}
            onBook={() => {
              next(2);
              nav.back();
            }}
          />
        );
      case "enjoy":
        return <Enjoy onHome={() => nav.go("trip", { kind: "fade", clear: true })} />;
      case "trip":
        return <Home nav={nav} trip={{ mode: top === "trip" ? "party" : undefined, done: 5, days: 23, active }} />;
      case "planning":
        return <Home nav={nav} trip={{ mode: "add", done, days: 90, active }} />;
      case "vip":
        return <Vip nav={nav} />;
    }
  };

  const goTo = (id: StopId) => {
    const stop = STOPS.find((s) => s.id === id);
    if (!stop) return;
    // Na conversa, a parada escreve a mensagem na hora; nas telas por cima dela, já está escrita
    setTalk({ beat: stop.beat ?? 0, phase: stop.screen === "chat" || !stop.beat ? "typing" : "full" });
    jump(stop.screen);
  };

  const stopOf = (id: ScreenId) => STOPS.find((s) => s.screen === id && (id !== "chat" || s.beat === talk.beat)) ?? STOPS[0];
  const current = stopOf(top);

  // Quem está saindo já não conta: o aviso chega no toque, junto com a animação
  const seen = stopOf([...layers].reverse().find((l) => l.state !== "leave")?.id ?? top).id;
  const view: TravelView = seen === "disney" ? `disney-${part}` : seen;
  useEffect(() => onView?.(view), [view, onView]);
  useImperativeHandle(ref, () => ({ goTo }));

  return <Phone screen={screen} layers={layers} render={render} screens={STOPS} current={current.id} onJump={goTo} fixedScale={scale} />;
});

export default Travel;
