import { Link, Route, Routes } from "react-router-dom";
import WelcomeScreen from "./onboarding/WelcomeScreen";
import CompareScreen from "../components/demos/compare/CompareScreen";
import SecurityKit from "../components/demos/security/SecurityKit";
import MissionDone from "../components/demos/mission/MissionDone";
import "./Lab.css";

/** Protótipos guardados para uso futuro. Só abre em localhost:5173/lab. */
const ITEMS = [
  { path: "boas-vindas", title: "Boas-vindas", note: "Onboarding · Figma Portfolio-WEB", Screen: WelcomeScreen },
  { path: "comparar-fundos", title: "Comparar fundos", note: "Vitrine de fundos PJ · Figma LV World", Screen: CompareScreen },
  { path: "kit-seguranca", title: "Kit Segurança", note: "Face ID, localização e notificações · Figma LV World", Screen: SecurityKit },
  { path: "missao-realizada", title: "Missão realizada", note: "Comemoração de missão · Figma LV World", Screen: MissionDone },
];

export default function Lab() {
  return (
    <div className="lab">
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
