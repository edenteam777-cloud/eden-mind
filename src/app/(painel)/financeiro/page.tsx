import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/format";
import { revalidatePath } from "next/cache";

function getMesRange(mes: string): { inicio: string; fim: string } {
  const [y, m] = mes.split("-");
  const inicio = `${y}-${m}-01`;
  const lastDay = new Date(Number(y), Number(m), 0).getDate();
  const fim = `${y}-${m}-${String(lastDay).padStart(2, "0")}`;
  return { inicio, fim };
}

function prevMes(mes: string): string {
  const [y, m] = mes.split("-").map(Number);
  if (m === 1) return `${y - 1}-12`;
  return `${y}-${String(m - 1).padStart(2, "0")}`;
}

function nextMes(mes: string): string {
  const [y, m] = mes.split("-").map(Number);
  if (m === 12) return `${y + 1}-01`;
  return `${y}-${String(m + 1).padStart(2, "0")}`;
}

const MES_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export default async function FinanceiroPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes: mesParam } = await searchParams;
  const today = new Date();
  const currentMes = mesParam ?? `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const { inicio, fim } = getMesRange(currentMes);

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

  const [{ data: transacoes }, { data: sessoesPendentes }] = await Promise.all([
    supabase
      .from("transacoes")
      .select("id, tipo, descricao, valor, data, categoria, forma_pagamento")
      .eq("consultorio_id", cid)
      .gte("data", inicio)
      .lte("data", fim)
      .order("data", { ascending: false }),
    supabase
      .from("sessoes")
      .select("id, data, hora, valor, pacientes(id, nome)")
      .eq("consultorio_id", cid)
      .eq("status", "realizada")
      .eq("pago", false)
      .order("data", { ascending: false }),
  ]);

  const receita = (transacoes ?? []).filter((t) => t.tipo === "receita").reduce((s, t) => s + Number(t.valor), 0);
  const despesas = (transacoes ?? []).filter((t) => t.tipo === "despesa").reduce((s, t) => s + Number(t.valor), 0);
  const lucro = receita - despesas;

  async function marcarComoPago(formData: FormData) {
    "use server";
    const sessaoId = formData.get("sessao_id") as string;
    const valorStr = formData.get("valor") as string;
    const pacienteId = formData.get("paciente_id") as string;
    const consultorioIdAction = formData.get("consultorio_id") as string;
    const sb = await createClient();
    const hoje = new Date().toISOString().split("T")[0];
    await sb.from("sessoes").update({ pago: true, data_pagamento: hoje }).eq("id", sessaoId);
    await sb.from("transacoes").insert({
      consultorio_id: consultorioIdAction,
      sessao_id: sessaoId,
      paciente_id: pacienteId,
      tipo: "receita",
      descricao: "Sessão paga",
      valor: parseFloat(valorStr),
      data: hoje,
      categoria: "sessao",
    });
    revalidatePath("/financeiro");
  }

  const [mesAno, mesNum] = currentMes.split("-");
  const mesLabel = `${MES_LABELS[Number(mesNum) - 1]} ${mesAno}`;

  type SessaoPendente = {
    id: string; data: string; hora: string; valor: number | null;
    pacientes: { id: string; nome: string } | null;
  };

  return (
    <div>
      <Topbar title="Financeiro" />
      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Link href={`?mes=${prevMes(currentMes)}`} className="btn btn-ghost" style={{ fontSize: "1.25rem", padding: "0.25rem 0.625rem" }}>‹</Link>
            <span style={{ fontWeight: 600, minWidth: 100, textAlign: "center" }}>{mesLabel}</span>
            <Link href={`?mes=${nextMes(currentMes)}`} className="btn btn-ghost" style={{ fontSize: "1.25rem", padding: "0.25rem 0.625rem" }}>›</Link>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Link href="/financeiro/nova?tipo=despesa" className="btn btn-secondary">Nova despesa</Link>
            <Link href="/financeiro/nova?tipo=receita" className="btn btn-primary">Nova receita</Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
          <div className="stat-card">
            <p className="stat-label">Receita bruta</p>
            <p className="stat-value" style={{ color: "var(--success)" }}>{formatCurrency(receita)}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Despesas</p>
            <p className="stat-value" style={{ color: "var(--danger)" }}>{formatCurrency(despesas)}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Lucro líquido</p>
            <p className="stat-value" style={{ color: lucro >= 0 ? "var(--success)" : "var(--danger)" }}>{formatCurrency(lucro)}</p>
          </div>
        </div>

        {sessoesPendentes && sessoesPendentes.length > 0 && (
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              <h2 style={{ margin: 0 }}>Sessões com pagamento pendente</h2>
            </div>
            <table className="table">
              <thead>
                <tr><th>Paciente</th><th>Data</th><th>Valor</th><th></th></tr>
              </thead>
              <tbody>
                {(sessoesPendentes as unknown as SessaoPendente[]).map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.pacientes?.nome ?? "—"}</td>
                    <td>{formatDate(s.data)}</td>
                    <td>{s.valor != null ? formatCurrency(s.valor) : "—"}</td>
                    <td>
                      <form action={marcarComoPago}>
                        <input type="hidden" name="sessao_id" value={s.id} />
                        <input type="hidden" name="valor" value={s.valor ?? 0} />
                        <input type="hidden" name="paciente_id" value={s.pacientes?.id ?? ""} />
                        <input type="hidden" name="consultorio_id" value={cid} />
                        <button type="submit" className="btn btn-secondary" style={{ fontSize: "0.8125rem" }}>
                          Marcar como pago
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
            <h2 style={{ margin: 0 }}>Transações de {mesLabel}</h2>
          </div>
          {!transacoes || transacoes.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem" }}>
              <p className="empty-state-title">Nenhuma transação neste mês</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Data</th><th>Tipo</th><th>Descrição</th><th>Categoria</th><th>Valor</th></tr>
              </thead>
              <tbody>
                {transacoes.map((t) => (
                  <tr key={t.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDate(t.data)}</td>
                    <td>
                      <span className={`badge ${t.tipo === "receita" ? "badge-green" : "badge-red"}`}>
                        {t.tipo === "receita" ? "Receita" : "Despesa"}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{t.descricao ?? "—"}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: "0.8125rem" }}>{t.categoria ?? "—"}</td>
                    <td style={{ fontWeight: 500, color: t.tipo === "receita" ? "var(--success)" : "var(--danger)" }}>
                      {formatCurrency(t.valor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
