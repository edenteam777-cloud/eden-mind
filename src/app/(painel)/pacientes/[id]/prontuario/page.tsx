import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import ProntuarioCard from "@/components/ProntuarioCard";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ProntuarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: paciente }, { data: prontuarios }] = await Promise.all([
    supabase
      .from("pacientes")
      .select("id, nome, tcle_assinado")
      .eq("id", id)
      .single(),
    supabase
      .from("prontuarios")
      .select("id, data_registro, tipo, queixa_principal, conteudo_trabalhado, observacoes_clinicas, plano_terapeutico, conteudo_livre")
      .eq("paciente_id", id)
      .order("data_registro", { ascending: false }),
  ]);

  if (!paciente) notFound();

  const hasAnamnese = (prontuarios ?? []).some((p) => p.tipo === "anamnese");

  return (
    <div>
      <Topbar title={`Prontuário — ${paciente.nome}`} subtitle="Registros clínicos protegidos" />
      <div style={{ padding: "1.5rem", maxWidth: 800 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <span className="lgpd-badge">🔒 Prontuário protegido — LGPD Art. 11</span>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link href={`/pacientes/${id}/prontuario/novo?tipo=anamnese`} className={`btn btn-secondary${hasAnamnese ? " btn-ghost" : ""}`} style={hasAnamnese ? { opacity: 0.5, pointerEvents: "none" } : {}}>
              Anamnese inicial
            </Link>
            <Link href={`/pacientes/${id}/prontuario/novo?tipo=laudo`} className="btn btn-secondary">
              Adicionar laudo
            </Link>
            <Link href={`/pacientes/${id}/prontuario/novo?tipo=evolucao`} className="btn btn-primary">
              Novo registro de evolução
            </Link>
          </div>
        </div>

        {!paciente.tcle_assinado && (
          <div style={{
            background: "var(--warning-bg)",
            border: "1px solid #E8C97A",
            borderRadius: "var(--radius)",
            padding: "0.875rem 1rem",
            marginBottom: "1.25rem",
            fontSize: "0.875rem",
            color: "var(--warning)",
          }}>
            ⚠️ <strong>TCLE não assinado.</strong> Oriente o paciente a assinar o Termo de Consentimento antes de iniciar os registros.
          </div>
        )}

        {!prontuarios || prontuarios.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">📋</div>
            <p className="empty-state-title">Nenhum registro no prontuário</p>
            <p className="empty-state-desc">Comece pela anamnese inicial ou adicione um registro de evolução.</p>
            <Link href={`/pacientes/${id}/prontuario/novo?tipo=anamnese`} className="btn btn-primary" style={{ marginTop: "1rem" }}>
              Anamnese inicial
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {prontuarios.map((p) => (
              <ProntuarioCard key={p.id} prontuario={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
