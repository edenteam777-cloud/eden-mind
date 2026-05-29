import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import Link from "next/link";

type EventoTimeline = {
  id: string;
  tipo: "sessao" | "documento" | "anamnese" | "tarefa" | "mood";
  data: string;
  titulo: string;
  descricao?: string;
  link?: string;
};

export default async function TimelinePaciente({ pacienteId }: { pacienteId: string }) {
  const supabase = await createClient();

  const [
    { data: sessoes },
    { data: documentos },
    { data: anamneses },
    { data: tarefas },
    { data: moods },
  ] = await Promise.all([
    supabase
      .from("sessoes")
      .select("id, data, status, modalidade")
      .eq("paciente_id", pacienteId)
      .eq("status", "realizada")
      .order("data", { ascending: false })
      .limit(30),
    supabase
      .from("documentos_gerados")
      .select("id, titulo, categoria, data_emissao")
      .eq("paciente_id", pacienteId)
      .order("data_emissao", { ascending: false })
      .limit(20),
    supabase
      .from("anamneses")
      .select("id, tipo, data_aplicacao, status")
      .eq("paciente_id", pacienteId)
      .order("data_aplicacao", { ascending: false })
      .limit(10),
    supabase
      .from("tarefas_terapeuticas")
      .select("id, titulo, tipo, concluida, concluida_em, created_at")
      .eq("paciente_id", pacienteId)
      .eq("concluida", true)
      .order("concluida_em", { ascending: false })
      .limit(20),
    supabase
      .from("mood_tracking")
      .select("id, data, humor, nota")
      .eq("paciente_id", pacienteId)
      .order("data", { ascending: false })
      .limit(30),
  ]);

  const eventos: EventoTimeline[] = [
    ...(sessoes ?? []).map((s) => ({
      id: s.id,
      tipo: "sessao" as const,
      data: s.data,
      titulo: `Sessão realizada`,
      descricao: s.modalidade,
    })),
    ...(documentos ?? []).map((d) => ({
      id: d.id,
      tipo: "documento" as const,
      data: d.data_emissao,
      titulo: d.titulo,
      descricao: d.categoria,
    })),
    ...(anamneses ?? []).map((a) => ({
      id: a.id,
      tipo: "anamnese" as const,
      data: a.data_aplicacao,
      titulo: `Anamnese (${a.tipo})`,
      descricao: a.status === "preenchida" ? "Preenchida" : "Em andamento",
      link: `/anamneses/${a.id}`,
    })),
    ...(tarefas ?? []).map((t) => ({
      id: t.id,
      tipo: "tarefa" as const,
      data: (t.concluida_em ?? t.created_at).split("T")[0],
      titulo: t.titulo,
      descricao: `Tarefa concluída`,
    })),
    ...(moods ?? []).map((m) => ({
      id: m.id,
      tipo: "mood" as const,
      data: m.data,
      titulo: `Humor registrado: ${["", "Muito mal", "Mal", "Regular", "Bem", "Muito bem"][m.humor] ?? m.humor}`,
      descricao: m.nota ?? undefined,
    })),
  ].sort((a, b) => b.data.localeCompare(a.data));

  if (eventos.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">Nenhum evento registrado</p>
        <p className="empty-state-desc">A linha do tempo aparecerá conforme sessões e documentos forem registrados.</p>
      </div>
    );
  }

  const TIPO_LABEL: Record<string, string> = {
    sessao: "Sessão",
    documento: "Documento",
    anamnese: "Anamnese",
    tarefa: "Tarefa",
    mood: "Humor",
  };

  return (
    <div className="timeline">
      {eventos.map((evento) => (
        <div key={`${evento.tipo}-${evento.id}`} className={`timeline-item tipo-${evento.tipo}`}>
          <div style={{ marginLeft: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
              <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {TIPO_LABEL[evento.tipo]}
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                {formatDate(evento.data)}
              </span>
            </div>
            <p style={{ fontWeight: 500, fontSize: "0.875rem", color: "var(--text-primary)" }}>
              {evento.link ? (
                <Link href={evento.link} style={{ color: "inherit", textDecoration: "none" }}>{evento.titulo}</Link>
              ) : evento.titulo}
            </p>
            {evento.descricao && (
              <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>{evento.descricao}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
