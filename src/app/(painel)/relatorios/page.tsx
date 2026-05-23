import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatDate, diasDesde } from "@/lib/format";
import { RevenueChart, OcupacaoChart } from "@/components/charts/DashboardCharts";

export default async function RelatoriosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id")
    .eq("owner_user_id", user.id)
    .single();

  if (!consultorio) return null;
  const cid = consultorio.id;

  const hoje = new Date();
  const seisAtras = new Date(hoje);
  seisAtras.setMonth(seisAtras.getMonth() - 6);
  const inicioRange = seisAtras.toISOString().split("T")[0];
  const riscoData = new Date(hoje);
  riscoData.setDate(riscoData.getDate() - 21);
  const riscoStr = riscoData.toISOString().split("T")[0];

  const [{ data: sessoes6m }, { data: transacoes6m }, { data: emRisco }, { data: topPacientes }] = await Promise.all([
    supabase.from("sessoes").select("id, data, status").eq("consultorio_id", cid).gte("data", inicioRange),
    supabase.from("transacoes").select("tipo, valor, data").eq("consultorio_id", cid).gte("data", inicioRange),
    supabase.from("pacientes").select("id, nome, ultima_sessao, created_at").eq("consultorio_id", cid).eq("status", "ativo")
      .or(`ultima_sessao.lt.${riscoStr},and(ultima_sessao.is.null,created_at.lt.${riscoStr})`).limit(20),
    supabase.from("pacientes").select("id, nome, total_sessoes").eq("consultorio_id", cid).order("total_sessoes", { ascending: false }).limit(10),
  ]);

  const MESES_ABREV = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  const receitaByMes = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(hoje);
    d.setMonth(d.getMonth() - (5 - i));
    const y = d.getFullYear();
    const m = d.getMonth();
    const prefix = `${y}-${String(m + 1).padStart(2, "0")}`;
    const val = (transacoes6m ?? []).filter((t) => t.tipo === "receita" && t.data.startsWith(prefix)).reduce((s, t) => s + Number(t.valor), 0);
    return { name: MESES_ABREV[m], value: val };
  });

  const faltaByMes = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(hoje);
    d.setMonth(d.getMonth() - (5 - i));
    const y = d.getFullYear();
    const m = d.getMonth();
    const prefix = `${y}-${String(m + 1).padStart(2, "0")}`;
    const messSessoes = (sessoes6m ?? []).filter((s) => s.data.startsWith(prefix));
    const total = messSessoes.length;
    const faltas = messSessoes.filter((s) => ["cancelada", "falta"].includes(s.status)).length;
    return { name: MESES_ABREV[m], value: total > 0 ? Math.round((faltas / total) * 100) : 0 };
  });

  const days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const ocupacaoByDay = days.map((name, i) => {
    const count = (sessoes6m ?? []).filter((s) => {
      const d = new Date(s.data + "T00:00:00");
      const dow = (d.getDay() + 6) % 7;
      return dow === i && s.status === "realizada";
    }).length;
    return { name, value: count };
  });

  return (
    <div>
      <Topbar title="Relatórios" subtitle="Últimos 6 meses" />
      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div className="card" style={{ padding: "1.25rem" }}>
            <h2 style={{ marginBottom: "1rem" }}>Receita por mês</h2>
            <RevenueChart data={receitaByMes} />
          </div>
          <div className="card" style={{ padding: "1.25rem" }}>
            <h2 style={{ marginBottom: "1rem" }}>Taxa de faltas (%)</h2>
            <OcupacaoChart data={faltaByMes} />
          </div>
        </div>

        <div className="card" style={{ padding: "1.25rem" }}>
          <h2 style={{ marginBottom: "1rem" }}>Ocupação por dia da semana</h2>
          <OcupacaoChart data={ocupacaoByDay} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              <h2 style={{ margin: 0 }}>Em risco de abandono</h2>
              <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>Sem sessão há 21+ dias</p>
            </div>
            {!emRisco || emRisco.length === 0 ? (
              <div className="empty-state" style={{ padding: "1.5rem" }}>
                <p className="empty-state-title">Nenhum paciente em risco</p>
              </div>
            ) : (
              <table className="table">
                <thead><tr><th>Paciente</th><th>Última sessão</th><th>Dias</th><th></th></tr></thead>
                <tbody>
                  {emRisco.map((p) => {
                    const dias = diasDesde(p.ultima_sessao ?? p.created_at);
                    return (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 500 }}>{p.nome}</td>
                        <td>{p.ultima_sessao ? formatDate(p.ultima_sessao) : "Nunca"}</td>
                        <td style={{ color: "var(--danger)", fontWeight: 600 }}>{dias}d</td>
                        <td><Link href={`/pacientes/${p.id}`} className="btn btn-ghost" style={{ fontSize: "0.8125rem" }}>Ver</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              <h2 style={{ margin: 0 }}>Top 10 pacientes</h2>
              <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>Por número de sessões</p>
            </div>
            {!topPacientes || topPacientes.length === 0 ? (
              <div className="empty-state" style={{ padding: "1.5rem" }}>
                <p className="empty-state-title">Sem dados</p>
              </div>
            ) : (
              <div style={{ padding: "0.5rem 0" }}>
                {topPacientes.map((p, i) => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.625rem 1.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <span style={{ width: 20, textAlign: "center", fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>{i + 1}</span>
                      <Link href={`/pacientes/${p.id}`} style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-primary)", textDecoration: "none" }}>
                        {p.nome}
                      </Link>
                    </div>
                    <span className="badge badge-brand">{p.total_sessoes} sessões</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
