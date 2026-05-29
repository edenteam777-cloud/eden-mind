type Questionario = {
  id: string;
  nome: string;
  tipo: string;
  data_aplicacao: string;
  pontuacao_total: number | null;
  interpretacao: string | null;
  observacoes: string | null;
};

const TIPO_BADGE: Record<string, string> = {
  bdi: "badge-yellow",
  bai: "badge-red",
  phq9: "badge-yellow",
  gad7: "badge-yellow",
  dass21: "badge-brand",
  personalizado: "badge-sage",
};

export default function QuestionarioCard({ q }: { q: Questionario }) {
  const formatDate = (d: string) => {
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  };

  return (
    <div className="card" style={{ padding: "1.125rem 1.25rem", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}>
          <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>{q.nome}</span>
          <span className={`badge ${TIPO_BADGE[q.tipo] ?? "badge-gray"}`}>{q.tipo.toUpperCase()}</span>
        </div>
        <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>{formatDate(q.data_aplicacao)}</p>
        {q.interpretacao && (
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>{q.interpretacao}</p>
        )}
        {q.observacoes && (
          <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{q.observacoes}</p>
        )}
      </div>
      {q.pontuacao_total !== null && (
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: "1.75rem", fontWeight: 400, color: "var(--text-primary)", lineHeight: 1 }}>
            {q.pontuacao_total}
          </div>
          <div style={{ fontSize: "0.6875rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>pontos</div>
        </div>
      )}
    </div>
  );
}
