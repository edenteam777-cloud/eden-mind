"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EdenMindLogo from "@/components/EdenMindLogo";
import PhoneInput from "@/components/PhoneInput";
import { generateSlug } from "@/lib/slug";
import { criarTemplatesPadrao } from "@/lib/templates-padrao";

type FormData = {
  nome_consultorio: string;
  crp: string;
  especialidade: string;
  abordagem: string;
  horario_abertura: string;
  horario_fechamento: string;
  duracao_sessao_min: number;
  intervalo_min: number;
  valor_sessao_padrao: string;
  slug: string;
  atende_presencial: boolean;
  atende_online: boolean;
  telefone: string;
};

export default function SetupConsultorioPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormData>({
    nome_consultorio: "",
    crp: "",
    especialidade: "",
    abordagem: "",
    horario_abertura: "08:00",
    horario_fechamento: "20:00",
    duracao_sessao_min: 50,
    intervalo_min: 10,
    valor_sessao_padrao: "",
    slug: "",
    atende_presencial: true,
    atende_online: true,
    telefone: "",
  });

  function set(key: keyof FormData, value: string | number | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleNomeChange(nome: string) {
    set("nome_consultorio", nome);
    if (!form.slug || form.slug === generateSlug(form.nome_consultorio)) {
      set("slug", generateSlug(nome));
    }
  }

  function nextStep() {
    if (step === 1) {
      if (!form.nome_consultorio.trim()) { setError("Nome do consultório é obrigatório."); return; }
    }
    setError("");
    setStep((s) => (s + 1) as 1 | 2 | 3);
  }

  async function handleSubmit() {
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data: consultorio, error: err } = await supabase
        .from("consultorios")
        .insert({
          owner_user_id: user.id,
          nome_consultorio: form.nome_consultorio,
          slug: form.slug || generateSlug(form.nome_consultorio),
          crp: form.crp || null,
          especialidade: form.especialidade || null,
          abordagem: form.abordagem || null,
          horario_abertura: form.horario_abertura,
          horario_fechamento: form.horario_fechamento,
          duracao_sessao_min: form.duracao_sessao_min,
          intervalo_min: form.intervalo_min,
          valor_sessao_padrao: form.valor_sessao_padrao ? parseFloat(form.valor_sessao_padrao) : 0,
          atende_presencial: form.atende_presencial,
          atende_online: form.atende_online,
          telefone: form.telefone || null,
        })
        .select("id")
        .single();

      if (err) throw err;

      await supabase.from("profiles").upsert(
        { id: user.id, consultorio_id: consultorio!.id, role: "admin" },
        { onConflict: "id" }
      );

      await criarTemplatesPadrao(consultorio!.id, supabase);

      router.push("/dashboard");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao criar consultório");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
    }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <EdenMindLogo size={40} />
          <h1 style={{ marginTop: "1rem", marginBottom: "0.25rem" }}>Configurar consultório</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Configure seu espaço terapêutico digital
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem" }}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                flex: 1, height: 4, borderRadius: 99,
                background: s <= step ? "var(--brand-600)" : "var(--border)",
                transition: "background 0.2s",
              }}
            />
          ))}
        </div>
        <p style={{ textAlign: "center", fontSize: "0.8125rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Etapa {step} de 3
        </p>

        <div className="card" style={{ padding: "1.75rem" }}>
          {error && (
            <div style={{ background: "var(--danger-bg)", border: "1px solid #F5C2C7", borderRadius: "var(--radius)", padding: "0.75rem", marginBottom: "1.25rem", fontSize: "0.875rem", color: "var(--danger)" }}>
              {error}
            </div>
          )}

          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 style={{ marginBottom: "0.25rem" }}>Identificação</h2>
              <div>
                <label className="label">Nome do consultório *</label>
                <input className="input" value={form.nome_consultorio} onChange={(e) => handleNomeChange(e.target.value)} placeholder="Ex: Consultório Mente Sã" />
              </div>
              <div>
                <label className="label">CRP</label>
                <input className="input" value={form.crp} onChange={(e) => set("crp", e.target.value)} placeholder="Ex: 06/123456" />
              </div>
              <div>
                <label className="label">Especialidade</label>
                <input className="input" value={form.especialidade} onChange={(e) => set("especialidade", e.target.value)} placeholder="Ex: Psicologia Clínica" />
              </div>
              <div>
                <label className="label">Abordagem teórica</label>
                <input className="input" value={form.abordagem} onChange={(e) => set("abordagem", e.target.value)} placeholder="Ex: TCC, Psicanálise, Humanista..." />
              </div>
              <div>
                <label className="label">Telefone de contato</label>
                <PhoneInput value={form.telefone} onChange={(v) => set("telefone", v)} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 style={{ marginBottom: "0.25rem" }}>Horários</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label className="label">Abertura</label>
                  <input type="time" className="input" value={form.horario_abertura} onChange={(e) => set("horario_abertura", e.target.value)} />
                </div>
                <div>
                  <label className="label">Fechamento</label>
                  <input type="time" className="input" value={form.horario_fechamento} onChange={(e) => set("horario_fechamento", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Duração da sessão</label>
                <select className="select" value={form.duracao_sessao_min} onChange={(e) => set("duracao_sessao_min", Number(e.target.value))}>
                  <option value={30}>30 minutos</option>
                  <option value={40}>40 minutos</option>
                  <option value={50}>50 minutos</option>
                  <option value={60}>60 minutos</option>
                </select>
              </div>
              <div>
                <label className="label">Intervalo entre sessões</label>
                <select className="select" value={form.intervalo_min} onChange={(e) => set("intervalo_min", Number(e.target.value))}>
                  <option value={5}>5 minutos</option>
                  <option value={10}>10 minutos</option>
                  <option value={15}>15 minutos</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 style={{ marginBottom: "0.25rem" }}>Portal e Financeiro</h2>
              <div>
                <label className="label">Valor padrão da sessão (R$)</label>
                <input type="number" step="0.01" min="0" className="input" value={form.valor_sessao_padrao} onChange={(e) => set("valor_sessao_padrao", e.target.value)} placeholder="Ex: 150.00" />
              </div>
              <div>
                <label className="label">URL do portal público</label>
                <input className="input" value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="meu-consultorio" />
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                  Seu portal: <strong>/{form.slug || "meu-consultorio"}</strong>
                </p>
              </div>
              <div>
                <label className="label">Modalidades de atendimento</label>
                <div style={{ display: "flex", gap: "1.5rem", marginTop: "0.25rem" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                    <input type="checkbox" checked={form.atende_presencial} onChange={(e) => set("atende_presencial", e.target.checked)} />
                    Presencial
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                    <input type="checkbox" checked={form.atende_online} onChange={(e) => set("atende_online", e.target.checked)} />
                    Online
                  </label>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "1.75rem" }}>
            {step > 1 && (
              <button className="btn btn-ghost" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)} disabled={loading}>
                Voltar
              </button>
            )}
            {step < 3 ? (
              <button className="btn btn-primary" onClick={nextStep}>Próximo</button>
            ) : (
              <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                {loading ? "Criando..." : "Criar consultório"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
