import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import statusbar from "./assets/statusbar.svg";
import iconBack from "./assets/icon-back.svg";
import iconSearch from "./assets/icon-search.svg";
import iconChat from "./assets/icon-chat.svg";
import iconParis from "./assets/icon-paris.svg";
import iconMaldivas from "./assets/icon-maldivas.svg";
import iconGrecia from "./assets/icon-grecia.svg";
import iconItalia from "./assets/icon-italia.svg";
import OrlandoExperience, { type ExperienceHandle } from "./OrlandoExperience";
import "./OrlandoScreen.css";

/**
 * card → mickey (ícone vira o Mickey) → video (o azul se dissolve e revela o vídeo)
 * e, na volta, video → mickeyBack → card.
 */
type Phase = "card" | "mickey" | "video" | "mickeyBack";

/** Quanto o Mickey fica na tela antes de seguir sozinho: 1s montando + uma pausa. */
const NEXT: Partial<Record<Phase, { to: Phase; after: number }>> = {
  mickey: { to: "video", after: 1500 },
  mickeyBack: { to: "card", after: 760 },
};

/** Texto do card. Aparece no card e na camada que se expande, para a troca ser invisível. */
function OrlandoLabel() {
  return (
    <>
      <span className="orlandoNew">Novo</span>
      <span className="orlandoTileText orlandoTileText--new">
        Personnalité
        <br />+ Orlando
      </span>
    </>
  );
}

/**
 * Anéis do ícone, desenhados em volta do ponto (0,0) = centro da cabeça.
 * O mesmo desenho serve para o ícone do card (27px) e para o Mickey (156px):
 * o CSS anima posição, escala e traço. As orelhas ficam escondidas atrás da cabeça.
 */
function MickeyMark() {
  // O desenho existe duas vezes na página (card e camada): cada um com os seus ids
  const uid = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${uid}-${name})`;
  return (
    <svg className="orlandoMark" width="1" height="1" aria-hidden>
      <defs>
        {[
          ["head", 78.217],
          ["center", 39.109],
          ["ear", 53.794],
        ].map(([id, r]) => (
          <linearGradient key={id} id={`${uid}-${id}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={-r} y2={r}>
            <stop stopColor="#F2CF8C" />
            <stop offset="1" stopColor="#9C6D2D" />
          </linearGradient>
        ))}
        {/* Recorta das orelhas a parte que fica atrás da cabeça */}
        <mask id={`${uid}-behind`} maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400">
          <rect x="-200" y="-200" width="400" height="400" fill="#fff" />
          <circle className="orlandoFace" r="77" fill="#000" />
        </mask>
      </defs>
      <g className="orlandoMarkPos">
        <g mask={ref("behind")}>
          <circle className="orlandoEar orlandoEar--left" r="53.044" stroke={ref("ear")} />
          <circle className="orlandoEar orlandoEar--right" r="53.044" stroke={ref("ear")} />
        </g>
        <g className="orlandoFace">
          <circle className="orlandoHead" stroke={ref("head")} />
          <circle className="orlandoCenter" stroke={ref("center")} />
        </g>
      </g>
    </svg>
  );
}

/**
 * "Personnalité Experience" (Figma: LV World › Teste 2 / 9 e Teste 2 / 7).
 * Tocar em "Personnalité + Orlando" expande o card até virar a tela, a bolinha vira o Mickey
 * e o azul se dissolve em dois tempos até sobrar só o vídeo. A seta de voltar (ou Esc) desfaz tudo.
 */
