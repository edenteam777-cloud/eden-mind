import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import PacienteView from "@/components/PacienteView";
import { notFound } from "next/navigation";

export default async function PacientePerfilPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: paciente }, { data: sessoes }, { data: transacoes }] = await Promise.all([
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
  ]);

  if (!paciente) notFound();

  return (
    <div>
      <Topbar title={paciente.nome} subtitle="Perfil do paciente" />
      <PacienteView
        paciente={paciente}
        sessoes={sessoes ?? []}
        transacoes={transacoes ?? []}
      />
    </div>
  );
}
