import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";

const SECOES = [
  { key: "identificacao", label: "Identificação", campos: ["queixa_principal", "motivo_busca"] },
  { key: "saude", label: "Saúde", campos: ["historico_medico", "medicacoes_atuais", "alergias", "uso_substancias", "historico_psiquiatrico", "internacoes"] },
  { key: "familia", label: "Família", campos: ["composicao_familiar", "relacao_familiar", "historico_familiar_saude_mental"] },
  { key: "vida", label: "Vida atual", campos: ["ocupacao", "rotina", "rede_apoio"] },
  { key: "emocional", label: "Emocional", campos: ["humor_geral", "sono", "apetite", "ideacao_suicida", "religiao_espiritualidade", "valores"] },
  { key: "tratamento", label: "Tratamento", campos: ["expectativas", "experiencia_anterior", "observacoes_psicologo"] },
];

const CAMPO_LABEL: Record<string, string> = {
  queixa_principal: "Queixa principal",
  motivo_busca: "Motivo da busca",
  historico_medico: "Histórico médico",
  medicacoes_atuais: "Medicações atuais",
  alergias: "Alergias",
  uso_substancias: "Uso de substâncias",
  historico_psiquiatrico: "Histórico psiquiátrico",
  internacoes: "Internações",
  composicao_familiar: "Composição familiar",
  relacao_familiar: "Relações familiares",
  historico_familiar_saude_mental: "Histórico familiar de saúde mental",
  ocupacao: "Ocupação",
  rotina: "Rotina",
  rede_apoio: "Rede de apoio",
  humor_geral: "Humor geral",
  sono: "Sono",
  apetite: "Apetite",
  ideacao_suicida: "Ideação suicida",
  religiao_espiritualidade: "Religião / Espiritualidade",
  valores: "Valores",
  expectativas: "Expectativas do tratamento",
  experiencia_anterior: "Experiência anterior em terapia",
  observacoes_psicologo: "Observações do psicólogo",
};

export default async function AnamnseDetalhe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: anamnese } = await supabase
    .from("anamneses")
    .select("*, pacientes(nome, email, telefone)")
    .eq("id", id)
    .single();

  if (!anamnese) notFound();

  const paciente = anamnese.pacientes as unknown as { nome: string; email: string; telefone: string } | null;

  return (
    <div>
      <Topbar
        title={`Anamnese — ${paciente?.nome ?? "Paciente"}`}
        subtitle={`${anamnese.tipo} · ${formatDate(anamnese.data_aplicacao)}`}
      />
      <div style={{ padding: "1.5rem", maxWidth: 800 }}>
        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
          <span className={`badge ${anamnese.status === "preenchida" ? "badge-green" : anamnese.status === "enviada_paciente" ? "badge-yellow" : "badge-gray"}`}>
            {anamnese.status === "rascunho" ? "Rascunho" : anamnese.status === "enviada_paciente" ? "Aguardando paciente" : anamnese.status === "preenchida" ? "Preenchida" : anamnese.status}
          </span>
          {anamnese.preenchida_em && (
            <span style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
              Preenchida em {formatDate(anamnese.preenchida_em.split("T")[0])}
            </span>
          )}
          {anamnese.link_paciente && (
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/anamnese/${anamnese.link_paciente}`)}
            >
              Copiar link
            </button>
          )}
          {paciente && (
            <Link href={`/pacientes/${anamnese.paciente_id}`} className="btn btn-sm btn-ghost">
              Ver perfil do paciente →
            </Link>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {SECOES.map((secao) => {
            const temConteudo = secao.campos.some((c) => anamnese[c as keyof typeof anamnese]);
            return (
              <div key={secao.key} className="card" style={{ padding: "1.25rem" }}>
                <h3 style={{ marginBottom: "1rem", color: "var(--text-primary)" }}>{secao.label}</h3>
                {!temConteudo ? (
                  <p style={{ fontSize: "0.875rem", color: "var(--text-disabled)" }}>Não preenchido</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                    {secao.campos.map((campo) => {
                      const valor = anamnese[campo as keyof typeof anamnese];
                      if (!valor) return null;
                      return (
                        <div key={campo}>
                          <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.25rem", fontWeight: 600 }}>
                            {CAMPO_LABEL[campo] ?? campo}
                          </p>
                          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                            {typeof valor === "boolean" ? (valor ? "Sim" : "Não") : String(valor)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
