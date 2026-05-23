import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import ProntuarioEditor from "@/components/ProntuarioEditor";
import { notFound } from "next/navigation";

export default async function NovoProntuarioPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tipo?: string; sessao_id?: string }>;
}) {
  const { id } = await params;
  const { tipo, sessao_id } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: paciente }, { data: consultorio }] = await Promise.all([
    supabase.from("pacientes").select("id, nome").eq("id", id).single(),
    supabase.from("consultorios").select("id").eq("owner_user_id", user.id).single(),
  ]);

  if (!paciente) notFound();
  if (!consultorio) return null;

  const tipoValido = (["evolucao", "anamnese", "laudo"] as const).includes(tipo as "evolucao" | "anamnese" | "laudo")
    ? (tipo as "evolucao" | "anamnese" | "laudo")
    : ("evolucao" as const);

  const TIPO_LABEL: Record<string, string> = {
    evolucao: "Novo Registro de Evolução",
    anamnese: "Anamnese Inicial",
    laudo: "Novo Laudo",
  };

  return (
    <div>
      <Topbar
        title={TIPO_LABEL[tipoValido]}
        subtitle={paciente.nome}
      />
      <div style={{ padding: "1.5rem", maxWidth: 720 }}>
        <ProntuarioEditor
          pacienteId={id}
          consultorioId={consultorio.id}
          sessaoId={sessao_id}
          tipo={tipoValido}
        />
      </div>
    </div>
  );
}
