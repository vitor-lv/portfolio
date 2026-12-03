import { titleLines, type CaseItem } from "../data/casesStorage";
import "./CaseHero.css";

/** Topo da página do case. Também é a prévia do CMS, para os dois ficarem sempre iguais. */
export default function CaseHero({ project, preview }: { project: CaseItem; preview?: boolean }) {
  const Title = preview ? "p" : "h1";
  return (
    <div className="caseHero">
      <header className="caseHeroText">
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
      </header>
      <div className="caseHeroMedia">
        {project.heroImage && <img key={project.heroImage} src={project.heroImage} alt="" />}
      </div>
    </div>
  );
}
