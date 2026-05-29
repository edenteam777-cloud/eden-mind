"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EdenMindLogo from "@/components/EdenMindLogo";

type Anamnese = {
  id: string;
  tipo: string;
  status: string;
  pacientes: { nome: string } | null;
  consultorios: { nome_consultorio: string; profiles?: { nome: string }[] } | null;
};

type FormData = {
  queixa_principal: string;
  motivo_busca: string;
  historico_medico: string;
  medicacoes_atuais: string;
  alergias: string;
  uso_substancias: string;
  historico_psiquiatrico: string;
  internacoes: string;
  composicao_familiar: string;
  relacao_familiar: string;
  historico_familiar_saude_mental: string;
  ocupacao: string;
  rotina: string;
  rede_apoio: string;
  humor_geral: string;
  sono: string;
  apetite: string;
  ideacao_suicida: string;
  religiao_espiritualidade: string;
  valores: string;
  expectativas: string;
  experiencia_anterior: string;
  ja_fez_terapia: boolean;
};

const ETAPAS = [
  {
    titulo: "Identificação",
    descricao: "Conte-nos o motivo da sua busca por atendimento.",
    campos: [
      { key: "queixa_principal", label: "Queixa principal", type: "textarea", placeholder: "Descreva brevemente o que te trouxe até aqui..." },
      { key: "motivo_busca", label: "Motivo da busca", type: "textarea", placeholder: "O que espera do processo terapêutico?" },
    ],
  },
  {
    titulo: "Saúde",
    descricao: "Informações sobre sua saúde física e histórico médico.",
    campos: [
      { key: "historico_medico", label: "Histórico médico relevante", type: "textarea", placeholder: "Cirurgias, doenças crônicas, diagnósticos..." },
      { key: "medicacoes_atuais", label: "Medicações em uso", type: "textarea", placeholder: "Nome, dose, frequência..." },
      { key: "alergias", label: "Alergias", type: "input", placeholder: "Medicamentos, alimentos, outros..." },
      { key: "uso_substancias", label: "Uso de substâncias", type: "textarea", placeholder: "Álcool, cigarro, outras substâncias..." },
      { key: "historico_psiquiatrico", label: "Histórico psiquiátrico", type: "textarea", placeholder: "Diagnósticos anteriores, tratamentos..." },
      { key: "internacoes", label: "Internações", type: "textarea", placeholder: "Motivo, período, local..." },
    ],
  },
  {
    titulo: "Família",
    descricao: "Um pouco sobre sua história familiar.",
    campos: [
      { key: "composicao_familiar", label: "Composição familiar", type: "textarea", placeholder: "Com quem vive, estrutura familiar..." },
      { key: "relacao_familiar", label: "Relações familiares", type: "textarea", placeholder: "Como são suas relações com a família?" },
      { key: "historico_familiar_saude_mental", label: "Histórico familiar de saúde mental", type: "textarea", placeholder: "Alguém da família com transtornos diagnosticados?" },
    ],
  },
  {
    titulo: "Vida atual",
    descricao: "Como está seu dia a dia neste momento.",
    campos: [
      { key: "ocupacao", label: "Ocupação", type: "input", placeholder: "Profissão, estudos..." },
      { key: "rotina", label: "Rotina", type: "textarea", placeholder: "Como é um dia típico seu?" },
      { key: "rede_apoio", label: "Rede de apoio", type: "textarea", placeholder: "Amigos, família, com quem você conta?" },
    ],
  },
  {
    titulo: "Vida emocional",
    descricao: "Sobre seu estado emocional atual.",
    campos: [
      { key: "humor_geral", label: "Humor geral", type: "textarea", placeholder: "Como você descreveria seu estado emocional?" },
      { key: "sono", label: "Sono", type: "textarea", placeholder: "Qualidade, duração, dificuldades..." },
      { key: "apetite", label: "Apetite", type: "textarea", placeholder: "Mudanças, padrões..." },
      { key: "ideacao_suicida", label: "Pensamentos de autolesão ou suicídio", type: "textarea", placeholder: "Presente, passado, pensamentos recorrentes..." },
      { key: "religiao_espiritualidade", label: "Espiritualidade / Religião", type: "input", placeholder: "Se relevante para você..." },
      { key: "valores", label: "Valores e crenças", type: "textarea", placeholder: "O que é mais importante para você?" },
    ],
  },
  {
    titulo: "Tratamento",
    descricao: "Suas expectativas e experiências anteriores.",
    campos: [
      { key: "ja_fez_terapia", label: "Já fez terapia antes?", type: "checkbox" },
      { key: "experiencia_anterior", label: "Experiência anterior", type: "textarea", placeholder: "Como foi? Por que encerrou?" },
      { key: "expectativas", label: "Expectativas", type: "textarea", placeholder: "O que espera deste processo?" },
    ],
  },
];

