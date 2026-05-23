"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDate, calcularIdade, getInitials } from "@/lib/format";
import TCLEModal from "@/components/TCLEModal";
import PacienteStatusMenu from "@/components/PacienteStatusMenu";
import SessaoStatusMenu from "@/components/SessaoStatusMenu";

type Paciente = {
  id: string; nome: string; email: string | null; telefone: string | null;
  data_nascimento: string | null; cpf: string | null; genero: string | null;
  endereco: string | null; como_conheceu: string | null;
  contato_emergencia_nome: string | null; contato_emergencia_telefone: string | null;
  plano: string; convenio_nome: string | null; valor_sessao: number | null;
  status: string; motivo_busca: string | null; ultima_sessao: string | null;
  total_sessoes: number; observacoes: string | null;
  tcle_assinado: boolean; tcle_assinado_em: string | null;
};

type Sessao = {
  id: string; data: string; hora: string; status: string;
  modalidade: string; valor: number | null; pago: boolean;
};

type Transacao = {
  id: string; tipo: string; descricao: string | null;
  valor: number; data: string; categoria: string | null;
};

type Tab = "visao-geral" | "sessoes" | "financeiro";

export default function PacienteView({
  paciente: initialPaciente,
  sessoes,
  transacoes,
}: {
  paciente: Paciente;
  sessoes: Sessao[];
  transacoes: Transacao[];
}) {
  const router = useRouter();
  const [paciente, setPaciente] = useState(initialPaciente);
  const [activeTab, setActiveTab] = useState<Tab>("visao-geral");
  const [showTcle, setShowTcle] = useState(false);

  const idade = calcularIdade(paciente.data_nascimento);

  const totalPago = transacoes.filter((t) => t.tipo === "receita").reduce((s, t) => s + Number(t.valor), 0);
  const totalPendente = sessoes.filter((s) => s.status === "realizada" && !s.pago).reduce((s, sess) => s + Number(sess.valor ?? 0), 0);

  const PLANO_LABEL: Record<string, string> = {
    particular: "Particular", convenio: "Convênio", pacote: "Pacote", isento: "Isento",
  };

  return (
    <>
      {showTcle && (
        <TCLEModal
          pacienteId={paciente.id}
          pacienteNome={paciente.nome}
          onClose={() => setShowTcle(false)}
          onAccept={() => {
            setPaciente((p) => ({ ...p, tcle_assinado: true, tcle_assinado_em: new Date().toISOString() }));
            setShowTcle(false);
            router.refresh();
          }}
        />
      )}

      <div style={{ display: "flex", gap: "1.5rem", padding: "1.5rem", alignItems: "flex-start" }}>
        <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="card" style={{ padding: "1.5rem", textAlign: "center" }}>
            <div className="avatar avatar-lg avatar-brand" style={{ width: 60, height: 60, fontSize: "1.25rem", margin: "0 auto 0.75rem" }}>
              {getInitials(paciente.nome)}
            </div>
            <h2 style={{ marginBottom: "0.375rem" }}>{paciente.nome}</h2>
            {idade && <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>{idade} anos</p>}
            <PacienteStatusMenu pacienteId={paciente.id} currentStatus={paciente.status} />
          </div>

          <div className="card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {paciente.tcle_assinado ? (
              <div className="lgpd-badge" style={{ justifyContent: "center" }}>
                ✓ TCLE assinado {paciente.tcle_assinado_em ? `em ${formatDate(paciente.tcle_assinado_em.split("T")[0])}` : ""}
              </div>
            ) : (
              <button className="btn btn-secondary" style={{ fontSize: "0.8125rem" }} onClick={() => setShowTcle(true)}>
                Assinar TCLE digitalmente
              </button>
            )}

            <hr className="divider" />

            {paciente.telefone && (
              <div>
                <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Telefone</p>
                <p style={{ fontSize: "0.875rem" }}>{paciente.telefone}</p>
              </div>
            )}
            {paciente.email && (
              <div>
                <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Email</p>
                <p style={{ fontSize: "0.875rem" }}>{paciente.email}</p>
              </div>
            )}
            <div>
              <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Plano</p>
              <p style={{ fontSize: "0.875rem" }}>{PLANO_LABEL[paciente.plano] ?? paciente.plano}</p>
            </div>
            {paciente.contato_emergencia_nome && (
              <div>
                <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Emergência</p>
                <p style={{ fontSize: "0.875rem" }}>{paciente.contato_emergencia_nome}</p>
                {paciente.contato_emergencia_telefone && <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>{paciente.contato_emergencia_telefone}</p>}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Link href={`/pacientes/${paciente.id}/editar`} className="btn btn-secondary" style={{ justifyContent: "center" }}>Editar dados</Link>
            <Link href={`/sessoes/nova?paciente=${paciente.id}`} className="btn btn-secondary" style={{ justifyContent: "center" }}>Nova sessão</Link>
            <Link href={`/pacientes/${paciente.id}/prontuario`} className="btn btn-primary" style={{ justifyContent: "center" }}>Acessar prontuário</Link>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: "1.25rem" }}>
            {(["visao-geral", "sessoes", "financeiro"] as Tab[]).map((tab) => {
              const labels: Record<Tab, string> = { "visao-geral": "Visão Geral", sessoes: "Sessões", financeiro: "Financeiro" };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "0.625rem 1.25rem",
                    fontSize: "0.875rem",
                    fontWeight: activeTab === tab ? 600 : 400,
                    color: activeTab === tab ? "var(--brand-700)" : "var(--text-muted)",
                    borderBottom: activeTab === tab ? "2px solid var(--brand-600)" : "2px solid transparent",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    marginBottom: -1,
                  }}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          {activeTab === "visao-geral" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
                <div className="stat-card">
                  <p className="stat-label">Total de sessões</p>
                  <p className="stat-value">{paciente.total_sessoes}</p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Última sessão</p>
                  <p className="stat-value" style={{ fontSize: "1.25rem" }}>{formatDate(paciente.ultima_sessao) ?? "—"}</p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Valor da sessão</p>
                  <p className="stat-value" style={{ fontSize: "1.25rem" }}>{paciente.valor_sessao ? formatCurrency(paciente.valor_sessao) : "—"}</p>
                </div>
              </div>
              {paciente.motivo_busca && (
                <div className="card" style={{ padding: "1.25rem" }}>
                  <h3 style={{ marginBottom: "0.5rem" }}>Motivo da busca</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{paciente.motivo_busca}</p>
                </div>
              )}
              {paciente.observacoes && (
                <div className="card" style={{ padding: "1.25rem" }}>
                  <h3 style={{ marginBottom: "0.5rem" }}>Observações</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{paciente.observacoes}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "sessoes" && (
            <div className="card" style={{ overflow: "hidden" }}>
              {sessoes.length === 0 ? (
                <div className="empty-state" style={{ padding: "2rem" }}>
                  <p className="empty-state-title">Nenhuma sessão registrada</p>
                  <Link href={`/sessoes/nova?paciente=${paciente.id}`} className="btn btn-primary" style={{ marginTop: "1rem" }}>Agendar sessão</Link>
                </div>
              ) : (
                <table className="table">
                  <thead><tr><th>Data</th><th>Hora</th><th>Status</th><th>Modalidade</th><th>Valor</th><th>Pago</th></tr></thead>
                  <tbody>
                    {sessoes.map((s) => (
                      <tr key={s.id}>
                        <td>{formatDate(s.data)}</td>
                        <td>{s.hora.slice(0, 5)}</td>
                        <td><SessaoStatusMenu sessaoId={s.id} currentStatus={s.status} /></td>
                        <td style={{ color: "var(--text-secondary)" }}>{s.modalidade}</td>
                        <td>{s.valor != null ? formatCurrency(s.valor) : "—"}</td>
                        <td>{s.pago ? <span className="badge badge-green">Pago</span> : <span className="badge badge-gray">Pendente</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === "financeiro" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="stat-card">
                  <p className="stat-label">Total pago</p>
                  <p className="stat-value" style={{ fontSize: "1.5rem", color: "var(--success)" }}>{formatCurrency(totalPago)}</p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Pendente</p>
                  <p className="stat-value" style={{ fontSize: "1.5rem", color: totalPendente > 0 ? "var(--danger)" : "var(--text-muted)" }}>{formatCurrency(totalPendente)}</p>
                </div>
              </div>
              {transacoes.length > 0 && (
                <div className="card" style={{ overflow: "hidden" }}>
                  <table className="table">
                    <thead><tr><th>Data</th><th>Tipo</th><th>Descrição</th><th>Valor</th></tr></thead>
                    <tbody>
                      {transacoes.map((t) => (
                        <tr key={t.id}>
                          <td>{formatDate(t.data)}</td>
                          <td><span className={`badge ${t.tipo === "receita" ? "badge-green" : "badge-red"}`}>{t.tipo}</span></td>
                          <td style={{ color: "var(--text-secondary)" }}>{t.descricao ?? "—"}</td>
                          <td style={{ fontWeight: 500 }}>{formatCurrency(t.valor)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