export default function OrlandoScreen() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  // Posição do card na tela no momento do toque; null = camada fora do ar
  const [from, setFrom] = useState<{ x: number; y: number } | null>(null);
  const [phase, setPhase] = useState<Phase>("card");
  const expRef = useRef<ExperienceHandle>(null);

  const start = () => {
    const tile = tileRef.current;
    const scroll = scrollRef.current;
    if (!tile || !scroll) return;
    setFrom({ x: tile.offsetLeft, y: tile.offsetTop - scroll.scrollTop });
  };

  // Primeiro desenha a camada em cima do card, depois solta a transição
  useLayoutEffect(() => {
    if (!from) return;
    stageRef.current?.getBoundingClientRect();
    stageRef.current?.focus({ preventScroll: true });
    setPhase("mickey");
  }, [from]);

  useEffect(() => {
    const next = NEXT[phase];
    if (!next) return;
    const id = window.setTimeout(() => setPhase(next.to), next.after);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "mickey" && phase !== "video") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (phase === "mickey") setPhase("card");
      else if (!expRef.current?.scrollToTop()) setPhase("mickeyBack");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const stageClass = [
    phase !== "card" && "isOpen",
    phase === "video" && "isZoomed",
    phase === "mickeyBack" && "isBack",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <figure className="orlandoDemo">
      <div className="orlandoPhone">
        <div ref={scrollRef} className="orlandoScroll" {...(from ? { inert: "" } : {})}>
          <div className="orlandoHeader">
            <img src={iconBack} alt="" width={24} height={24} />
            <span className="orlandoHeaderRight">
              <img src={iconSearch} alt="" width={24} height={24} />
              <img src={iconChat} alt="" width={24} height={24} />
            </span>
          </div>

          <h3 className="orlandoTitle">
            Personnalité Experience
            <span>
              Se inspire com destinos exclusivos
              <br />e descubra uma nova forma de viajar.
            </span>
          </h3>

          <div className="orlandoGrid">
            <button
              ref={tileRef}
              type="button"
              className="orlandoTile orlandoTile--orlando"
              style={{ visibility: from ? "hidden" : undefined }}
              onClick={start}
            >
              <MickeyMark />
              <OrlandoLabel />
            </button>
            <div className="orlandoTile orlandoTile--paris">
              <img src={iconParis} alt="" width={25.8602} height={32.7167} />
              <span className="orlandoTileText">
                Jantar romântico
                <br />
                torre Eiffel
              </span>
            </div>
            <div className="orlandoTile orlandoTile--maldivas">
              <img src={iconMaldivas} alt="" width={30.7582} height={30.6977} />
              <span className="orlandoTileText">Maldivas e suas belezas</span>
            </div>
            <div className="orlandoTile orlandoTile--grecia">
              <img src={iconGrecia} alt="" width={32.8136} height={32.8136} />
              <span className="orlandoTileText">Grécia</span>
            </div>
            <div className="orlandoTile orlandoTile--dubai">
              <span className="orlandoCross" aria-hidden>
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="orlandoTileText">Dubai</span>
            </div>
            <div className="orlandoTile orlandoTile--italia">
              <img src={iconItalia} alt="" width={44.8938} height={58} />
              <span className="orlandoTileText">Itália</span>
            </div>
          </div>
        </div>

        <img className="orlandoStatus" src={statusbar} alt="" width={375} height={44} />

        {from && (
          <button
            ref={stageRef}
            type="button"
            aria-label="Avançar para Disney Experience"
            className={`orlandoTile orlandoTile--orlando orlandoStage ${stageClass}`}
            {...(phase === "video" ? { inert: "" } : {})}
            style={{ "--from-x": `${from.x}px`, "--from-y": `${from.y}px` } as CSSProperties}
            // Tocar durante o Mickey pula a pausa. detail > 1 = resto de um duplo clique no card
            onClick={(e) => e.detail <= 1 && phase === "mickey" && setPhase("video")}
            onTransitionEnd={(e) => {
              if (phase !== "card" || e.target !== e.currentTarget || e.propertyName !== "height") return;
              setFrom(null);
              requestAnimationFrame(() => tileRef.current?.focus({ preventScroll: true }));
            }}
          >
            <MickeyMark />
            <span className="orlandoStageLabel" aria-hidden>
              <OrlandoLabel />
            </span>
          </button>
        )}

        {from && phase !== "card" && (
          <OrlandoExperience
            ref={expRef}
            open={phase === "video"}
            leaving={phase === "mickeyBack"}
            onBack={() => setPhase("mickeyBack")}
          />
        )}
      </div>
    </figure>
  );
}
