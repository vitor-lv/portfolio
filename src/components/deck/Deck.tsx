import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import "./Deck.css";

export type SlideProps = { active: boolean };
export type DeckSlide = {
  key: string;
  label: string;
  Slide: ComponentType<SlideProps>;
  /** Slide de fundo claro: o logo do canto fica escuro */
  light?: boolean;
  /**
   * Chave do slide de título que vem antes: chegando dele, a troca é instantânea e os elementos
   * com .dkMorph saem da posição do título (variáveis --mx, --my, --ms) até o lugar final.
   */
  morphFrom?: string;
  /**
   * Transição própria vindo de um slide específico: enquanto ela vale, o .deck ganha a classe
   * `tx-<name>` (o CSS do slide anima a saída e a entrada) e o slide que sai fica montado por `ms`.
   */
  enterFrom?: { key: string; name: string; ms: number };
};

/**
 * Área interativa dentro de um slide (um protótipo, por exemplo): clique e toque ali
 * não trocam de slide.
 */
export function DeckInteractive({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return (
    <div className={className} style={style} onClick={stop} onPointerDown={stop} onPointerUp={stop}>
      {children}
    </div>
  );
}

/** Tamanho do board no Figma: tudo dentro do slide usa essas coordenadas e o palco escala para caber. */
const W = 1920;
const H = 1080;
/** Tempo em que o slide que sai ainda fica montado com as animações no estado final (casa com o CSS) */
const LEAVE_MS = 700;
/** Largura das miniaturas do painel de slides (casa com o CSS) */
const THUMB_W = 216;
/** Largura do painel de slides: com ele aberto, o slide encolhe para caber ao lado (como no PowerPoint) */
const PANEL_W = 264;

/**
 * Miniatura de um slide no painel: o slide de verdade, parado no estado final das animações
 * (o CSS zera duração e atraso) e sem interação.
 */
function Thumb({ Slide, light }: { Slide: ComponentType<SlideProps>; light?: boolean }) {
  return (
    <span className={`deckThumb${light ? " isLight" : ""}`} aria-hidden>
      <span className="deckThumbStage" style={{ transform: `scale(${THUMB_W / W})` }} {...{ inert: "" }}>
        <section className="deckSlide isActive deckThumbSlide">
          <Slide active={false} />
        </section>
      </span>
    </span>
  );
}

const slideFromHash = (count: number) => {
  const m = window.location.hash.match(/^#slide-(\d+)$/);
  const n = m ? parseInt(m[1], 10) - 1 : 0;
  return Math.min(Math.max(n, 0), count - 1);
};

/**
 * Apresentação que ocupa o espaço do pai (fundo preto em volta do 16:9): setas, clique e toque.
 * Cada slide recebe `active` e anima os próprios elementos (classes dk* em Deck.css) quando entra.
 * `corner` fica por cima dos slides no canto de cima à esquerda, nas coordenadas do board.
 */
export default function Deck({ slides, label, corner }: { slides: DeckSlide[]; label: string; corner?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(() => slideFromHash(slides.length));
  const [leaving, setLeaving] = useState<number | null>(null);
  const [morph, setMorph] = useState(false);
  /** Nome da transição própria da última troca (fica até a próxima, para os atrasos não pularem) */
  const [tx, setTx] = useState<string | null>(null);
  const [fit, setFit] = useState({ s: 0, x: 0, y: 0 });
  const [inView, setInView] = useState(false);
  const leaveTimer = useRef<number>();
  /** Painel lateral com todos os slides; as miniaturas só ficam montadas com ele aberto */
  const [panel, setPanel] = useState(false);
  const [thumbs, setThumbs] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // Escala o palco de 1920×1080 para caber no espaço, centralizado (ao lado do painel, se aberto)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const side = panel ? Math.min(PANEL_W, el.clientWidth / 2) : 0;
      const w = el.clientWidth - side;
      const h = el.clientHeight;
      const s = Math.min(w / W, h / H);
      setFit({ s, x: side + (w - W * s) / 2, y: (h - H * s) / 2 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [panel]);

  // As setas só valem com a apresentação na tela, para não sequestrar o scroll da página
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (n: number) => {
      const next = Math.min(Math.max(n, 0), slides.length - 1);
      if (next === index) return;
      setLeaving(index);
      setIndex(next);
      setMorph(slides[next].morphFrom === slides[index].key);
      const enter = slides[next].enterFrom;
      const custom = enter && enter.key === slides[index].key && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? enter : null;
      setTx(custom?.name ?? null);
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = window.setTimeout(() => setLeaving(null), custom?.ms ?? LEAVE_MS);
      window.history.replaceState(null, "", `#slide-${next + 1}`);
    },
    [index, slides],
  );

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  /** Só durante a abertura/fechamento do painel o palco anima a troca de tamanho */
  const [sliding, setSliding] = useState(false);
  const togglePanel = useCallback((open?: boolean) => {
    setPanel((p) => {
      const next = open ?? !p;
      if (next !== p) setSliding(true);
      return next;
    });
  }, []);
  useEffect(() => {
    if (!sliding) return;
    const t = window.setTimeout(() => setSliding(false), 400);
    return () => window.clearTimeout(t);
  }, [sliding, panel]);

  // Abre já montando as miniaturas; ao fechar, desmonta depois que o painel saiu da tela
  useEffect(() => {
    if (panel) {
      setThumbs(true);
      return;
    }
    const t = window.setTimeout(() => setThumbs(false), 400);
    return () => window.clearTimeout(t);
  }, [panel]);

  // Com o painel aberto, o slide atual fica à vista na lista
  useEffect(() => {
    if (!panel || !thumbs) return;
    panelRef.current?.querySelector<HTMLElement>("[aria-current]")?.scrollIntoView({ block: "center" });
  }, [panel, thumbs, index]);

  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const actions: Record<string, () => void> = {
        ArrowRight: () => go(index + 1),
        ArrowDown: () => go(index + 1),
        PageDown: () => go(index + 1),
        " ": () => go(index + 1),
        ArrowLeft: () => go(index - 1),
        ArrowUp: () => go(index - 1),
        PageUp: () => go(index - 1),
        Home: () => go(0),
        End: () => go(slides.length - 1),
        r: () => go(0),
        R: () => go(0),
        m: () => togglePanel(),
        M: () => togglePanel(),
        ...(panel ? { Escape: () => togglePanel(false) } : {}),
      };
      const act = actions[e.key];
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, go, index, slides.length, panel, togglePanel]);

  // Clique no terço da esquerda volta; no resto, avança (como no Keynote)
  const onStageClick = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    go(e.clientX - box.left < box.width / 3 ? index - 1 : index + 1);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") touch.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y)) go(index + (dx < 0 ? 1 : -1));
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      ref={root}
      className={`deck${morph && leaving !== null ? " isMorph" : ""}${slides[index].light ? " isLight" : ""}${tx ? ` tx-${tx}` : ""}${sliding ? " isSliding" : ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div
        className="deckStage"
        style={{ transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.s})`, visibility: fit.s ? "visible" : "hidden" }}
        onClick={onStageClick}
      >
        {slides.map(({ key, label: slideLabel, Slide }, i) => (
          <section
            key={key}
            className={`deckSlide${i === index ? " isActive" : ""}${i === index && morph ? " fromPair" : ""}${i === leaving ? " isLeaving" : ""}`}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${slides.length}: ${slideLabel}`}
            aria-hidden={i !== index}
          >
            {(i === index || i === leaving || Math.abs(i - index) === 1) && <Slide active={i === index} />}
          </section>
        ))}
        {corner && (
          <div className="deckCorner" onClick={(e) => e.stopPropagation()}>
            {corner}
          </div>
        )}
      </div>

      <div className="deckProgress" aria-hidden>
        <span style={{ transform: `scaleX(${(index + 1) / slides.length})` }} />
      </div>

      <div className="deckControls">
        <button
          type="button"
          className={`deckBtn${panel ? " isOn" : ""}`}
          onClick={() => togglePanel()}
          aria-label="All slides (M)"
          aria-expanded={panel}
          title="Slides (M)"
        >
          <svg viewBox="0 0 16 16" aria-hidden>
            <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" />
            <rect x="9" y="2.5" width="4.5" height="4.5" rx="1" />
            <rect x="2.5" y="9" width="4.5" height="4.5" rx="1" />
            <rect x="9" y="9" width="4.5" height="4.5" rx="1" />
          </svg>
        </button>
        <span className="deckSep" aria-hidden />
        <button type="button" className="deckBtn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          <svg viewBox="0 0 16 16" aria-hidden><path d="M10 3 5 8l5 5" /></svg>
        </button>
        <span className="deckCount" aria-live="polite">
          {pad(index + 1)} <span>/ {pad(slides.length)}</span>
        </span>
        <button type="button" className="deckBtn" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next slide">
          <svg viewBox="0 0 16 16" aria-hidden><path d="m6 3 5 5-5 5" /></svg>
        </button>
      </div>

      <div
        ref={panelRef}
        className={`deckPanel${panel ? " isOpen" : ""}`}
        aria-label="All slides"
        aria-hidden={!panel}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        {...(panel ? {} : { inert: "" })}
      >
        <div className="deckPanelHead">
          <span>
            Slides <span>{slides.length}</span>
          </span>
          <button type="button" className="deckBtn" onClick={() => togglePanel(false)} aria-label="Close (Esc)" title="Close (Esc)">
            <svg viewBox="0 0 16 16" aria-hidden><path d="m4 4 8 8M12 4l-8 8" /></svg>
          </button>
        </div>
        <ol className="deckPanelList">
          {slides.map(({ key, label: slideLabel, Slide, light }, i) => (
            <li key={key} className={`deckPanelItem${i === index ? " isCurrent" : ""}`}>
              <span className="deckPanelNum">{pad(i + 1)}</span>
              {thumbs ? <Thumb Slide={Slide} light={light} /> : <span className="deckThumb" />}
              {/* Por cima da miniatura (e não em volta): o slide pode ter botões dentro */}
              <button
                type="button"
                className="deckPanelHit"
                onClick={() => go(i)}
                aria-current={i === index ? "true" : undefined}
                aria-label={`${i + 1}: ${slideLabel}`}
              />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
