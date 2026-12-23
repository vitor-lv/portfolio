import { useRef, useState } from "react";
import Travel, { type TravelHandle, type TravelView } from "../../demos/travel/Travel";
import { at, delay } from "../digitalScale/shared";
import { DeckInteractive } from "../Deck";
import { Head, useText } from "./slides";

/*
 * Protótipo navegável com o texto de apoio ao lado. O texto acompanha a tela aberta: troca o capítulo
 * (Anticipate, Enchant, Care) e acende a decisão que aquela tela mostra.
 */

type Chapter = "anticipate" | "enchant" | "care";
/** `items`: decisões do capítulo em foco. `moment`: posição em moments.items, a trilha de baixo */
type Note = { chapter: Chapter; items: number[]; moment: number };

const NOTES: Record<TravelView, Note> = {
  home: { chapter: "anticipate", items: [0], moment: 0 },
  destinations: { chapter: "anticipate", items: [1, 2], moment: 1 },
  "disney-mickey": { chapter: "enchant", items: [0], moment: 2 },
  "disney-video": { chapter: "enchant", items: [1], moment: 2 },
  "disney-page": { chapter: "enchant", items: [2], moment: 2 },
  concierge: { chapter: "care", items: [0], moment: 3 },
  chat: { chapter: "care", items: [0], moment: 3 },
  "chat-link": { chapter: "care", items: [0], moment: 3 },
  decolar: { chapter: "care", items: [0], moment: 3 },
  flights: { chapter: "care", items: [0], moment: 3 },
  "chat-insurance": { chapter: "care", items: [1], moment: 3 },
  planning: { chapter: "care", items: [1], moment: 4 },
  "chat-checklist": { chapter: "care", items: [1], moment: 4 },
  "chat-car": { chapter: "care", items: [1], moment: 4 },
  "chat-ready": { chapter: "care", items: [1], moment: 4 },
  enjoy: { chapter: "care", items: [1], moment: 5 },
  trip: { chapter: "care", items: [2], moment: 5 },
  vip: { chapter: "care", items: [2], moment: 5 },
};

/** Para onde cada momento da trilha leva, na ordem de moments.items */
const JUMPS = ["home", "destinations", "disney", "chat", "planning", "vip"] as const;

export function Prototype() {
  const text = useText();
  const phone = useRef<TravelHandle>(null);
  const [view, setView] = useState<TravelView>("home");
  const { chapter, items, moment } = NOTES[view];
  const t = text[chapter];

  return (
    <>
      <div className="bbSlide bbProto">
        {/* A key remonta o texto a cada capítulo: a animação de entrada roda de novo */}
        <div key={chapter} className="bbChapter" aria-live="polite">
          <Head title={t.title} lead={t.lead} />
          <div className="bbItems" style={at(98, 330, { w: 620 })}>
            {t.items.map((item, i) => (
              <div key={item.title} className="dk dkRise" style={delay(200 + i * 110)}>
                <div className={`bbDecision${items.includes(i) ? " isOn" : ""}`}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <DeckInteractive className="bbTrail dk dkFade" style={at(98, 908, { w: 900, d: 700 })}>
          {JUMPS.map((stop, i) => (
            <button key={stop} type="button" aria-current={i === moment ? "step" : undefined} onClick={() => phone.current?.goTo(stop)}>
              {text.moments.items[i]?.title}
            </button>
          ))}
        </DeckInteractive>
      </div>

      {/* Fora do .bbSlide: os estilos de texto do slide não podem alcançar o app */}
      <DeckInteractive className="bbProtoPhone dk dkRise" style={at(1240, 62, { d: 300, dur: 1400 })}>
        <Travel ref={phone} scale={1.3} onView={setView} />
      </DeckInteractive>
    </>
  );
}
