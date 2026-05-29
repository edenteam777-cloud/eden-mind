"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Topbar from "@/components/Topbar";
import FormCard from "@/components/FormCard";
import PhoneInput from "@/components/PhoneInput";

type Tab = "consultorio" | "horarios" | "financeiro" | "portal" | "notificacoes" | "documentos" | "lgpd";

type Config = {
  id: string;
  nome_consultorio: string; crp: string; especialidade: string; abordagem: string;
  telefone: string; email: string; endereco: string; cidade: string; estado: string;
  horario_abertura: string; horario_fechamento: string;
  duracao_sessao_min: number; intervalo_min: number;
  valor_sessao_padrao: string;
  slug: string; atende_presencial: boolean; atende_online: boolean;
};

export default function ConfiguracoesPage() {
  const [tab, setTab] = useState<Tab>("consultorio");
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("consultorios").select("*").eq("owner_user_id", user.id).single().then(({ data }) => {
        if (data) setConfig({
          id: data.id,
          nome_consultorio: data.nome_consultorio ?? "",
          crp: data.crp ?? "",
          especialidade: data.especialidade ?? "",
          abordagem: data.abordagem ?? "",
          telefone: data.telefone ?? "",
          email: data.email ?? "",
          endereco: data.endereco ?? "",
          cidade: data.cidade ?? "",
          estado: data.estado ?? "",
          horario_abertura: data.horario_abertura ?? "08:00",
          horario_fechamento: data.horario_fechamento ?? "20:00",
          duracao_sessao_min: data.duracao_sessao_min ?? 50,
          intervalo_min: data.intervalo_min ?? 10,
          valor_sessao_padrao: data.valor_sessao_padrao != null ? String(data.valor_sessao_padrao) : "",
          slug: data.slug ?? "",
          atende_presencial: data.atende_presencial ?? true,
          atende_online: data.atende_online ?? true,
        });
      });
    });
  }, []);

  function set(key: keyof Config, value: string | number | boolean) {
    setConfig((c) => c ? { ...c, [key]: value } : c);
  }

  async function handleSave() {
    if (!config) return;
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("consultorios").update({
        nome_consultorio: config.nome_consultorio,
        crp: config.crp || null,
        especialidade: config.especialidade || null,
        abordagem: config.abordagem || null,
        telefone: config.telefone || null,
        email: config.email || null,
        endereco: config.endereco || null,
        cidade: config.cidade || null,
        estado: config.estado || null,
        horario_abertura: config.horario_abertura,
        horario_fechamento: config.horario_fechamento,
        duracao_sessao_min: config.duracao_sessao_min,
        intervalo_min: config.intervalo_min,
        valor_sessao_padrao: config.valor_sessao_padrao ? parseFloat(config.valor_sessao_padrao) : 0,
        slug: config.slug || null,
        atende_presencial: config.atende_presencial,
        atende_online: config.atende_online,
      }).eq("id", config.id);
      if (err) throw err;
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "consultorio", label: "Consultório" },
    { key: "horarios", label: "Horários" },
    { key: "financeiro", label: "Financeiro" },
    { key: "portal", label: "Portal" },
    { key: "notificacoes", label: "Notificações" },
    { key: "documentos", label: "Documentos" },
    { key: "lgpd", label: "LGPD e Conformidade" },
  ];

  if (!config) return (
    <div>
      <Topbar title="Configurações" />
      <div style={{ padding: "2rem", color: "var(--text-muted)" }}>Carregando...</div>
    </div>
  );

  return (
    <div>
      <Topbar title="Configurações" />
      <div style={{ padding: "1.5rem", maxWidth: 720 }}>
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: "1.5rem", overflowX: "auto" }}>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: "0.625rem 1.25rem",
                fontSize: "0.875rem",
                fontWeight: tab === t.key ? 600 : 400,
                color: tab === t.key ? "var(--brand-700)" : "var(--text-muted)",
                borderBottom: tab === t.key ? "2px solid var(--brand-600)" : "2px solid transparent",
                background: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                whiteSpace: "nowrap",
                marginBottom: -1,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ background: "var(--danger-bg)", border: "1px solid #F5C2C7", borderRadius: "var(--radius)", padding: "0.75rem 1rem", marginBottom: "1.25rem", fontSize: "0.875rem", color: "var(--danger)" }}>
            {error}
          </div>
        )}

        {tab === "consultorio" && (
          <FormCard title="Dados do consultório">
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="label">Nome do consultório</label>
                <input className="input" value={config.nome_consultorio} onChange={(e) => set("nome_consultorio", e.target.value)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">CRP</label>
                  <input className="input" value={config.crp} onChange={(e) => set("crp", e.target.value)} />
                </div>
                <div>
                  <label className="label">Especialidade</label>
                  <input className="input" value={config.especialidade} onChange={(e) => set("especialidade", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Abordagem teórica</label>
                <input className="input" value={config.abordagem} onChange={(e) => set("abordagem", e.target.value)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Telefone</label>
                  <PhoneInput value={config.telefone} onChange={(v) => set("telefone", v)} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" value={config.email} onChange={(e) => set("email", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Endereço</label>
                <input className="input" value={config.endereco} onChange={(e) => set("endereco", e.target.value)} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Cidade</label>
                  <input className="input" value={config.cidade} onChange={(e) => set("cidade", e.target.value)} />
                </div>
                <div>
                  <label className="label">Estado</label>
                  <input className="input" value={config.estado} onChange={(e) => set("estado", e.target.value)} placeholder="SP" maxLength={2} />
                </div>
              </div>
            </div>
          </FormCard>
        )}

        {tab === "horarios" && (
          <FormCard title="Horários de atendimento">
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Abertura</label>
                  <input type="time" className="input" value={config.horario_abertura} onChange={(e) => set("horario_abertura", e.target.value)} />
                </div>
                <div>
                  <label className="label">Fechamento</label>
                  <input type="time" className="input" value={config.horario_fechamento} onChange={(e) => set("horario_fechamento", e.target.value)} />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Duração da sessão</label>
                  <select className="select" value={config.duracao_sessao_min} onChange={(e) => set("duracao_sessao_min", Number(e.target.value))}>
                    <option value={30}>30 minutos</option>
                    <option value={40}>40 minutos</option>
                    <option value={50}>50 minutos</option>
                    <option value={60}>60 minutos</option>
                  </select>
                </div>
                <div>
                  <label className="label">Intervalo entre sessões</label>
                  <select className="select" value={config.intervalo_min} onChange={(e) => set("intervalo_min", Number(e.target.value))}>
                    <option value={5}>5 minutos</option>
                    <option value={10}>10 minutos</option>
                    <option value={15}>15 minutos</option>
                  </select>
                </div>
              </div>
            </div>
          </FormCard>
        )}

        {tab === "financeiro" && (
          <FormCard title="Configurações financeiras">
            <div>
              <label className="label">Valor padrão da sessão (R$)</label>
              <input type="number" step="0.01" min="0" className="input" value={config.valor_sessao_padrao} onChange={(e) => set("valor_sessao_padrao", e.target.value)} placeholder="0.00" style={{ maxWidth: 200 }} />
            </div>
          </FormCard>
        )}

        {tab === "portal" && (
          <FormCard title="Portal público">
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="label">URL do portal (slug)</label>
                <input className="input" value={config.slug} onChange={(e) => set("slug", e.target.value)} />
                {config.slug && (
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.375rem" }}>
                    Seu portal: <a href={`/${config.slug}`} target="_blank" style={{ color: "var(--brand-600)" }}>/{config.slug}</a>
                  </p>
                )}
              </div>
              <div>
                <label className="label">Modalidades aceitas</label>
                <div style={{ display: "flex", gap: "1.5rem", marginTop: "0.25rem" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                    <input type="checkbox" checked={config.atende_presencial} onChange={(e) => set("atende_presencial", e.target.checked)} />
                    Presencial
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                    <input type="checkbox" checked={config.atende_online} onChange={(e) => set("atende_online", e.target.checked)} />
                    Online
                  </label>
                </div>
              </div>
            </div>
          </FormCard>
        )}

        {tab === "notificacoes" && (
          <FormCard title="Notificações automáticas">
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem", padding: "1rem", background: "var(--brand-50)", borderRadius: "var(--radius)", border: "1px solid var(--brand-200)" }}>
                <span style={{ fontSize: "1.25rem" }}>🔔</span>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: "0.375rem" }}>Em breve: Lembretes automáticos</p>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Integração com N8N para envio automático de lembretes de sessão via WhatsApp e email, com antecedência configurável.
                  </p>
                </div>
              </div>
              <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Entre em contato para saber mais sobre integrações avançadas.</p>
            </div>
          </FormCard>
        )}

        {tab === "documentos" && (
          <FormCard title="Templates de documentos">
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                Gerencie os modelos de recibos, atestados, declarações e outros documentos do seu consultório.
              </p>
              <a href="/documentos/templates" className="btn btn-secondary" style={{ width: "fit-content" }}>
                Gerenciar templates →
              </a>
            </div>
          </FormCard>
        )}

        {tab === "lgpd" && (
          <FormCard title="LGPD e Conformidade">
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem", padding: "1rem", background: "var(--sage-50)", borderRadius: "var(--radius)", border: "1px solid var(--sage-100)" }}>
                <span style={{ fontSize: "1.25rem" }}>✓</span>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: "0.25rem", color: "var(--sage-700)" }}>Em conformidade</p>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    CFP Resolução 06/2019 (documentos psicológicos) e CFP Resolução 09/2024 (uso de IA em psicologia).
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.875rem 1rem", background: "var(--bg-subtle)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div>
                  <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>Usar IA para sugerir notas clínicas</p>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>Em breve — integração futura conforme CFP 09/2024</p>
                </div>
                <input type="checkbox" disabled style={{ opacity: 0.4 }} />
              </div>
              <hr className="divider" />
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-secondary)" }}>Direitos LGPD</p>
                <button className="btn btn-secondary" style={{ width: "fit-content" }}>
                  Exportar todos os dados do consultório
                </button>
                <button className="btn btn-secondary" style={{ width: "fit-content", color: "var(--danger)" }}>
                  Solicitar exclusão de dados de paciente
                </button>
              </div>
            </div>
          </FormCard>
        )}

        {tab !== "notificacoes" && tab !== "documentos" && tab !== "lgpd" && (
          <div style={{ marginTop: "1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", justifyContent: "flex-end" }}>
            {saved && <span style={{ fontSize: "0.875rem", color: "var(--success)" }}>✓ Salvo com sucesso!</span>}
            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
              {loading ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
