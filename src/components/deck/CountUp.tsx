import { useLayoutEffect, useState } from "react";

type Props = {
  /** Valor final como aparece no slide: "18", "5.3", "04", "150" */
  value: string;
  /** Começa a contar quando o slide fica ativo */
  active: boolean;
  /** Atraso em ms, para casar com a entrada do elemento */
  delay?: number;
  duration?: number;
  /** count: sobe de 0 até o valor. scramble: dígitos aleatórios até assentar (ex.: "404") */
  mode?: "count" | "scramble";
};

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Número que conta até o valor quando o slide entra. Aceita vírgula ou ponto decimal e zero à esquerda. */
export default function CountUp({ value, active, delay = 0, duration = 1400, mode = "count" }: Props) {
  const [shown, setShown] = useState(value);

  useLayoutEffect(() => {
    if (!active || reduced()) {
      setShown(value);
      return;
    }
    const sep = value.includes(".") ? "." : ",";
    const [int, dec = ""] = value.split(sep);
    const pad = int.length > 1 && int.startsWith("0") ? int.length : 0;
    const target = parseFloat(value.replace(",", "."));
    const format = (n: number) => {
      const [i, d] = n.toFixed(dec.length).split(".");
      return (pad ? i.padStart(pad, "0") : i) + (d ? `${sep}${d}` : "");
    };
    const scramble = () =>
      value.replace(/\d/g, () => String(Math.floor(Math.random() * 10)));

    setShown(mode === "scramble" ? scramble() : format(0));
    const start = performance.now() + delay;
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      if (p >= 1) return setShown(value);
      if (mode === "scramble") {
        // Troca os dígitos a cada ~60ms, não a cada quadro
        if (t - last > 60 && t >= start) {
          last = t;
          setShown(scramble());
        }
      } else {
        const eased = 1 - Math.pow(2, -10 * p);
        setShown(format(target * eased));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, value, delay, duration, mode]);

  return <span className="countUp">{shown}</span>;
}
