import { useEffect, useState } from "react";
import type { CaseLang } from "../data/caseLang";
import "./LangSwitch.css";

const OPTIONS: { value: CaseLang; label: string; name: string }[] = [
  { value: "en", label: "EN", name: "English" },
  { value: "pt", label: "PT", name: "Português (Brasil)" },
];

/** Seletor de idioma do case: duas opções num trilho, com o destaque deslizando entre elas */
export default function LangSwitch({ value, onChange }: { value: CaseLang; onChange: (lang: CaseLang) => void }) {
  // Só anima depois do primeiro clique, para não pular ao abrir a página
  const [moved, setMoved] = useState(false);
  // O destaque anda na hora do clique; o texto da página troca um instante depois
  const [current, setCurrent] = useState(value);
  useEffect(() => setCurrent(value), [value]);
  return (
    <div className={`langSwitch${moved ? " isMoved" : ""}`} role="radiogroup" aria-label="Language / Idioma" data-value={current}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={current === o.value}
          aria-label={o.name}
          title={o.name}
          className={current === o.value ? "isOn" : ""}
          onClick={() => {
            setMoved(true);
            setCurrent(o.value);
            onChange(o.value);
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
