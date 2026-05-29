import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import PacienteView from "@/components/PacienteView";
import TimelinePaciente from "@/components/TimelinePaciente";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default async function PacientePerfilPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: paciente },
    { data: sessoes },
    { data: transacoes },
    { data: anamneses },
    { data: documentos },
    { data: tarefas },
    { data: questionarios },
    { data: moodEntries },
  ] = await Promise.all([
    supabase
      .from("pacientes")
      .select("id, nome, email, telefone, data_nascimento, cpf, genero, endereco, como_conheceu, contato_emergencia_nome, contato_emergencia_telefone, plano, convenio_nome, valor_sessao, status, motivo_busca, ultima_sessao, total_sessoes, observacoes, tcle_assinado, tcle_assinado_em")
      .eq("id", id)
      .single(),
    supabase
      .from("sessoes")
      .select("id, data, hora, status, modalidade, valor, pago")
      .eq("paciente_id", id)
      .order("data", { ascending: false })
      .limit(50),
    supabase
      .from("transacoes")
      .select("id, tipo, descricao, valor, data, categoria")
      .eq("paciente_id", id)
      .order("data", { ascending: false })
      .limit(50),
    supabase
      .from("anamneses")
      .select("id, tipo, data_aplicacao, status")
      .eq("paciente_id", id)
      .order("data_aplicacao", { ascending: false }),
    supabase
      .from("documentos_gerados")
      .select("id, titulo, categoria, data_emissao")
      .eq("paciente_id", id)
      .order("data_emissao", { ascending: false }),
    supabase
      .from("tarefas_terapeuticas")
      .select("id, titulo, descricao, tipo, prazo, concluida")
      .eq("paciente_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("questionarios")
      .select("id, nome, tipo, data_aplicacao, pontuacao_total, interpretacao, observacoes")
      .eq("paciente_id", id)
      .order("data_aplicacao", { ascending: false }),
    supabase
      .from("mood_tracking")
      .select("id, data, humor, ansiedade, sono_qualidade, energia")
      .eq("paciente_id", id)
      .order("data", { ascending: false })
      .limit(60),
  ]);

  if (!paciente) notFound();

  const timelineSlot = (
    <Suspense fallback={<div style={{ padding: "2rem", color: "var(--text-muted)", fontSize: "0.875rem" }}>Carregando linha do tempo...</div>}>
      <TimelinePaciente pacienteId={id} />
    </Suspense>
  );

  return (
    <div>
      <Topbar title={paciente.nome} subtitle="Perfil do paciente" />
      <PacienteView
        paciente={paciente}
        sessoes={sessoes ?? []}
        transacoes={transacoes ?? []}
        anamneses={anamneses ?? []}
        documentos={documentos ?? []}
        tarefas={tarefas ?? []}
        questionarios={questionarios ?? []}
        moodEntries={moodEntries ?? []}
        timelineSlot={timelineSlot}
      />
    </div>
  );
}
