import { useRef, useState, type CSSProperties, type ReactNode, type UIEvent } from "react";
import { StatusBar } from "../journey/ui";

/** Tela de 375 de largura, como no Figma, reduzida para caber no aparelho de 320 */
export function Page({ className, tone = "dark", children }: { className: string; tone?: "light" | "dark"; children: ReactNode }) {
  return (
    <div className={`tvPage ${className}`}>
      <div className="jyZ375 tvFit">{children}</div>
      <StatusBar tone={tone} />
    </div>
  );
}

/** Desenho em linha que se traça sozinho. Precisa ser SVG embutido para o CSS alcançar os traços */
export function LineArt({ svg, className = "", delay = 0 }: { svg: string; className?: string; delay?: number }) {
  return <span className={`tvLines ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties} aria-hidden dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** Diz se a rolagem passou de um ponto */
export function usePassed(at: number) {
  const [passed, setPassed] = useState(false);
  const last = useRef(false);
  const onScroll = (e: UIEvent<HTMLElement>) => {
    const now = e.currentTarget.scrollTop > at;
    if (now !== last.current) setPassed((last.current = now));
  };
  return [passed, onScroll] as const;
}
