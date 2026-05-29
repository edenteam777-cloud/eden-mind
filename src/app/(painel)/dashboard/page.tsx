import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatCurrency, diasDesde } from "@/lib/format";
import { RevenueChart, StatusPieChart } from "@/components/charts/DashboardCharts";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id, nome_consultorio")
    .eq("owner_user_id", user!.id)
    .single();

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome")
    .eq("id", user!.id)
    .single();

  if (!consultorio) {
    return <div style={{ padding: "2rem" }}>Consultório não configurado.</div>;
  }

  const cid = consultorio.id;
  const hoje = new Date().toISOString().split("T")[0];
  const inicioMes = hoje.slice(0, 8) + "01";
  const semanaStart = (() => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.toISOString().split("T")[0];
  })();
  const riscoData = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 21);
    return d.toISOString().split("T")[0];
  })();
  const prazoTarefaData = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  })();

  const [
    { data: sessoesHoje },
    { data: sessoesMes },
    { data: transacoes },
    { count: totalPacientes },
    { data: emRisco },
    { count: anamnesesPendentes },
    { count: tarefasVencendo },
    { count: docsPendentes },
  ] = await Promise.all([
    supabase.from("sessoes").select("id, hora, status, modalidade, pacientes(nome)").eq("consultorio_id", cid).eq("data", hoje).order("hora"),
    supabase.from("sessoes").select("id, data, status, valor, pago").eq("consultorio_id", cid).gte("data", inicioMes).lte("data", hoje),
    supabase.from("transacoes").select("tipo, valor, data").eq("consultorio_id", cid).gte("data", inicioMes),
    supabase.from("pacientes").select("id", { count: "exact", head: true }).eq("consultorio_id", cid).eq("status", "ativo"),
    supabase.from("pacientes").select("id, nome, ultima_sessao, created_at").eq("consultorio_id", cid).eq("status", "ativo").or(`ultima_sessao.lt.${riscoData},and(ultima_sessao.is.null,created_at.lt.${riscoData})`).limit(5),
    supabase.from("anamneses").select("id", { count: "exact", head: true }).eq("consultorio_id", cid).eq("status", "enviada"),
    supabase.from("tarefas_terapeuticas").select("id", { count: "exact", head: true }).eq("consultorio_id", cid).eq("concluida", false).not("prazo", "is", null).lte("prazo", prazoTarefaData),
    supabase.from("sessoes").select("id", { count: "exact", head: true }).eq("consultorio_id", cid).eq("status", "realizada").eq("pago", false).gte("data", inicioMes),
  ]);

  const receita = (transacoes ?? []).filter((t) => t.tipo === "receita").reduce((s, t) => s + Number(t.valor), 0);
  const despesas = (transacoes ?? []).filter((t) => t.tipo === "despesa").reduce((s, t) => s + Number(t.valor), 0);

  const realizadas = (sessoesMes ?? []).filter((s) => s.status === "realizada").length;
  const naoRealizadas = (sessoesMes ?? []).filter((s) => ["cancelada", "falta"].includes(s.status)).length;
  const taxaComparecimento = realizadas + naoRealizadas > 0
    ? Math.round((realizadas / (realizadas + naoRealizadas)) * 100)
    : 0;

  const sessoesHojeCount = sessoesHoje?.filter((s) => ["agendada", "confirmada"].includes(s.status)).length ?? 0;

  const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const revenueByDay = dayNames.map((name, i) => {
    const d = new Date(semanaStart + "T00:00:00");
    d.setDate(d.getDate() + i);
    const ds = d.toISOString().split("T")[0];
    const val = (sessoesMes ?? [])
      .filter((s) => s.data === ds && s.status === "realizada" && s.pago)
      .reduce((sum, s) => sum + Number(s.valor ?? 0), 0);
    return { name, value: val };
  });

  const statusCount = ["agendada", "confirmada", "realizada", "cancelada", "falta"].map((st) => ({
    name: st.charAt(0).toUpperCase() + st.slice(1),
    value: (sessoesMes ?? []).filter((s) => s.status === st).length,
  })).filter((d) => d.value > 0);

  const isWelcome = (totalPacientes ?? 0) === 0 && (sessoesMes ?? []).length === 0;

  const alertas = [
    anamnesesPendentes ? { label: `${anamnesesPendentes} anamnese${anamnesesPendentes > 1 ? "s" : ""} aguardando resposta`, href: "/anamneses", cor: "var(--brand-700)" } : null,
    tarefasVencendo ? { label: `${tarefasVencendo} tarefa${tarefasVencendo > 1 ? "s" : ""} vencendo em breve`, href: "/pacientes", cor: "var(--sand-600)" } : null,
    docsPendentes ? { label: `${docsPendentes} sessão${docsPendentes > 1 ? "ões" : ""} com pagamento pendente`, href: "/financeiro", cor: "var(--danger)" } : null,
  ].filter(Boolean) as { label: string; href: string; cor: string }[];

  return (
    <div>
      <Topbar
        title={`Olá, ${profile?.nome?.split(" ")[0] ?? "doutor"}`}
        subtitle="Visão geral do seu consultório"
      />
      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {alertas.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {alertas.map((alerta) => (
              <Link
                key={alerta.href + alerta.label}
                href={alerta.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  background: "var(--surface)",
                  border: `1px solid var(--border)`,
                  borderLeft: `3px solid ${alerta.cor}`,
                  borderRadius: "var(--radius)",
                  fontSize: "0.875rem",
                  color: "var(--text-primary)",
                  textDecoration: "none",
                  fontWeight: 500,
                }}
              >
                <span style={{ color: alerta.cor, fontSize: "1rem" }}>●</span>
                {alerta.label}
                <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontSize: "0.8125rem" }}>Ver →</span>
              </Link>
            ))}
          </div>
        )}

        {isWelcome ? (
          <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>🌱</p>
            <h2>Bem-vindo ao Eden Mind!</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
              Comece adicionando seu primeiro paciente para usar o sistema.
            </p>
            <Link href="/pacientes/novo" className="btn btn-primary">Adicionar primeiro paciente</Link>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1rem" }} className="md:grid-cols-4">
              <StatCard label="Sessões hoje" value={String(sessoesHojeCount)} link="/agenda" linkLabel="ver agenda" />
              <StatCard label="Receita do mês" value={formatCurrency(receita)} />
              <StatCard label="Pacientes ativos" value={String(totalPacientes ?? 0)} />
              <StatCard label="Comparecimento" value={`${taxaComparecimento}%`} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
              <div className="card" style={{ padding: "1.25rem" }}>
                <h2 style={{ marginBottom: "1rem" }}>Próximas sessões</h2>
                {(sessoesHoje ?? []).length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Nenhuma sessão hoje.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {(sessoesHoje ?? []).slice(0, 5).map((s) => (
                      <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
                        <div>
                          <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>{(s.pacientes as unknown as { nome: string } | null)?.nome ?? "—"}</p>
                          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{s.hora.slice(0, 5)} · {s.modalidade}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: "1.25rem" }}>
                <h2 style={{ marginBottom: "1rem" }}>Em risco de abandono</h2>
                {(emRisco ?? []).length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Nenhum paciente em risco.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {(emRisco ?? []).map((p) => {
                      const dias = diasDesde(p.ultima_sessao ?? p.created_at);
                      return (
                        <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
                          <div>
                            <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>{p.nome}</p>
                            <p style={{ fontSize: "0.75rem", color: "var(--danger)" }}>{dias} dias sem sessão</p>
                          </div>
                          <Link href={`/pacientes/${p.id}`} className="btn btn-secondary" style={{ fontSize: "0.75rem", padding: "0.25rem 0.625rem" }}>
                            Ver
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
              <div className="card" style={{ padding: "1.25rem" }}>
                <h2 style={{ marginBottom: "1rem" }}>Receita da semana</h2>
                <RevenueChart data={revenueByDay} />
              </div>
              <div className="card" style={{ padding: "1.25rem" }}>
                <h2 style={{ marginBottom: "1rem" }}>Status das sessões (mês)</h2>
                {statusCount.length > 0 ? (
                  <StatusPieChart data={statusCount} />
                ) : (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Sem dados este mês.</p>
                )}
              </div>
            </div>

            <div className="card" style={{ padding: "1rem 1.25rem", display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Despesas do mês</span>
                <p style={{ fontWeight: 600, color: "var(--danger)" }}>{formatCurrency(despesas)}</p>
              </div>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Lucro líquido</span>
                <p style={{ fontWeight: 600, color: receita - despesas >= 0 ? "var(--success)" : "var(--danger)" }}>{formatCurrency(receita - despesas)}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, link, linkLabel }: { label: string; value: string; link?: string; linkLabel?: string }) {
  return (
    <div className="stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {link && linkLabel && (
        <Link href={link} style={{ fontSize: "0.75rem", color: "var(--brand-600)", textDecoration: "none", marginTop: "0.5rem", display: "inline-block" }}>
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
