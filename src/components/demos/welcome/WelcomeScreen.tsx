import { useEffect, useRef, useState } from "react";
import illustration from "./assets/illustration.svg?raw";
import iconLock from "./assets/icon-lock.svg";
import iconMobileCheck from "./assets/icon-mobile-check.svg";
import iconArrowRight from "./assets/icon-arrow-right.svg";
import statusTime from "./assets/status-time.svg";
import statusWifi from "./assets/status-wifi.svg";
import statusSignal from "./assets/status-signal.svg";
import statusBattery from "./assets/status-battery.svg";
import "./WelcomeScreen.css";

/** Conteúdo da tela, sem a moldura: também é a última tela da abertura de conta. Anima quando o pai tem .isPlaying */
export function WelcomeContent({ onContinue }: { onContinue?: () => void }) {
  const label = (
    <>
      Continuar
      <span className="welcomeButtonIcon">
        <img src={iconArrowRight} alt="" width={8.942} height={17.782} />
      </span>
    </>
  );
  return (
    <>
      <div className="welcomeStatus" aria-hidden>
        <img src={statusTime} alt="" width={27.3} height={8.108} />
        <span className="welcomeStatusIcons">
          <img src={statusWifi} alt="" width={12.95} height={12.95} />
          <img src={statusSignal} alt="" width={12.95} height={12.95} />
          <img src={statusBattery} alt="" width={12.95} height={12.95} />
        </span>
      </div>

      <h3 className="welcomeTitle">Joana, agora vamos terminar de configurar o app</h3>

      <div className="welcomeArt" aria-hidden dangerouslySetInnerHTML={{ __html: illustration }} />

      <div className="welcomeCard">
        <p className="welcomeCardLabel">O que você vai fazer:</p>
        <ol className="welcomeSteps">
          <li className="welcomeStep welcomeStep--1">
            <span className="welcomeStepRail">
              <img src={iconLock} alt="" width={13.766} height={17.266} />
              <span className="welcomeStepLine" />
            </span>
            <span className="welcomeStepBody">
              <strong>Ativar os itens de proteção Itaú</strong>
              <span>Face ID, geolocalização e notificações importantes</span>
            </span>
          </li>
          <li className="welcomeStep welcomeStep--2">
            <span className="welcomeStepRail">
              <img src={iconMobileCheck} alt="" width={15.753} height={17.25} />
            </span>
            <span className="welcomeStepBody">
              <strong>
                Preparar a conta pro seu
                <br />
                dia a dia
              </strong>
              <span className="welcomeStepMuted">Selecione e ative serviços</span>
            </span>
          </li>
        </ol>
      </div>

      <div className="welcomeFooter">
        {onContinue ? (
          <button type="button" className="welcomeButton" onClick={onContinue}>
            {label}
          </button>
        ) : (
          <span className="welcomeButton">{label}</span>
        )}
      </div>
    </>
  );
}

/**
 * Tela "boas vindas" do app (Figma: Portfolio-WEB › boas vindas), recriada para o case.
 * Quando entra na tela, roda em cadeia: ilustração → selo de check → passos → seta do botão.
 * A ilustração entra inline (sem alterar o SVG) para o CSS animar o selo e o braço separados.
 */
export default function WelcomeScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  // Trocar a key remonta a tela e recomeça a sequência
  const [run, setRun] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPlaying(true);
        ob.disconnect();
      },
      { threshold: 0.5 }
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  return (
    <figure className="welcomeDemo">
      <div ref={ref} key={run} className={`welcomePhone ${playing ? "isPlaying" : ""}`}>
        <WelcomeContent />
      </div>

      <button
        type="button"
        className="welcomeReplay"
        onClick={() => {
          setRun((n) => n + 1);
          setPlaying(true);
        }}
      >
        ↻ Replay
      </button>
    </figure>
  );
}
