import { useState, useEffect, type FormEvent } from "react";
import "./Semana.css";

interface Ritual {
  id: string;
  week_id: string;
  date: string;
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  analysis: string;
}

function getWeekId(date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split("T")[0];
}

function formatDatePtBr(date = new Date()): string {
  return date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const QUESTIONS = [
  { key: "q1", badge: "wsBadge--amber", num: "1", label: "O que me propus a fazer essa semana?", placeholder: "Principais compromissos da semana..." },
  { key: "q2", badge: "wsBadge--red",   num: "2", label: "O que não fiz — e por quê?",           placeholder: "Sem julgamento. Faltou info? Travou no vago?" },
  { key: "q3", badge: "wsBadge--blue",  num: "3", label: "O que está travado agora?",             placeholder: "O que você está evitando ou empurrando?" },
  { key: "q4", badge: "wsBadge--green", num: "4", label: "Quais são os 3 próximos passos da semana que vem?", placeholder: "Concretos e pequenos. Não 'montar FigJam' — mas 'abrir FigJam e jogar os 3 fluxos'..." },
  { key: "q5", badge: "wsBadge--purple",num: "5", label: "O que preciso comunicar pro time ou gestor?", placeholder: "Quem precisa saber antes de você terminar?" },
] as const;

type QuestionKey = "q1" | "q2" | "q3" | "q4" | "q5";

export default function Semana() {
  const currentWeekId = getWeekId();

  const [answers, setAnswers] = useState<Record<QuestionKey, string>>({ q1: "", q2: "", q3: "", q4: "", q5: "" });
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const rituals: Ritual[] = JSON.parse(localStorage.getItem("lv:rituals") || "[]");
      const thisWeek = rituals.find(r => r.week_id === currentWeekId);
      if (thisWeek) {
        setAnswers({ q1: thisWeek.q1, q2: thisWeek.q2, q3: thisWeek.q3, q4: thisWeek.q4, q5: thisWeek.q5 });
        setAnalysis(thisWeek.analysis);
        setSaved(true);
      }
    } catch { /* ignore */ }
  }, [currentWeekId]);

  function setAnswer(key: QuestionKey, value: string) {
    setAnswers(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saved) return;
    setLoading(true);
    setError("");

    const respostas = `Semana de ${currentWeekId}

1. O que me propus a fazer essa semana?
${answers.q1}

2. O que não fiz — e por quê?
${answers.q2}

3. O que está travado agora?
${answers.q3}

4. Quais são os 3 próximos passos da semana que vem?
${answers.q4}

5. O que preciso comunicar pro time ou gestor?
${answers.q5}`;

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ respostas }),
      });

      if (res.status === 401) throw new Error("Sessão expirada. Saia e entre de novo no Workspace.");
      if (!res.ok) {
        const errData = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(errData?.error || `Erro ${res.status}`);
      }

      const data = await res.json() as { analysis: string };
      const aiText = data.analysis;
      setAnalysis(aiText);

      const ritual: Ritual = {
        id: Date.now().toString(),
        week_id: currentWeekId,
        date: new Date().toISOString(),
        ...answers,
        analysis: aiText,
      };

      const existing: Ritual[] = JSON.parse(localStorage.getItem("lv:rituals") || "[]");
      const updated = [...existing.filter(r => r.week_id !== currentWeekId), ritual];
      localStorage.setItem("lv:rituals", JSON.stringify(updated));
      setSaved(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao analisar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wsSemanaPage">
      <div className="wsPageHeader">
        <h1 className="wsPageTitle">Ritual de sexta</h1>
        <p className="wsPageSubtitle">{formatDatePtBr()}</p>
      </div>

      <form className="wsSemanaForm" onSubmit={handleSubmit}>
        {QUESTIONS.map(q => (
          <div key={q.key} className="wsSemanaQuestion">
            <div className="wsSemanaQuestionLabel">
              <span className={`wsBadge ${q.badge}`}>{q.num}</span>
              <span className="wsSemanaQuestionText">{q.label}</span>
            </div>
            <textarea
              className="wsSemanaTextarea"
              value={answers[q.key]}
              onChange={e => setAnswer(q.key, e.target.value)}
              placeholder={q.placeholder}
              rows={3}
              disabled={saved}
            />
          </div>
        ))}

        {error && <p className="wsSemanaError">{error}</p>}

        <button
          type="submit"
          className={`wsSemanaBtn${saved ? " wsSemanaBtn--saved" : ""}`}
          disabled={saved || loading}
        >
          {loading ? "Analisando..." : saved ? "Salvo ✓" : "Analisar com IA ↗"}
        </button>
      </form>

      {analysis && (
        <div className="wsSemanaAnalysis">
          <p className="wsSemanaAnalysisLabel">Análise</p>
          <p className="wsSemanaAnalysisText">{analysis}</p>
        </div>
      )}
    </div>
  );
}

