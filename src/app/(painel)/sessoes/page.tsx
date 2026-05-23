import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatDate, formatCurrency } from "@/lib/format";

const STATUS_BADGE: Record<string, string> = {
  agendada: "badge-blue", confirmada: "badge-blue",
  realizada: "badge-green", cancelada: "badge-red", falta: "badge-yellow",
};
const STATUS_LABEL: Record<string, string> = {
  agendada: "Agendada", confirmada: "Confirmada",
  realizada: "Realizada", cancelada: "Cancelada", falta: "Falta",
};

export default async function SessoesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; modalidade?: string; de?: string; ate?: string; q?: string }>;
}) {
  const { status, modalidade, de, ate } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id")
    .eq("owner_user_id", user.id)
    .single();

  if (!consultorio) return null;

  let query = supabase
    .from("sessoes")
    .select("id, data, hora, status, modalidade, valor, pago, paciente_id, pacientes(id, nome)")
    .eq("consultorio_id", consultorio.id)
    .order("data", { ascending: false })
    .order("hora", { ascending: false })
    .limit(100);

  if (status) query = query.eq("status", status);
  if (modalidade) query = query.eq("modalidade", modalidade);
  if (de) query = query.gte("data", de);
  if (ate) query = query.lte("data", ate);

  const { data: sessoes } = await query;

  type SessaoRow = {
    id: string; data: string; hora: string; status: string;
    modalidade: string; valor: number | null; pago: boolean;
    paciente_id: string;
    pacientes: { id: string; nome: string } | null;
  };

  return (
    <div>
      <Topbar title="Sessões" />
      <div style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <form method="GET" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>De</label>
              <input type="date" name="de" defaultValue={de} className="input" style={{ width: 140 }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>Até</label>
              <input type="date" name="ate" defaultValue={ate} className="input" style={{ width: 140 }} />
            </div>
            <select name="status" defaultValue={status ?? ""} className="select" style={{ width: 160 }}>
              <option value="">Todos os status</option>
              <option value="agendada">Agendada</option>
              <option value="confirmada">Confirmada</option>
              <option value="realizada">Realizada</option>
              <option value="cancelada">Cancelada</option>
              <option value="falta">Falta</option>
            </select>
            <select name="modalidade" defaultValue={modalidade ?? ""} className="select" style={{ width: 140 }}>
              <option value="">Todas</option>
              <option value="presencial">Presencial</option>
              <option value="online">Online</option>
            </select>
            <button type="submit" className="btn btn-secondary">Filtrar</button>
          </form>
          <Link href="/sessoes/nova" className="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Nova sessão
          </Link>
        </div>

        {!sessoes || sessoes.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">📅</div>
            <p className="empty-state-title">Nenhuma sessão encontrada</p>
            <p className="empty-state-desc">Tente ajustar os filtros ou agende uma nova sessão.</p>
          </div>
        ) : (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Hora</th>
                  <th>Paciente</th>
                  <th>Modalidade</th>
                  <th>Status</th>
                  <th>Valor</th>
                  <th>Pago</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {(sessoes as unknown as SessaoRow[]).map((s) => (
                  <tr key={s.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDate(s.data)}</td>
                    <td>{s.hora.slice(0, 5)}</td>
                    <td style={{ fontWeight: 500 }}>{s.pacientes?.nome ?? "—"}</td>
                    <td style={{ color: "var(--text-muted)" }}>{s.modalidade === "online" ? "💻 Online" : "🏥 Presencial"}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[s.status] ?? "badge-gray"}`}>
                        {STATUS_LABEL[s.status] ?? s.status}
                      </span>
                    </td>
                    <td>{s.valor != null ? formatCurrency(s.valor) : "—"}</td>
                    <td>
                      {s.status === "realizada"
                        ? <span className={`badge ${s.pago ? "badge-green" : "badge-yellow"}`}>{s.pago ? "Pago" : "Pendente"}</span>
                        : <span style={{ color: "var(--text-muted)" }}>—</span>}
                    </td>
                    <td>
                      {s.pacientes?.id && (
                        <Link href={`/pacientes/${s.pacientes.id}`} className="btn btn-ghost" style={{ fontSize: "0.8125rem" }}>
                          Paciente →
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
