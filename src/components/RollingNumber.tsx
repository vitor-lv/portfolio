import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./RollingNumber.css";

const REEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

type Props = { value: string; unit: string };

/** Dígitos que rolam até o valor ao entrar na tela. */
export default function RollingNumber({ value, unit }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        ob.disconnect();
      },
      { threshold: 0.6 }
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  return (
    <span className="rolling" ref={ref}>
      <span className="srOnly">{`${value} ${unit}`}</span>
      <span aria-hidden="true">
        {[...value].map((char, i) => {
          if (!/\d/.test(char)) return <span key={i}>{char}</span>;
          const row = seen ? Number(char) : 0;
          return (
            <span key={i} className="rollingDigit">
              <span className="rollingReel" style={{ "--row": row, "--i": i } as CSSProperties}>
                {REEL.map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </span>
            </span>
          );
        })}
        <span className="rollingUnit">{unit}</span>
      </span>
    </span>
  );
}
