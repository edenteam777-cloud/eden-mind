"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

export default function NovoTemplatePage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("recibo");
  const [conteudo, setConteudo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (!nome.trim() || !conteudo.trim()) {
      setError("Nome e conteúdo são obrigatórios.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: c } = await supabase
        .from("consultorios")
        .select("id")
        .eq("owner_user_id", user!.id)
        .single();

      const { error: err } = await supabase.from("templates_documentos").insert({
        consultorio_id: c!.id,
        nome,
        categoria,
        conteudo,
        ativo: true,
        padrao_sistema: false,
      });
      if (err) throw err;
      router.push("/documentos/templates");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  function insertPlaceholder(p: string) {
    setConteudo((prev) => prev + p);
  }

  return (
    <div>
      <Topbar title="Novo template" subtitle="Crie um modelo de documento reutilizável" />
      <div style={{ padding: "1.5rem", display: "grid", gridTemplateColumns: "1fr 280px", gap: "1.5rem", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {error && (
            <div style={{ background: "var(--danger-bg)", border: "1px solid #DDB8B5", borderRadius: "var(--radius)", padding: "0.75rem", fontSize: "0.875rem", color: "var(--danger)" }}>
              {error}
            </div>
          )}
          <div>
            <label className="label">Nome do template *</label>
            <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Recibo de pagamento" />
          </div>
          <div>
            <label className="label">Categoria *</label>
            <select className="select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Conteúdo do documento *</label>
            <textarea
              className="textarea"
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              placeholder="Digite o conteúdo do documento. Use os placeholders da coluna à direita para inserir dados dinâmicos."
              style={{ minHeight: 360, fontFamily: "monospace", fontSize: "0.8125rem" }}
            />
          </div>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => router.back()}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
              {loading ? "Salvando..." : "Salvar template"}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: "1.25rem" }}>
          <h3 style={{ marginBottom: "0.875rem" }}>Placeholders disponíveis</h3>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.875rem", lineHeight: 1.5 }}>
            Clique para inserir no conteúdo.
          </p>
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
