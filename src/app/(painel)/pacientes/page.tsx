import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatDate, getInitials, diasDesde } from "@/lib/format";

const STATUS_BADGE: Record<string, string> = {
  ativo: "badge-green",
  em_espera: "badge-yellow",
  inativo: "badge-gray",
  alta: "badge-gray",
};

const STATUS_LABEL: Record<string, string> = {
  ativo: "Ativo",
  em_espera: "Em espera",
  inativo: "Inativo",
  alta: "Alta",
};

export default async function PacientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; plano?: string }>;
}) {
  const { q, status, plano } = await searchParams;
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
    .from("pacientes")
    .select("id, nome, telefone, email, status, total_sessoes, ultima_sessao, plano, created_at")
    .eq("consultorio_id", consultorio.id)
    .order("nome");

  if (q) query = query.ilike("nome", `%${q}%`);
  if (status) query = query.eq("status", status);
  if (plano) query = query.eq("plano", plano);

  const { data: pacientes } = await query;

  return (
    <div>
      <Topbar title="Pacientes" />
      <div style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <form method="GET" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <input
              name="q"
              defaultValue={q}
              className="input"
              placeholder="Buscar por nome..."
              style={{ width: 240 }}
            />
            <select name="status" defaultValue={status ?? ""} className="select" style={{ width: 160 }}>
              <option value="">Todos os status</option>
              <option value="ativo">Ativo</option>
              <option value="em_espera">Em espera</option>
              <option value="inativo">Inativo</option>
              <option value="alta">Alta</option>
            </select>
            <select name="plano" defaultValue={plano ?? ""} className="select" style={{ width: 160 }}>
              <option value="">Todos os planos</option>
              <option value="particular">Particular</option>
              <option value="convenio">Convênio</option>
              <option value="pacote">Pacote</option>
              <option value="isento">Isento</option>
            </select>
            <button type="submit" className="btn btn-secondary">Filtrar</button>
          </form>
          <Link href="/pacientes/novo" className="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Novo paciente
          </Link>
        </div>

        {!pacientes || pacientes.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">👥</div>
            <p className="empty-state-title">Nenhum paciente encontrado</p>
            <p className="empty-state-desc">
              {q || status || plano ? "Tente ajustar os filtros." : "Comece adicionando seu primeiro paciente."}
            </p>
            {!q && !status && !plano && (
              <Link href="/pacientes/novo" className="btn btn-primary" style={{ marginTop: "1rem" }}>
                Adicionar paciente
              </Link>
            )}
          </div>
        ) : (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Telefone</th>
                  <th>Status</th>
                  <th>Sessões</th>
                  <th>Última sessão</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pacientes.map((p) => {
                  const dias = diasDesde(p.ultima_sessao);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                          <div className="avatar avatar-sm avatar-brand">
                            {getInitials(p.nome)}
                          </div>
                          <div>
                            <p style={{ fontWeight: 500 }}>{p.nome}</p>
                            {p.email && <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{p.email}</p>}
                          </div>
                        </div>
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>{p.telefone ?? "—"}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[p.status] ?? "badge-gray"}`}>
                          {STATUS_LABEL[p.status] ?? p.status}
                        </span>
                      </td>
                      <td style={{ color: "var(--text-secondary)" }}>{p.total_sessoes}</td>
                      <td style={{ color: dias != null && dias > 21 ? "var(--danger)" : "var(--text-secondary)" }}>
                        {p.ultima_sessao ? `${formatDate(p.ultima_sessao)} (${dias}d)` : "—"}
                      </td>
                      <td>
                        <Link href={`/pacientes/${p.id}`} className="btn btn-ghost" style={{ fontSize: "0.8125rem" }}>
                          Ver →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
