import { useMemo, type ReactNode } from "react";
import Deck, { type DeckSlide } from "../Deck";
import type { BeyondText } from "./content";
import { Prototype } from "./Prototype";
import { Bet, BeyondContext, Cover, Provocation, Thanks, Value } from "./slides";
import "./BeyondBankingDeck.css";

/**
 * Apresentação do case Beyond Banking (Figma Portfolio-WEB, página "Beyond Banking", boards de 1920×1080).
 * Os boards 4 a 7 (One Family, Anticipate, Enchant e Care) viraram um slide só, com o protótipo navegável no lugar dos prints; o 8 (Craft Up Close) ficou de fora.
 */
function makeSlides(t: BeyondText): DeckSlide[] {
  return [
    { key: "cover", label: `${t.cover.title} · ${t.cover.subtitle}`, Slide: Cover },
    { key: "provocation", label: t.provocation.line, Slide: Provocation, enterFrom: { key: "cover", name: "depart", ms: 1200 } },
    { key: "bet", label: t.bet.title, Slide: Bet },
    { key: "prototype", label: `${t.anticipate.title}, ${t.enchant.title}, ${t.care.title}`, Slide: Prototype },
    { key: "value", label: t.value.title, Slide: Value },
    { key: "thanks", label: t.thanks, Slide: Thanks },
  ];
}

export default function BeyondBankingDeck({ text, corner }: { text: BeyondText; corner?: ReactNode }) {
  const slides = useMemo(() => makeSlides(text), [text]);
  return (
    <BeyondContext.Provider value={text}>
      <Deck slides={slides} label={`${text.cover.title} presentation`} corner={corner} />
    </BeyondContext.Provider>
  );
}
