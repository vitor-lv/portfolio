import { useMemo, type ReactNode } from "react";
import Deck, { type DeckSlide } from "../Deck";
import type { DeckText } from "./content";
import { TextContext } from "./shared";
import { AboutMe } from "./slidesAbout";
import { Breaks, Cover, Investigation, Paradox, Result, Role } from "./slidesContext";
import { BuilderDigital, BuilderHuman } from "./slidesBuilder";
import { DesignDefinitions, Learning, Prototype, Research, Screens, Thanks } from "./slidesSolution";
import "./DigitalScaleDeck.css";

/*
 * Apresentação do case Digital Scale (Figma Slides, boards de 1920×1080): os slides ativos do Figma
 * mais o protótipo navegável, que só existe aqui. O "From design to delivery" (Delivery, em slidesSolution.tsx) está fora da ordem.
 * O texto não fica no código: chega pela API depois da senha (private/cases.json → "digital-scale").
 */

/** Ordem dos slides; o rótulo (leitor de tela) vem do texto */
function makeSlides(t: DeckText): DeckSlide[] {
  return [
    { key: "about", label: t.about.title, Slide: AboutMe },
    { key: "cover", label: `${t.cover.title} · ${t.cover.subtitle}`, Slide: Cover, enterFrom: { key: "about", name: "warp", ms: 1300 } },
    { key: "paradox", label: t.paradox.title, Slide: Paradox },
    { key: "role", label: t.role.title, Slide: Role },
    { key: "investigation", label: t.investigation.title, Slide: Investigation },
    { key: "breaks", label: t.breaks.title, Slide: Breaks },
    { key: "builder", label: t.builder.human.title, Slide: BuilderHuman },
    { key: "builder-digital", label: t.builder.digital.title, Slide: BuilderDigital },
    { key: "design", label: t.design.title, Slide: DesignDefinitions, light: true },
    { key: "screens", label: t.screens.label, Slide: Screens, light: true },
    { key: "prototype", label: t.prototype.title, Slide: Prototype, light: true },
    { key: "research", label: t.research.title, Slide: Research },
    { key: "result", label: t.result.title, Slide: Result },
    { key: "learning", label: t.learning.title, Slide: Learning },
    { key: "thanks", label: t.thanks, Slide: Thanks },
  ];
}

/** `corner`: o logo que volta para o site (fica no lugar do logo dos boards) */
export default function DigitalScaleDeck({ text, corner }: { text: DeckText; corner?: ReactNode }) {
  const slides = useMemo(() => makeSlides(text), [text]);
  return (
    <TextContext.Provider value={text}>
      <Deck slides={slides} label={`${text.cover.title} presentation`} corner={corner} />
    </TextContext.Provider>
  );
}
