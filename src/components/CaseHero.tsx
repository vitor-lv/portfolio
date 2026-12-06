import { useLayoutEffect, useRef, type ReactNode } from "react";
import { titleLines, type CaseItem } from "../data/casesStorage";
import { pageZoom } from "../pageZoom";
import "./CaseHero.css";

/** Topo da página do case. Também é a prévia do CMS, para os dois ficarem sempre iguais. */
type Props = {
  project: CaseItem;
  preview?: boolean;
  /** Sem acesso: desfoca a imagem */
  locked?: boolean;
  /** Entrada animada: a imagem nasce no topo, desce e o texto surge */
  enter?: boolean;
  /** Formulário de senha, abaixo das tags */
  children?: ReactNode;
};

export default function CaseHero({ project, preview, locked, enter, children }: Props) {
  const textRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const text = textRef.current;
    const media = mediaRef.current;
    if (!enter || !text || !media) return;
    const shift = (media.getBoundingClientRect().top - text.getBoundingClientRect().top) / pageZoom();
    const animations = [
      media.animate([{ transform: `translateY(${-shift}px)` }, { transform: "none" }], {
        duration: 750,
        delay: 320, // pega o embalo do fim da expansão do card
        easing: "cubic-bezier(0.45, 0, 0.15, 1)",
        fill: "backwards",
      }),
      ...[...text.children].map((el, i) =>
        el.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], {
          duration: 550,
          delay: 560 + i * 60,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        })
      ),
    ];
    return () => animations.forEach((a) => a.cancel());
  }, [enter]);

  const Title = preview ? "p" : "h1";
  return (
    <div className={`caseHero ${locked ? "caseHero--locked" : ""}`}>
      <header className="caseHeroText" ref={textRef}>
        <span className="caseHeroYear">{project.year}</span>
        <Title className="caseHeroTitle">
          {titleLines(project).map((line, i) => (
            <span key={i}>{line} </span>
          ))}
        </Title>
        <p className="caseHeroDescription">{project.description}</p>
        <div className="caseHeroTags">
          {project.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
        {children}
      </header>
      <div className="caseHeroMedia" ref={mediaRef}>
        {project.heroImage && <img key={project.heroImage} src={project.heroImage} alt="" decoding="sync" />}
      </div>
    </div>
  );
}
