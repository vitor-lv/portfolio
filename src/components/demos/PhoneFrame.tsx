import type { ReactNode, RefObject } from "react";
import "./PhoneFrame.css";

/** Altura do aparelho, para o usePhoneScale */
export const FRAME_HEIGHT = 736;

type FrameProps = {
  scale: number;
  /** O aparelho inteiro, para saber quando ele aparece no scroll */
  phone?: RefObject<HTMLDivElement>;
  children: ReactNode;
};

/** iPhone de todos os protótipos: aro, botões laterais, tela de 320 × 710 e Dynamic Island */
export function PhoneFrame({ scale, phone, children }: FrameProps) {
  return (
    <div className="jyPhone" ref={phone} style={{ zoom: scale }}>
      <i className="jySide jySide--action" aria-hidden />
      <i className="jySide jySide--up" aria-hidden />
      <i className="jySide jySide--down" aria-hidden />
      <i className="jySide jySide--power" aria-hidden />
      <div className="jyGlass">{children}</div>
      <i className="jyIsland" aria-hidden />
    </div>
  );
}

/** Barra de status do iPhone, dos dois lados da Dynamic Island, e o indicador de início embaixo */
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
