"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type Template = { id: string; nome: string; categoria: string; conteudo: string };
type Paciente = { id: string; nome: string; cpf: string | null; data_nascimento: string | null };
type Consultorio = { id: string; nome_consultorio: string; crp: string | null; telefone: string | null; email: string | null; cidade: string | null };
type Profile = { nome: string | null };

function renderizarTemplate(conteudo: string, dados: Record<string, string>): string {
  return conteudo.replace(/\{\{(\w+)\}\}/g, (_, key) => dados[key] ?? `{{${key}}}`);
}

export default function GerarDocumentoModal({
  pacienteId,
  onClose,
}: {
  pacienteId: string;
  onClose: () => void;
}) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [preview, setPreview] = useState("");
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [consultorio, setConsultorio] = useState<Consultorio | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      Promise.all([
        supabase.from("consultorios").select("id, nome_consultorio, crp, telefone, email, cidade").eq("owner_user_id", user.id).single(),
        supabase.from("profiles").select("nome").eq("id", user.id).single(),
        supabase.from("pacientes").select("id, nome, cpf, data_nascimento").eq("id", pacienteId).single(),
      ]).then(([{ data: c }, { data: p }, { data: pac }]) => {
        setConsultorio(c);
        setProfile(p);
        setPaciente(pac);
        if (c) {
          supabase.from("templates_documentos").select("id, nome, categoria, conteudo").eq("consultorio_id", c.id).eq("ativo", true).order("nome").then(({ data: t }) => {
            setTemplates(t ?? []);
          });
        }
      });
    });
  }, [pacienteId]);

  useEffect(() => {
    if (!templateId || !paciente || !consultorio || !profile) return;
    const tmpl = templates.find((t) => t.id === templateId);
    if (!tmpl) return;
    const hoje = new Date();
    const dados: Record<string, string> = {
      nome_paciente: paciente.nome,
      cpf_paciente: paciente.cpf ?? "",
      nome_psicologo: profile.nome ?? "",
      crp: consultorio.crp ?? "",
      telefone_psicologo: consultorio.telefone ?? "",
      email_psicologo: consultorio.email ?? "",
      cidade: consultorio.cidade ?? "",
      data: hoje.toLocaleDateString("pt-BR"),
      data_emissao: hoje.toLocaleDateString("pt-BR"),
      data_emissao_extenso: hoje.toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
      ...extras,
    };
    setPreview(renderizarTemplate(tmpl.conteudo, dados));
  }, [templateId, templates, paciente, consultorio, profile, extras]);

  const templateSelecionado = templates.find((t) => t.id === templateId);
  const placeholdersRestantes = templateSelecionado
    ? [...new Set([...templateSelecionado.conteudo.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).filter((k) => !["nome_paciente", "cpf_paciente", "nome_psicologo", "crp", "telefone_psicologo", "email_psicologo", "cidade", "data", "data_emissao", "data_emissao_extenso"].includes(k)))]
    : [];

  async function handleSalvar() {
    if (!templateId || !paciente || !consultorio) return;
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.from("documentos_gerados").insert({
        consultorio_id: consultorio.id,
        paciente_id: pacienteId,
        template_id: templateId,
        categoria: templateSelecionado!.categoria,
        titulo: templateSelecionado!.nome,
        conteudo_renderizado: preview,
        data_emissao: new Date().toISOString().split("T")[0],
      });
      setSaved(true);
      setTimeout(() => onClose(), 1500);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ position: "absolute", inset: 0, background: "rgb(0 0 0 / 0.4)", backdropFilter: "blur(4px)" }} />
      <div
        className="card"
        style={{ position: "relative", width: "100%", maxWidth: 760, maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column" }}
      >
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Gerar documento</h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm">✕</button>
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: "1.5rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="label">Template</label>
              <select className="select" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                <option value="">Selecionar modelo</option>
                {templates.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </div>

            {placeholdersRestantes.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-secondary)" }}>Dados adicionais</p>
                {placeholdersRestantes.map((k) => (
                  <div key={k}>
                    <label className="label">{k.replace(/_/g, " ")}</label>
                    <input
                      className="input"
                      value={extras[k] ?? ""}
                      onChange={(e) => setExtras((x) => ({ ...x, [k]: e.target.value }))}
                      placeholder={`{{${k}}}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.625rem" }}>Preview</p>
            <div
              style={{
                background: "var(--bg-subtle)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                padding: "1rem",
                fontFamily: "monospace",
                fontSize: "0.75rem",
                whiteSpace: "pre-wrap",
                minHeight: 280,
                maxHeight: 380,
                overflow: "auto",
                color: "var(--text-secondary)",
                lineHeight: 1.7,
              }}
            >
              {preview || "Selecione um template para ver o preview."}
            </div>
          </div>
        </div>

        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid var(--border)", display: "flex", gap: "0.75rem", justifyContent: "flex-end", alignItems: "center" }}>
          {saved && <span style={{ fontSize: "0.875rem", color: "var(--success)" }}>✓ Documento salvo!</span>}
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSalvar} disabled={!templateId || loading}>
            {loading ? "Salvando..." : "Salvar documento"}
          </button>
        </div>
      </div>
    </div>
  );
}
