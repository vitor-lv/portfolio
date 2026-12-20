import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loadCasesForSite } from "../data/casesStorage";
import { arrived, getReturning, openCase, openPresentation, PRESENTATIONS } from "../data/caseTransition";
import "../components/CaseTransition.css";
import InteractiveBackground from "../InteractiveBackground";

const SCROLL_RANGE = 680;
const SCALE_END = 0.62;
const FADE_END = 0.5;
const TRANSLATE_Y = 48;

const HERO_LINE2_SENTENCES = [
  "Over a decade designing and scaling financial experiences",
  "Designed with obsession for craft",
  "Built with AI, refined by human design",
  "Powered by AI — otherwise this would’ve taken 829839 hours",
];

export default function Home() {
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLAnchorElement>(null);
  const workSectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  // Telas do carrossel (posições em que ele para) e a que está à vista
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const navigate = useNavigate();
  const [back] = useState(getReturning);
  const [workVisible, setWorkVisible] = useState(!!back);
  const [line2Index, setLine2Index] = useState(0);
  const [cases, setCases] = useState(loadCasesForSite);
  useEffect(() => {
    const onFocus = () => setCases(loadCasesForSite());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  // Vindo de um case: volta para o ponto exato da home
  useLayoutEffect(() => {
    if (back) {
      const y = back.scrollY >= 0 ? back.scrollY : (workSectionRef.current?.offsetTop ?? 0) - 100;
      window.scrollTo({ top: y, behavior: "instant" });
    }
    // Card fora da vista no carrossel: rola até ele antes da volta
    const track = trackRef.current;
    const card = back && track?.querySelector<HTMLElement>(`[href="/case/${back.slug}"]`);
    if (track && card) track.scrollLeft = card.offsetLeft - track.clientWidth + card.offsetWidth;
    arrived();
  }, [back]);

  // Largura de um passo do carrossel: um card mais o espaço entre eles
  const stepOf = (track: HTMLElement) => {
    const card = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card ? card.offsetWidth + gap : track.clientWidth;
  };

  // Setas e bolinhas: cada seta só aparece se ainda há cards daquele lado
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const step = stepOf(track);
      const total = max > 4 ? Math.round(max / step) + 1 : 1;
      setCanPrev(track.scrollLeft > 4);
      setCanNext(track.scrollLeft < max - 4);
      setPages(total);
      // No fim a última tela pode ser mais curta que um passo: conta como a última
      setPage(track.scrollLeft >= max - 4 ? total - 1 : Math.min(total - 1, Math.round(track.scrollLeft / step)));
    };
    update();
    track.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(track);
    return () => {
      track.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [cases]);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * stepOf(track), behavior: "smooth" });
  };

  const slide = (dir: 1 | -1) => goTo(page + dir);

  const line2Sentence = HERO_LINE2_SENTENCES[line2Index];
  const line2Delays = useRef<number[]>([]);
  if (line2Delays.current.length !== line2Sentence.length) {
    line2Delays.current = Array.from({ length: line2Sentence.length }, () => Math.random() * 0.55);
  }

  useEffect(() => {
    const id = setInterval(() => {
      setLine2Index((i) => (i + 1) % HERO_LINE2_SENTENCES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const work = workSectionRef.current;
    if (!work) return;
    const ob = new IntersectionObserver(
      ([e]) => setWorkVisible(e.isIntersecting),
      { threshold: 0.15, rootMargin: "-80px 0px 0px 0px" }
    );
    ob.observe(work);
    return () => ob.disconnect();
  }, []);

  useEffect(() => {
    const heroInner = heroInnerRef.current;
    const scrollIndicator = scrollIndicatorRef.current;

    const onScroll = () => {
      const y = window.scrollY;
      const progress = Math.min(y / SCROLL_RANGE, 1);
      const scale = 1 - progress * (1 - SCALE_END);
      const opacity = 1 - progress * (1 - FADE_END);
      const translateY = -progress * TRANSLATE_Y;

      if (heroInner) {
        heroInner.style.transform = `translateY(${translateY}px) scale(${scale})`;
        heroInner.style.opacity = String(opacity);
      }
      if (scrollIndicator) {
        scrollIndicator.style.opacity = String(1 - progress);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <InteractiveBackground />

      <section className="hero heroRef heroRefCinematic">
        <div className="heroRefInner" ref={heroInnerRef}>
          <div className="heroRefText">
            <p className="heroRefLine1">Hello, I'm Vitor LV</p>
            <h1 className="heroRefTitle">Lead Designer</h1>
            <p className="heroRefLine2" key={line2Index} aria-live="polite">
              {line2Sentence.split("").map((char, i) => (
                <span
                  key={`${line2Index}-${i}`}
                  className="heroRefLine2Char"
                  style={{ animationDelay: `${line2Delays.current[i]}s` }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </p>
            <div className="heroRefLogos">
              <img src="/logos-companies.svg" alt="Companies" className="heroRefLogosImg" />
            </div>
          </div>
        </div>

        <a
          ref={scrollIndicatorRef}
          href="#work"
          className="heroScrollIndicator"
          aria-label="Scroll to see more content"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </a>
      </section>

      <section id="work" ref={workSectionRef} className={`section sectionWork ${workVisible ? "sectionWork--visible" : ""}`}>
        <div className="sectionTitle">
          <h2>Selected Work</h2>
          <p>4 projects that represent my craft and product thinking.</p>
        </div>

        <div className="workCarousel">
        <div className="workTrack" ref={trackRef} role="region" aria-roledescription="carousel" aria-label="Selected work">
          {cases.map((item) => {
            const slug = item.slug;
            const cardContent = (
              <>
                <div className="workCardMedia">
                  {item.image && <img src={item.image} alt="" decoding="sync" />}
                </div>
                <div className="workCardBody">
                  <div className="workCardHeader">
                    <h3>{item.title}</h3>
                    <span className="year">{item.year}</span>
                  </div>
                  <p>{item.description}</p>
                  <div className="tags">
                    {item.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            );
            return slug ? (
              <Link key={item.title} to={`/case/${slug}`} className="card cardLink workCard" data-cursor="grow" data-morph={back?.slug === slug ? "" : undefined} onClick={(e) => (PRESENTATIONS.includes(slug) ? openPresentation : openCase)(e, slug, navigate)}>
                {cardContent}
              </Link>
            ) : (
              <article key={item.title} className="card workCard">
                {cardContent}
              </article>
            );
          })}
        </div>
          <button type="button" className="workArrow workArrow--prev" data-show={canPrev || undefined} tabIndex={canPrev ? 0 : -1} aria-label="Previous projects" onClick={() => slide(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button type="button" className="workArrow workArrow--next" data-show={canNext || undefined} tabIndex={canNext ? 0 : -1} aria-label="More projects" onClick={() => slide(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
        {pages > 1 && (
          <div className="workDots" role="group" aria-label="Project pages">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                className="workDot"
                aria-label={`Page ${i + 1} of ${pages}`}
                aria-current={i === page || undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
