import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import AgendaSemanal from "@/components/AgendaSemanal";
import AgendaActions from "@/components/AgendaActions";

function getMonday(d: Date): string {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const m = new Date(d);
  m.setDate(d.getDate() + diff);
  return m.toISOString().split("T")[0];
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function formatWeekRange(monday: string): string {
  const sunday = addDays(monday, 6);
  const [, mm1, dd1] = monday.split("-");
  const [, mm2, dd2] = sunday.split("-");
  return `${dd1}/${mm1} a ${dd2}/${mm2}`;
}

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string }>;
}) {
  const { semana: semanaParam } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id, nome_consultorio, horario_abertura, horario_fechamento, duracao_sessao_min, intervalo_min")
    .eq("owner_user_id", user.id)
    .single();

  if (!consultorio) {
    return <div style={{ padding: "2rem" }}>Consultório não configurado.</div>;
  }

  const monday = semanaParam && /^\d{4}-\d{2}-\d{2}$/.test(semanaParam)
    ? getMonday(new Date(semanaParam + "T00:00:00"))
    : getMonday(new Date());
  const sunday = addDays(monday, 6);

  const [{ data: sessoes }, { data: bloqueios }] = await Promise.all([
    supabase
      .from("sessoes")
      .select("id, data, hora, duracao_min, status, modalidade, valor, paciente_id, pacientes(id, nome)")
      .eq("consultorio_id", consultorio.id)
      .gte("data", monday)
      .lte("data", sunday)
      .order("hora"),
    supabase
      .from("bloqueios")
      .select("id, data, hora_inicio, hora_fim, motivo")
      .eq("consultorio_id", consultorio.id)
      .gte("data", monday)
      .lte("data", sunday),
  ]);

  type SessaoRow = {
    id: string; data: string; hora: string; duracao_min: number;
    status: string; modalidade: string; valor: number | null;
    paciente_id: string;
    pacientes: { id: string; nome: string } | null;
  };

  return (
    <div>
      <Topbar title="Agenda" subtitle={`Semana de ${formatWeekRange(monday)}`} />
      <div style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1.25rem" }}>
          <AgendaActions consultorioId={consultorio.id} />
        </div>
        <AgendaSemanal
          sessoes={((sessoes as unknown as SessaoRow[]) ?? []).map((s) => ({
            id: s.id,
            data: s.data,
            hora: s.hora,
            duracao_min: s.duracao_min,
            status: s.status,
            modalidade: s.modalidade,
            valor: s.valor,
            paciente_id: s.paciente_id,
            pacientes: s.pacientes,
          }))}
          bloqueios={bloqueios ?? []}
          consultorio={{
            horario_abertura: consultorio.horario_abertura,
            horario_fechamento: consultorio.horario_fechamento,
            duracao_sessao_min: consultorio.duracao_sessao_min,
          }}
          semana={monday}
        />
      </div>
    </div>
  );
}
