import { Link, Route, Routes } from "react-router-dom";
import CustomCursor from "../components/CustomCursor";
import WelcomeScreen from "../components/demos/welcome/WelcomeScreen";
import OrlandoScreen from "./orlando/OrlandoScreen";
import AccountOpening from "../components/demos/opening/AccountOpening";
import CompareScreen from "../components/demos/compare/CompareScreen";
import Journey from "../components/demos/journey/Journey";
import Travel from "../components/demos/travel/Travel";
import MissionDone from "../components/demos/mission/MissionDone";
import "./Lab.css";

/** Protótipos guardados para uso futuro. Só abre em localhost:5173/lab. */
const ITEMS = [
  { path: "boas-vindas", title: "Boas-vindas", note: "Onboarding · Figma Portfolio-WEB", Screen: WelcomeScreen },
  { path: "personnalite-orlando", title: "Personnalité + Orlando", note: "Bolinha vira Mickey · Figma LV World", Screen: OrlandoScreen },
  { path: "travel-experience", title: "Itaú Travel Experience", note: "Das férias na home ao Enjoy your trip · Figma Portfolio-WEB", Screen: Travel },
  { path: "abertura-conta", title: "Abertura de conta", note: "Conta PJ · o mesmo protótipo do case", Screen: AccountOpening },
  { path: "comparar-fundos", title: "Comparar fundos", note: "Vitrine de fundos PJ · Figma LV World", Screen: CompareScreen },
  { path: "kit-seguranca", title: "Kit Segurança", note: "Do acesso à primeira missão · Figma Portfolio-WEB", Screen: Journey },
  { path: "missao-realizada", title: "Missão realizada", note: "Comemoração de missão · Figma LV World", Screen: MissionDone },
];

export default function Lab() {
  return (
    <div className="lab">
      {/* A mesma bolinha do portfólio, que lá vem do Layout */}
      <CustomCursor />
      <Routes>
        <Route
          index
          element={
            <>
              <h1 className="labTitle">Lab</h1>
              <p className="labNote">Protótipos locais. Não aparecem no site publicado.</p>
              <ul className="labList">
                {ITEMS.map((it) => (
                  <li key={it.path}>
                    <Link to={it.path}>{it.title}</Link>
                    <span>{it.note}</span>
                  </li>
                ))}
              </ul>
            </>
          }
        />
        {ITEMS.map(({ path, Screen }) => (
          <Route
            key={path}
            path={path}
            element={
              <>
                <Link to="/lab" className="labBack">
                  ← Lab
                </Link>
                <Screen />
              </>
            }
          />
        ))}
      </Routes>
    </div>
  );
}
