import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import backspace from "./assets/lg-backspace.svg";
import keyReturn from "./assets/lg-keyreturn.svg";

/** Peças usadas em mais de uma tela da Jornada PJ */

export function StatusBar({ tone = "dark" }: { tone?: "light" | "dark" }) {
  return (
    <>
      <div className={`jyStatus jyStatus--${tone}`} aria-hidden>
        <b>20:05</b>
        <span>
          <svg viewBox="0 0 18 12" width="16" height="10.7">
            <rect x="0" y="8" width="3" height="4" rx="0.9" />
            <rect x="5" y="5.4" width="3" height="6.6" rx="0.9" />
            <rect x="10" y="2.7" width="3" height="9.3" rx="0.9" />
            <rect x="15" y="0" width="3" height="12" rx="0.9" />
          </svg>
          <svg viewBox="0 0 17 12" width="15" height="10.6">
            <path className="isLine" d="M1.2 4.2a10.4 10.4 0 0 1 14.6 0M3.9 7a6.5 6.5 0 0 1 9.2 0" />
            <path d="M8.5 11.8 6 9.2a3.6 3.6 0 0 1 5 0z" />
          </svg>
          <svg viewBox="0 0 27 13" width="22.5" height="10.8">
            <rect className="isShell" x="0.5" y="0.5" width="23" height="12" rx="3.8" />
            <rect x="2" y="2" width="20" height="9" rx="2.5" />
            <path opacity="0.45" d="M25 4.4v4.2a2.3 2.3 0 0 0 0-4.2z" />
          </svg>
        </span>
      </div>
      <i className={`jyHomeBar jyHomeBar--${tone}`} aria-hidden />
    </>
  );
}

/** Botão com afundada no toque e onda saindo do ponto tocado */
export function TapButton({
  className = "",
  onClick,
  children,
  disabled,
  style,
  ...rest
}: {
  className?: string;
  onClick?: (el: HTMLButtonElement) => void;
  children: ReactNode;
  disabled?: boolean;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
  "aria-checked"?: boolean;
  role?: string;
}) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const add = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = r.width / e.currentTarget.offsetWidth || 1; // o celular tem zoom
    const ripple = { id: e.timeStamp, x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    setRipples((list) => [...list, ripple]);
    setTimeout(() => setRipples((list) => list.filter((x) => x.id !== ripple.id)), 700);
  };
  return (
    <button
      type="button"
      className={`jyTap ${className}`}
      style={style}
      disabled={disabled}
      onPointerDown={disabled ? undefined : add}
      onClick={(e) => onClick?.(e.currentTarget)}
      {...rest}
    >
      {ripples.map((r) => (
        <span key={r.id} className="jyRipple" style={{ left: r.x, top: r.y }} aria-hidden />
      ))}
      {children}
    </button>
  );
}

/** Seta, X e chevron desenhados com o traço do Figma */
export function Glyph({ name, size = 24 }: { name: "back" | "close" | "next" | "check"; size?: number }) {
  const d = {
    back: "M15 4.5 7.5 12l7.5 7.5",
    close: "M5.5 5.5l13 13M18.5 5.5l-13 13",
    next: "M9 4.5l7.5 7.5L9 19.5",
    check: "M5 12.5l4.8 4.8L19 7.5",
  }[name];
  return (
    <svg className={`jyGlyph jyGlyph--${name}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} pathLength={1} />
    </svg>
  );
}

/** Botão laranja: espera (brilho), carrega (spinner) e confirma (check) */
export function Primary({
  label,
  onClick,
  disabled,
  state = "idle",
  className = "",
}: {
  label: string;
  onClick?: (el: HTMLButtonElement) => void;
  disabled?: boolean;
  state?: "idle" | "loading" | "ok";
  className?: string;
}) {
  return (
    <TapButton
      className={`jyPrimary is-${state} ${className}`}
      disabled={disabled}
      onClick={(el) => state === "idle" && onClick?.(el)}
      aria-label={state === "loading" ? "Carregando" : label}
    >
      <span className="jyPrimaryLabel">{label}</span>
      <span className="jyPrimaryIcon">
        <Glyph name="next" size={22} />
      </span>
      {state === "loading" && <i className="jySpinner" aria-hidden />}
      {state === "ok" && (
        <span className="jyPrimaryOk">
          <Glyph name="check" size={26} />
        </span>
      )}
    </TapButton>
  );
}

const KEYS = ["1", "2", "3", "–", "4", "5", "6", "␣", "7", "8", "9", "del", ",", "0", ".", "ok"];

/** Teclado do aparelho. `hit` acende a tecla quando o preenchimento é automático */
export function Keypad({ onKey, hit }: { onKey: (key: string) => void; hit?: string }) {
  return (
    <div className="jyKeypad">
      {KEYS.map((k) => {
        const inert = ["–", "␣", ",", "."].includes(k);
        return (
          <button
            key={k}
            type="button"
            className={`jyKey${hit === k ? " isHit" : ""}${inert ? " isInert" : ""}`}
            tabIndex={inert ? -1 : undefined}
            aria-hidden={inert || undefined}
            aria-label={k === "del" ? "Apagar" : k === "ok" ? "Confirmar" : undefined}
            onClick={() => !inert && onKey(k)}
          >
            {k === "del" ? <img src={backspace} alt="" /> : k === "ok" ? <img src={keyReturn} alt="" /> : k}
          </button>
        );
      })}
    </div>
  );
}

/** Sobe e aparece quando entra na área visível da tela */
export function Rise({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        ob.disconnect();
        setSeen(true);
      },
      { threshold: 0.08 }
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);
  return (
    <div ref={ref} className={`jyRise${seen ? " isSeen" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

/** Número que desce ou sobe até o valor quando aparece na tela */
export function CountTo({ from, to, ms = 1100, format }: { from: number; to: number; ms?: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(from);
  const current = useRef(from);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const start = () => {
      const a = current.current;
      const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t0 = performance.now();
      const loop = (now: number) => {
        const t = quiet ? 1 : Math.min(1, Math.max(0, now - t0) / ms);
        current.current = a + (to - a) * (1 - (1 - t) ** 4);
        setValue(current.current);
        if (t < 1) frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    };
    const ob = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        ob.disconnect();
        start();
      },
      { threshold: 0.6 }
    );
    ob.observe(el);
    return () => {
      ob.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, ms]);
  return <span ref={ref}>{format(value)}</span>;
}
