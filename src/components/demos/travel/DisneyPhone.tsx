import { PhoneFrame } from "../PhoneFrame";
import { DisneyHero } from "./Disney";
import { Page } from "./ui";
import "../journey/Journey.css";
import "../journey/Pages.css";
import "./Travel.css";
import "./Chat.css";

/** iPhone só de vitrine, com o vídeo da Disney rodando. Não recebe toque nem foco */
export function DisneyPhone({ scale, playing }: { scale: number; playing: boolean }) {
  return (
    <div className="jyDemo" aria-hidden {...{ inert: "" }}>
      <PhoneFrame scale={scale}>
        <div className="jyScreen">
          <Page className="dyExp tvShowcase" tone="light">
            <DisneyHero playing={playing} />
          </Page>
        </div>
      </PhoneFrame>
    </div>
  );
}
