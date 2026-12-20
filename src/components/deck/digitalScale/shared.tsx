import { createContext, Fragment, useContext, type CSSProperties, type ReactNode } from "react";
import type { DeckText } from "./content";

/*
 * Peças comuns dos slides do Digital Scale. Posições em px do board do Figma (1920×1080).
 * Animação: --d é o atraso e --dur a duração, em ms (classes dk* em Deck.css).
 */

export const IMG = "/cases/digital-scale";

type At = { w?: number; h?: number; d?: number; dur?: number };

/** Posição no board + atraso e duração da animação de entrada */
export const at = (x: number, y: number, { w, h, d = 0, dur }: At = {}) =>
  ({ left: x, top: y, width: w, height: h, "--d": d, "--dur": dur ? `${dur}ms` : undefined }) as CSSProperties;

/** Só atraso e duração, para elementos que não são posicionados */
export const delay = (d: number, dur?: number) => ({ "--d": d, "--dur": dur ? `${dur}ms` : undefined }) as CSSProperties;

/** Atraso do CSS (150ms + --d) somado à troca de slide: o número conta quando aparece */
export const countDelay = (d: number) => d + 350;

/** Quadradinho laranja + título da seção, no canto de cima */
export function SectionTitle({ children, size = 46, top = 82 }: { children: ReactNode; size?: number; top?: number }) {
  return (
    <>
      <span className="dsDot dk dkPop" style={at(99, 100, { w: 19, h: 19 })} />
      <h2 className="dsSectionTitle dk dkRise" style={{ ...at(136, top, { d: 60 }), fontSize: size }}>
        {children}
      </h2>
    </>
  );
}

/** Contorno arredondado dos slides de capa, título e números grandes (729×740 no Figma) */
export const FRAME_PATH =
  "M728.529 328.041L727.415 290.71C726.046 244.78 713.766 109.612 696.03 71.4088C684.449 46.4594 663.828 32.7067 637.839 26.1582C591.106 14.378 540.249 7.91363 492.141 4.25752C462.243 1.98447 432.878 0.0361354 402.856 0.0241087L327.64 5.52137e-05C297.221 -0.0119715 267.429 1.94238 237.117 4.26353C191.384 7.7633 127.098 15.4665 83.6281 28.4854C55.5724 36.886 35.751 57.2654 27.9552 85.8589C17.8194 123.021 10.4796 179.848 6.88382 218.88C-0.977206 304.126 -2.02574 389.678 3.32948 475.2C6.84235 531.305 13.9274 595.63 26.9185 649.894C32.9431 675.036 48.1024 695.362 71.3537 706.107C112.62 725.17 236.797 736.559 284.964 738.05L329.488 739.421C404.414 741.737 503.479 736.896 578.198 725.272C597.118 722.331 614.701 718.802 632.857 714.454C642.816 712.073 652.021 709.264 661.109 704.55C677.648 695.975 690.201 682.144 697.44 664.796C700.686 657.02 702.582 649.509 704.448 641.151C718.742 577.007 728.683 473.288 728.837 407.778L728.991 338.913L728.534 328.047Z";

/** Contorno maior da capa (907×920) */
export const COVER_PATH =
  "M906.053 407.977L904.668 361.549C902.966 304.427 887.694 136.321 865.635 88.8093C851.232 57.7804 825.586 40.6766 793.265 32.5323C735.144 17.8816 671.895 9.84199 612.064 5.29497C574.88 2.46804 538.36 0.0449407 501.022 0.0299834L407.478 6.86679e-05C369.646 -0.0148886 332.595 2.41569 294.896 5.30245C238.02 9.65503 158.068 19.2353 104.006 35.4266C69.1141 45.8742 44.4627 71.2196 34.7672 106.781C22.1616 152.999 13.0333 223.672 8.5613 272.216C-1.21527 378.234 -2.5193 484.634 4.14085 590.995C8.50973 660.771 17.3212 740.771 33.4779 808.258C40.9706 839.526 59.8238 864.804 88.741 878.169C140.062 901.876 294.498 916.041 354.403 917.895L409.776 919.6C502.96 922.48 626.165 916.459 719.09 902.003C742.622 898.346 764.488 893.956 787.069 888.549C799.454 885.587 810.903 882.095 822.205 876.232C842.774 865.567 858.386 848.366 867.389 826.79C871.426 817.12 873.784 807.779 876.105 797.384C893.882 717.609 906.245 588.616 906.436 507.144L906.628 421.498L906.061 407.984Z";

/** Ponto do meio da borda de cima, como fração do comprimento do contorno (os dois paths começam na lateral direita) */
const TOP_CENTER = 0.234;

type SquircleProps = {
  id: string;
  color: string;
  x: number;
  y: number;
  /** Atraso do desenho */
  d?: number;
  big?: boolean;
  /** Vindo do slide de título: sai desse deslocamento vertical até o lugar (dkMorph) */
  morphY?: number;
};

/** Contorno que se desenha do meio de cima para os dois lados, com o degradê da cor até sumir embaixo */
export function Squircle({ id, color, x, y, d = 0, big, morphY }: SquircleProps) {
  const [w, h] = big ? [907, 920] : [729, 740];
  return (
    <svg
      className={`dsSquircle${morphY ? " dkMorph" : ""}`}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ left: x, top: y, "--my": morphY ? `${morphY}px` : undefined } as CSSProperties}
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="dk dkDraw" d={big ? COVER_PATH : FRAME_PATH} pathLength={1} stroke={`url(#${id})`} style={{ ...delay(d, 2400), "--c": TOP_CENTER } as CSSProperties} />
    </svg>
  );
}

/** Etiqueta pequena em maiúsculas com o tracinho laranja embaixo */
export function Label({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span className="dsLabel" style={style}>
      {children}
    </span>
  );
}

/* ---- Texto: vem da API depois da senha (ver content.ts) ---- */

export const TextContext = createContext<DeckText | null>(null);

export function useText(): DeckText {
  const text = useContext(TextContext);
  if (!text) throw new Error("DeckText ausente");
  return text;
}

/** **negrito**, ==destaque laranja== e \n como quebra de linha */
export function rich(s: string): ReactNode {
  return s.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split(/(\*\*[^*]+\*\*|==[^=]+==)/).map((part, j) =>
        part.startsWith("**") ? (
          <b key={j}>{part.slice(2, -2)}</b>
        ) : part.startsWith("==") ? (
          <b key={j} className="dsHot">
            {part.slice(2, -2)}
          </b>
        ) : (
          part
        ),
      )}
    </Fragment>
  ));
}
