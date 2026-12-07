import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./BeforeAfter.css";

type Props = {
  before: string;
  after: string;
  beforeAlt?: string;
  afterAlt?: string;
  /** Começa todo no "depois" e, após esse tempo (ms), a divisória desliza até o meio */
  introDelay?: number;
  /** Rótulos visíveis de antes e depois */
  labels?: [string, string];
};

/** Duas imagens sobrepostas: arrastar a divisória revela o antes ou o depois. */
export default function BeforeAfter({
  before,
  after,
  beforeAlt = "Before",
  afterAlt = "After",
  introDelay,
  labels = ["Before", "After"],
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(introDelay === undefined ? 50 : 0);
  const [dragging, setDragging] = useState(false);
  const touched = useRef(false);

  useEffect(() => {
    if (introDelay === undefined) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPos(50);
      return;
    }
    let raf = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        if (touched.current) return;
        const t = Math.min(1, (now - start) / 1100);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        setPos(eased * 50);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, introDelay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [introDelay]);

  const moveTo = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    moveTo(e.clientX);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const next = { ArrowLeft: pos - step, ArrowRight: pos + step, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    touched.current = true;
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <div
      ref={ref}
      className={`beforeAfter${dragging ? " beforeAfter--dragging" : ""}`}
      data-cursor="grow"
      onPointerDown={onDown}
      onPointerMove={(e) => dragging && moveTo(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <img src={after} alt={afterAlt} draggable={false} />
      <div className="beforeAfterBefore" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt={beforeAlt} draggable={false} />
      </div>
      <span className="beforeAfterLabel beforeAfterLabel--before" style={{ opacity: pos < 12 ? 0 : 1 }}>
        {labels[0]}
      </span>
      <span className="beforeAfterLabel beforeAfterLabel--after" style={{ opacity: pos > 88 ? 0 : 1 }}>
        {labels[1]}
      </span>
      <div className="beforeAfterLine" style={{ left: `${pos}%`, opacity: pos < 0.5 ? 0 : 1 }}>
        <span
          className="beforeAfterHandle"
          role="slider"
          tabIndex={0}
          aria-label="Compare before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <polyline points="9 6 3 12 9 18" />
            <polyline points="15 6 21 12 15 18" />
          </svg>
        </span>
      </div>
    </div>
  );
}
