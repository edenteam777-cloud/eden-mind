"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Topbar from "@/components/Topbar";

const PLACEHOLDERS = [
  "{{nome_paciente}}", "{{cpf_paciente}}", "{{data_nascimento}}", "{{idade}}",
  "{{nome_psicologo}}", "{{crp}}", "{{especialidade}}", "{{abordagem}}",
  "{{data}}", "{{data_emissao}}", "{{data_emissao_extenso}}", "{{data_sessao}}",
  "{{hora_inicio}}", "{{hora_fim}}", "{{valor}}", "{{valor_extenso}}",
  "{{numero}}", "{{cidade}}", "{{descricao_servico}}", "{{telefone_psicologo}}",
  "{{email_psicologo}}", "{{data_inicio_tratamento}}", "{{frequencia_sessoes}}",
];

const CATEGORIAS = [
  "recibo", "atestado", "declaracao", "laudo", "relatorio",
  "contrato", "encaminhamento", "anamnese", "outro",
];

type Template = {
  id: string;
  nome: string;
  categoria: string;
  conteudo: string;
  ativo: boolean;
  padrao_sistema: boolean;
};

export default function EditarTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("templates_documentos")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => setTemplate(data));
  }, [id]);

  async function handleSave() {
    if (!template) return;
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: err } = await supabase
        .from("templates_documentos")
        .update({ nome: template.nome, categoria: template.categoria, conteudo: template.conteudo, ativo: template.ativo })
        .eq("id", id);
      if (err) throw err;
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  function insertPlaceholder(p: string) {
    setTemplate((t) => t ? { ...t, conteudo: t.conteudo + p } : t);
  }

  if (!template) {
    return (
      <div>
        <Topbar title="Editar template" />
        <div style={{ padding: "2rem", color: "var(--text-muted)" }}>Carregando...</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Editar template" subtitle={template.nome} />
      <div style={{ padding: "1.5rem", display: "grid", gridTemplateColumns: "1fr 280px", gap: "1.5rem", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {error && (
            <div style={{ background: "var(--danger-bg)", border: "1px solid #DDB8B5", borderRadius: "var(--radius)", padding: "0.75rem", fontSize: "0.875rem", color: "var(--danger)" }}>
              {error}
            </div>
          )}
          <div>
            <label className="label">Nome do template</label>
            <input
              className="input"
              value={template.nome}
              onChange={(e) => setTemplate({ ...template, nome: e.target.value })}
              disabled={template.padrao_sistema}
            />
          </div>
          <div>
            <label className="label">Categoria</label>
            <select
              className="select"
              value={template.categoria}
              onChange={(e) => setTemplate({ ...template, categoria: e.target.value })}
              disabled={template.padrao_sistema}
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Conteúdo</label>
            <textarea
              className="textarea"
              value={template.conteudo}
              onChange={(e) => setTemplate({ ...template, conteudo: e.target.value })}
              style={{ minHeight: 400, fontFamily: "monospace", fontSize: "0.8125rem" }}
            />
          </div>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", alignItems: "center" }}>
            {saved && <span style={{ fontSize: "0.875rem", color: "var(--success)" }}>✓ Salvo!</span>}
            <button className="btn btn-ghost" onClick={() => router.back()}>Voltar</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: "1.25rem" }}>
          <h3 style={{ marginBottom: "0.875rem" }}>Placeholders disponíveis</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
            {PLACEHOLDERS.map((p) => (
              <button
                key={p}
                onClick={() => insertPlaceholder(p)}
                style={{
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  padding: "0.375rem 0.625rem",
                  fontSize: "0.75rem",
                  fontFamily: "monospace",
                  color: "var(--brand-700)",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
