"use client";
import { useState } from "react";
import { formatDate } from "@/lib/format";

type Prontuario = {
  id: string;
  data_registro: string;
  tipo: string;
  queixa_principal?: string | null;
  conteudo_trabalhado?: string | null;
  observacoes_clinicas?: string | null;
  plano_terapeutico?: string | null;
  conteudo_livre?: string | null;
};

const TIPO_BADGE: Record<string, string> = {
  evolucao: "badge-blue",
  anamnese: "badge-brand",
  laudo: "badge-yellow",
  documento: "badge-gray",
};

const TIPO_LABEL: Record<string, string> = {
  evolucao: "Evolução",
  anamnese: "Anamnese",
  laudo: "Laudo",
  documento: "Documento",
};

export default function ProntuarioCard({ prontuario }: { prontuario: Prontuario }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card" style={{ padding: "1.25rem" }}>
      <div
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span className={`badge ${TIPO_BADGE[prontuario.tipo] ?? "badge-gray"}`}>
            {TIPO_LABEL[prontuario.tipo] ?? prontuario.tipo}
          </span>
          <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>
            {formatDate(prontuario.data_registro)}
          </span>
        </div>
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s", color: "var(--text-muted)" }}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>

      {expanded && (
        <div style={{ marginTop: "1rem", borderTop: "1px solid var(--border)", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {prontuario.tipo === "evolucao" ? (
            <>
              {prontuario.queixa_principal && <Section title="Queixa principal" content={prontuario.queixa_principal} />}
              {prontuario.conteudo_trabalhado && <Section title="Conteúdo trabalhado" content={prontuario.conteudo_trabalhado} />}
              {prontuario.observacoes_clinicas && <Section title="Observações clínicas" content={prontuario.observacoes_clinicas} />}
              {prontuario.plano_terapeutico && <Section title="Plano terapêutico" content={prontuario.plano_terapeutico} />}
            </>
          ) : (
            prontuario.conteudo_livre && <Section title="Conteúdo" content={prontuario.conteudo_livre} />
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.25rem" }}>{title}</p>
      <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{content}</p>
    </div>
  );
}
