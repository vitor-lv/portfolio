import type { CSSProperties, ReactNode, RefObject } from "react";
import { usePhoneScale } from "../usePhoneScale";
import type { Layer } from "./nav";

type Props<Id extends string, Key extends string> = {
  screen: RefObject<HTMLDivElement>;
  layers: Layer<Id>[];
  /** `active`: a tela está no topo e parada */
  render: (layer: Layer<Id>, active: boolean) => ReactNode;
  /** Pontos do fluxo para a legenda e o "Ir para" */
  screens: { id: Key; name: string; tip: string }[];
  current: Key;
  onJump: (id: Key) => void;
  /** Fixa o tamanho do celular, sem a legenda: para usar dentro de um slide, que já escala sozinho */
  fixedScale?: number;
  /** Só a tela, sem aparelho nem legenda: para continuar dentro do celular de outro protótipo */
  bare?: boolean;
};

/** O aparelho em si: aro, botões laterais, tela e Dynamic Island */
export function PhoneFrame({ scale, screen, children }: { scale: number; screen?: RefObject<HTMLDivElement>; children: ReactNode }) {
  return (
    <div className="jyPhone" style={{ zoom: scale }}>
      <i className="jySide jySide--action" aria-hidden />
      <i className="jySide jySide--up" aria-hidden />
      <i className="jySide jySide--down" aria-hidden />
      <i className="jySide jySide--power" aria-hidden />
      <div className="jyScreen" ref={screen}>
        {children}
      </div>
      <i className="jyIsland" aria-hidden />
    </div>
  );
}

/** iPhone com a pilha de telas dentro e a legenda embaixo */
export function Phone<Id extends string, Key extends string>({ screen, layers, render, screens, current, onJump, fixedScale, bare }: Props<Id, Key>) {
  const autoScale = usePhoneScale(736, 150);
  const scale = fixedScale ?? autoScale;
  const stack = layers.map((l, i) => {
    const above = layers[i + 1];
    const isTop = !above;
    const cls = [
      "jyLayer",
      `jyLayer--${l.kind}`,
      `is-${l.state}`,
      above && above.state !== "leave" ? `isUnder isUnder--${above.kind}` : "",
      above?.state === "idle" ? "isHidden" : "",
    ].join(" ");
    const o = l.origin;
    const style = o ? ({ "--t": `${o.top}px`, "--r": `${o.right}px`, "--b": `${o.bottom}px`, "--l": `${o.left}px`, "--rad": `${o.radius}px` } as CSSProperties) : undefined;
    return (
      <div key={l.key} data-id={l.id} className={cls} style={style} {...(isTop && l.state !== "leave" ? {} : { inert: "" as unknown as boolean })}>
        {render(l, isTop && l.state === "idle")}
      </div>
    );
  });
  if (bare)
    return (
      <div className="jyDemo jyDemo--bare">
        <div className="jyScreen" ref={screen}>
          {stack}
        </div>
      </div>
    );
  return (
    <figure className="jyDemo">
      <PhoneFrame scale={scale} screen={screen}>
        {stack}
      </PhoneFrame>
      {!fixedScale && <figcaption className="jyCaption">
        <span>{screens.find((s) => s.id === current)?.tip}</span>
        <label>
          Ir para
          <select value={current} onChange={(e) => onJump(e.target.value as Key)}>
            {screens.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      </figcaption>}
    </figure>
  );
}
