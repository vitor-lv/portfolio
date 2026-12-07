import type { CSSProperties } from "react";
import arrowLeft from "./assets/arrow-left.svg";
import chevronRight from "./assets/chevron-right.svg";
import info from "./assets/info.svg";
import { glass } from "./glass";

/**
 * Tela "Compare os produtos" (Figma: LV World › Comparativo, node 2222:220831).
 * Medidas do Figma (390 de largura) × 1,1538 para a base de 450 da demo.
 * Entrada em cadeia: título → nomes dos fundos (cada um do seu lado) → linhas, de cima para baixo,
 * com o divisor se desenhando e os valores surgindo. Os botões "Investir" sobem no fim.
 */
export type CompareData = {
  name: string;
  values: Record<string, string>;
};

export const COMPARE_ROWS = [
  "Risco",
  "Juros",
  "Rentabilidade",
  "Aplicação mínima",
  "Aplicação adicionais",
  "Resgate",
  "Horário limite de movimentações",
  "Valor mínimo de permanência",
  "Taxas do produto",
  "Taxa de administração",
  "Taxa de gestão",
  "Taxa de distribuição",
  "Taxa de custódia",
  "Taxa de performance",
  "CNPJ",
  "Patrimônio líquido",
  "Data de início",
];

const INFO_ROWS = new Set([
  "Resgate",
  "Taxa de administração",
  "Taxa de gestão",
  "Taxa de distribuição",
  "Taxa de custódia",
  "Taxa de performance",
]);

// Só as primeiras linhas entram em cascata; as de baixo (fora da tela) entram juntas
const STAGGER = 9;

export default function CompareTable({ funds, onBack }: { funds: CompareData[]; onBack: () => void }) {
  return (
    <div className="cmpTable">
      <div className="cmpTableScroll">
        <button type="button" className="cmpBack" onClick={onBack} aria-label="Voltar">
          <img src={arrowLeft} alt="" width={30} height={30} />
        </button>
        <h3 className="cmpTableTitle">Compare os produtos</h3>

        {/* Grade linha a linha: as duas colunas ficam sempre alinhadas, mesmo com nomes de alturas diferentes */}
        <div className="cmpCols">
          {funds.map((f, side) => (
            <div key={f.name} className={`cmpColHead cmpSide--${side ? "right" : "left"}`}>
              <span>{f.name}</span>
              <img src={chevronRight} alt="" width={20} height={20} />
            </div>
          ))}
          {COMPARE_ROWS.map((row, i) =>
            funds.map((f, side) => (
              <div
                key={row + side}
                className={`cmpCell cmpSide--${side ? "right" : "left"}`}
                style={{ "--i": Math.min(i, STAGGER) } as CSSProperties}
              >
                <div className="cmpCellText">
                  <span className="cmpCellLabel">{row}</span>
                  <span className="cmpCellValue">{f.values[row]}</span>
                </div>
                {INFO_ROWS.has(row) && <img className="cmpInfo" src={info} alt="" width={20} height={20} />}
              </div>
            ))
          )}
        </div>

        <p className="cmpNote">
          Data de comparação: 08/07/2026. A comparação é realizada com dados atualizados diariamente pelo Itaú.
        </p>
      </div>

      <div className={`cmpInvest ${glass}`}>
        {funds.map((f) => (
          <button key={f.name} type="button" className="cmpInvestButton" tabIndex={-1}>
            Investir
          </button>
        ))}
      </div>
    </div>
  );
}