export default function AnamnsePublicaPage() {
  const params = useParams();
  const token = params.token as string;

  const [anamnese, setAnamnese] = useState<Anamnese | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [concluida, setConcluida] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [form, setForm] = useState<FormData>({
    queixa_principal: "", motivo_busca: "", historico_medico: "",
    medicacoes_atuais: "", alergias: "", uso_substancias: "",
    historico_psiquiatrico: "", internacoes: "", composicao_familiar: "",
    relacao_familiar: "", historico_familiar_saude_mental: "", ocupacao: "",
    rotina: "", rede_apoio: "", humor_geral: "", sono: "", apetite: "",
    ideacao_suicida: "", religiao_espiritualidade: "", valores: "",
    expectativas: "", experiencia_anterior: "", ja_fez_terapia: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("anamneses")
      .select("id, tipo, status, pacientes(nome), consultorios(nome_consultorio)")
      .eq("link_paciente", token)
      .single()
      .then(({ data, error }) => {
        if (error || !data) { setNotFound(true); return; }
        setAnamnese(data as unknown as Anamnese);
        if (data.status === "preenchida") setConcluida(true);
      });
  }, [token]);

  async function saveProgress(finish = false) {
    if (!anamnese) return;
    setSaving(true);
    const supabase = createClient();
    const update: Record<string, unknown> = { ...form };
    if (finish) {
      update.status = "preenchida";
      update.preenchida_em = new Date().toISOString();
    }
    await supabase.from("anamneses").update(update).eq("id", anamnese.id);
    setSaving(false);
    if (finish) setConcluida(true);
  }

  function setField(key: string, value: string | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  if (notFound) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--bg)", padding: "2rem" }}>
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <EdenMindLogo size={40} />
          <h2 style={{ marginTop: "1.5rem", marginBottom: "0.75rem" }}>Link não encontrado</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem" }}>
            Este link de anamnese é inválido ou expirou. Entre em contato com seu psicólogo.
          </p>
        </div>
      </main>
    );
  }

  if (!anamnese) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--bg)" }}>
        <p style={{ color: "var(--text-muted)" }}>Carregando...</p>
      </main>
    );
  }

  if (concluida) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--bg)", padding: "2rem" }}>
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <EdenMindLogo size={48} />
          <h1 style={{ marginTop: "1.5rem", marginBottom: "0.75rem" }}>Anamnese concluída</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9375rem", lineHeight: 1.6 }}>
            Obrigado por preencher a anamnese. Seu psicólogo terá acesso a estas informações antes da sua próxima sessão.
          </p>
          <p style={{ marginTop: "1.5rem", fontSize: "0.8125rem", color: "var(--text-muted)" }}>
            Você pode fechar esta janela.
          </p>
        </div>
      </main>
    );
  }

  const consultorioNome = (anamnese.consultorios as unknown as { nome_consultorio: string } | null)?.nome_consultorio ?? "Consultório";
  const etapaAtual = ETAPAS[etapa];
  const isUltimaEtapa = etapa === ETAPAS.length - 1;

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "var(--bg)", padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <EdenMindLogo size={36} />
          <p style={{ marginTop: "0.75rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
            {consultorioNome}
          </p>
          <h2 style={{ marginTop: "0.25rem" }}>Anamnese inicial</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9375rem" }}>
            Olá, {(anamnese.pacientes as unknown as { nome: string } | null)?.nome ?? ""}. Preencha com calma.
          </p>
        </div>

        {/* Progresso */}
        <div style={{ display: "flex", gap: "0.375rem", marginBottom: "2rem" }}>
          {ETAPAS.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1, height: 4, borderRadius: 99,
                background: i <= etapa ? "var(--brand-700)" : "var(--border)",
                transition: "background 0.3s",
              }}
            />
          ))}
        </div>

        <div className="card" style={{ padding: "1.75rem" }}>
          <h3 style={{ marginBottom: "0.25rem" }}>{etapaAtual.titulo}</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>{etapaAtual.descricao}</p>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {etapaAtual.campos.map((campo) => (
              <div key={campo.key}>
                <label className="label">{campo.label}</label>
                {campo.type === "textarea" ? (
                  <textarea
                    className="textarea"
                    placeholder={campo.placeholder ?? ""}
                    value={(form as Record<string, unknown>)[campo.key] as string ?? ""}
                    onChange={(e) => setField(campo.key, e.target.value)}
                  />
                ) : campo.type === "checkbox" ? (
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                    <input
                      type="checkbox"
                      checked={(form as Record<string, unknown>)[campo.key] as boolean ?? false}
                      onChange={(e) => setField(campo.key, e.target.checked)}
                    />
                    Sim
                  </label>
                ) : (
                  <input
                    className="input"
                    placeholder={campo.placeholder ?? ""}
                    value={(form as Record<string, unknown>)[campo.key] as string ?? ""}
                    onChange={(e) => setField(campo.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "space-between", marginTop: "1.75rem" }}>
            <button
              className="btn btn-ghost"
              onClick={() => saveProgress(false).then(() => alert("Progresso salvo! Você pode voltar a qualquer momento usando este link."))}
              disabled={saving}
            >
              Salvar e continuar depois
            </button>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              {etapa > 0 && (
                <button className="btn btn-secondary" onClick={() => setEtapa((e) => e - 1)}>Voltar</button>
              )}
              {isUltimaEtapa ? (
                <button className="btn btn-primary" onClick={() => saveProgress(true)} disabled={saving}>
                  {saving ? "Finalizando..." : "Concluir anamnese"}
                </button>
              ) : (
                <button className="btn btn-primary" onClick={() => { saveProgress(false); setEtapa((e) => e + 1); }}>
                  Próxima etapa
                </button>
              )}
            </div>
          </div>
        </div>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
          Etapa {etapa + 1} de {ETAPAS.length} · Seus dados são protegidos e ficam apenas com seu psicólogo.
        </p>
      </div>
    </main>
  );
}
