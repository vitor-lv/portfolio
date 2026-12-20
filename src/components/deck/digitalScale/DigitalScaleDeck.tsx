import { useMemo, type ReactNode } from "react";
import Deck, { type DeckSlide, type SlideProps } from "../Deck";
import type { DeckText } from "./content";
import { TextContext } from "./shared";
import { AboutMe } from "./slidesAbout";
import { Cover, JourneyAfter, JourneyBefore, Problem, Process, Role } from "./slidesContext";
import { BuilderDigital, BuilderHuman, ChapterTitle, Focus } from "./slidesFindings";
import { DesignDefinitions, Learning, Prototype, Research, Screens, Thanks } from "./slidesSolution";
import "./DigitalScaleDeck.css";

/*
 * Apresentação do case Digital Scale (Figma Slides, boards de 1920×1080).
 * Fora do deck original: 17 e 18 (sistema da agência) e
 * 20 a 24 (telas), que deram lugar ao protótipo navegável.
 * O texto não fica no código: chega pela API depois da senha (private/cases.json → "digital-scale").
 */

const ObstacleTitle = () => <ChapterTitle chapter="obstacle" color="#ff5600" />;
const AccessTitle = () => <ChapterTitle chapter="access" color="#ffa100" />;
const PixTitle = () => <ChapterTitle chapter="pix" color="#8a38f5" />;
const BuilderTitle = () => (
  <ChapterTitle chapter="builder" color="#7a89b0" layout={{ labelTop: 457, titleTop: 501, titleSize: 49, subTop: 570, subSize: 34 }} />
);

const Obstacle = ({ active }: SlideProps) => (
  <Focus
    active={active}
    chapter="obstacle"
    theme={{ color: "#ff5600", gradient: ["#ff5600", "#ff8f56"], unitColor: "#ff8446", pctColor: "rgba(254, 87, 2, 0.5)" }}
  />
);
const Access = ({ active }: SlideProps) => (
  <Focus
    active={active}
    chapter="access"
    theme={{ color: "#ffa100", gradient: ["#ffa100", "#ffcb72"], unitColor: "#ffc664", unitBig: true, pctColor: "rgba(255, 162, 3, 0.5)" }}
  />
);
const Pix = ({ active }: SlideProps) => (
  <Focus active={active} chapter="pix" theme={{ color: "#8a38f5", gradient: ["#8a38f5", "#d3b1ff"], unitColor: "#d3b1ff" }} />
);

/** Ordem dos slides; o rótulo (leitor de tela) vem do texto */
function makeSlides(t: DeckText): DeckSlide[] {
  return [
    { key: "about", label: t.about.title, Slide: AboutMe },
    { key: "cover", label: `${t.cover.title} · ${t.cover.subtitle}`, Slide: Cover, enterFrom: { key: "about", name: "warp", ms: 1300 } },
    { key: "problem", label: t.problem.title, Slide: Problem },
    { key: "role", label: t.role.title, Slide: Role },
    { key: "journey", label: t.journey.title, Slide: JourneyBefore },
    { key: "process", label: t.process.title, Slide: Process },
    { key: "obstacle-title", label: t.chapters.obstacle.title, Slide: ObstacleTitle },
    { key: "obstacle", label: t.focus.obstacle.text, Slide: Obstacle, morphFrom: "obstacle-title" },
    { key: "access-title", label: t.chapters.access.title, Slide: AccessTitle },
    { key: "access", label: t.focus.access.text, Slide: Access, morphFrom: "access-title" },
    { key: "pix-title", label: t.chapters.pix.title, Slide: PixTitle },
    { key: "pix", label: t.focus.pix.text, Slide: Pix, morphFrom: "pix-title" },
    { key: "builder-title", label: t.chapters.builder.title, Slide: BuilderTitle },
    { key: "builder", label: t.builder.human.title, Slide: BuilderHuman },
    { key: "builder-digital", label: t.builder.digital.title, Slide: BuilderDigital },
    { key: "design", label: t.design.title, Slide: DesignDefinitions, light: true },
    { key: "screens", label: t.screens.label, Slide: Screens, light: true },
    { key: "prototype", label: t.prototype.title, Slide: Prototype, light: true },
    { key: "research", label: t.research.title, Slide: Research },
    { key: "journey-after", label: t.journey.after.statsLabel, Slide: JourneyAfter },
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
