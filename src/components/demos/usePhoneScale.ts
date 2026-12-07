import { useEffect, useState } from "react";

/**
 * Escala do celular dos protótipos para ele sempre caber inteiro na altura da janela (nunca maior que 1).
 * `margin` é a folga para a legenda e o respiro em cima e embaixo.
 */
export function usePhoneScale(height: number, margin = 120) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => {
      // O site inteiro tem zoom (--z) em telas grandes: a altura útil é a da janela dividida por ele
      const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1;
      const room = window.innerHeight / z - margin;
      setScale(Math.max(0.55, Math.min(1, room / height)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [height, margin]);
  return scale;
}
