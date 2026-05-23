"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type TipoProntuario = "evolucao" | "anamnese" | "laudo";

export default function ProntuarioEditor({
  pacienteId,
  consultorioId,
  sessaoId,
  tipo,
  existing,
}: {
  pacienteId: string;
  consultorioId: string;
  sessaoId?: string;
  tipo: TipoProntuario;
  existing?: {
    id: string;
    queixa_principal?: string;
    conteudo_trabalhado?: string;
    observacoes_clinicas?: string;
    plano_terapeutico?: string;
    conteudo_livre?: string;
  };
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({
    queixa_principal: existing?.queixa_principal ?? "",
    conteudo_trabalhado: existing?.conteudo_trabalhado ?? "",
    observacoes_clinicas: existing?.observacoes_clinicas ?? "",
    plano_terapeutico: existing?.plano_terapeutico ?? "",
    conteudo_livre: existing?.conteudo_livre ?? "",
  });

  function set(key: keyof typeof fields) {
    return (e: React.ChangeEvent<HTMLTextAreaElement>) =>
      setFields((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSave() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const payload = {
      consultorio_id: consultorioId,
      paciente_id: pacienteId,
      sessao_id: sessaoId ?? null,
      tipo,
      data_registro: new Date().toISOString().split("T")[0],
      queixa_principal: fields.queixa_principal || null,
      conteudo_trabalhado: fields.conteudo_trabalhado || null,
      observacoes_clinicas: fields.observacoes_clinicas || null,
      plano_terapeutico: fields.plano_terapeutico || null,
      conteudo_livre: fields.conteudo_livre || null,
    };

    let err;
    if (existing?.id) {
      ({ error: err } = await supabase.from("prontuarios").update({ ...payload, updated_at: new Date().toISOString() }).eq("id", existing.id));
    } else {
      ({ error: err } = await supabase.from("prontuarios").insert(payload));
    }

    setLoading(false);
    if (err) { setError(err.message); return; }
    router.back();
    router.refresh();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="lgpd-badge">🔒 Dados protegidos — LGPD</span>
      </div>

      {error && <p style={{ color: "var(--danger)", fontSize: "0.875rem" }}>{error}</p>}

      {tipo === "evolucao" ? (
        <>
          <div>
            <label className="label">Queixa principal da sessão</label>
            <textarea className="textarea" value={fields.queixa_principal} onChange={set("queixa_principal")} placeholder="O que o paciente trouxe hoje..." style={{ minHeight: 80 }} />
          </div>
          <div>
            <label className="label">Conteúdo trabalhado</label>
            <textarea className="textarea" value={fields.conteudo_trabalhado} onChange={set("conteudo_trabalhado")} placeholder="O que foi abordado durante a sessão..." style={{ minHeight: 100 }} />
          </div>
          <div>
            <label className="label">Observações clínicas</label>
            <textarea className="textarea" value={fields.observacoes_clinicas} onChange={set("observacoes_clinicas")} placeholder="Humor, comportamento, hipóteses diagnósticas..." style={{ minHeight: 80 }} />
          </div>
          <div>
            <label className="label">Plano terapêutico / Próximos passos</label>
            <textarea className="textarea" value={fields.plano_terapeutico} onChange={set("plano_terapeutico")} placeholder="Encaminhamentos, tarefas, objetivos para próxima sessão..." style={{ minHeight: 80 }} />
          </div>
        </>
      ) : (
        <div>
          <label className="label">
            {tipo === "anamnese" ? "Anamnese inicial" : "Conteúdo do laudo"}
          </label>
          <textarea
            className="textarea"
            value={fields.conteudo_livre}
            onChange={set("conteudo_livre")}
            placeholder={tipo === "anamnese" ? "Histórico do paciente, queixa principal, histórico familiar..." : "Conteúdo do laudo..."}
            style={{ minHeight: 300 }}
          />
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
        <button className="btn btn-secondary" onClick={() => router.back()}>Cancelar</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
          {loading ? "Salvando..." : "Salvar registro"}
        </button>
      </div>
    </div>
  );
}
