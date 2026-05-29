"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, formatDate, calcularIdade, getInitials } from "@/lib/format";
import TCLEModal from "@/components/TCLEModal";
import PacienteStatusMenu from "@/components/PacienteStatusMenu";
import SessaoStatusMenu from "@/components/SessaoStatusMenu";
import GerarDocumentoModal from "@/components/GerarDocumentoModal";
import MoodTrackerChart from "@/components/MoodTrackerChart";
import QuestionarioCard from "@/components/QuestionarioCard";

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
type Sessao = { id: string; data: string; hora: string; status: string; modalidade: string; valor: number | null; pago: boolean; };
type Transacao = { id: string; tipo: string; descricao: string | null; valor: number; data: string; categoria: string | null; };
type Anamnese = { id: string; tipo: string; data_aplicacao: string; status: string; };
type Documento = { id: string; titulo: string; categoria: string; data_emissao: string; };
type Tarefa = { id: string; titulo: string; descricao: string | null; tipo: string; prazo: string | null; concluida: boolean; };
type Questionario = { id: string; nome: string; tipo: string; data_aplicacao: string; pontuacao_total: number | null; interpretacao: string | null; observacoes: string | null; };
type MoodEntry = { id: string; data: string; humor: number; ansiedade: number | null; sono_qualidade: number | null; energia: number | null; };

type Tab = "timeline" | "evolucao" | "anamneses" | "documentos" | "tarefas" | "questionarios" | "mood" | "financeiro" | "sessoes";

const TABS: { key: Tab; label: string }[] = [
  { key: "timeline", label: "Linha do tempo" },
  { key: "evolucao", label: "Evolução" },
  { key: "anamneses", label: "Anamneses" },
  { key: "documentos", label: "Documentos" },
  { key: "tarefas", label: "Tarefas" },
  { key: "questionarios", label: "Questionários" },
  { key: "mood", label: "Mood" },
  { key: "financeiro", label: "Financeiro" },
  { key: "sessoes", label: "Sessões" },
];

export default function PacienteView({
  paciente: initialPaciente,
  sessoes,
  transacoes,
  anamneses,
  documentos,
  tarefas: initialTarefas,
  questionarios,
  moodEntries,
  timelineSlot,
}: {
  paciente: Paciente;
  sessoes: Sessao[];
  transacoes: Transacao[];
  anamneses: Anamnese[];
  documentos: Documento[];
  tarefas: Tarefa[];
  questionarios: Questionario[];
  moodEntries: MoodEntry[];
  timelineSlot: React.ReactNode;
}) {
  const router = useRouter();
  const [paciente, setPaciente] = useState(initialPaciente);
  const [tarefas, setTarefas] = useState(initialTarefas);
  const [activeTab, setActiveTab] = useState<Tab>("timeline");
  const [showTcle, setShowTcle] = useState(false);
  const [showGerarDoc, setShowGerarDoc] = useState(false);
  const [novaTarefa, setNovaTarefa] = useState("");
  const [savingTarefa, setSavingTarefa] = useState(false);

  const idade = calcularIdade(paciente.data_nascimento);
  const totalPago = transacoes.filter((t) => t.tipo === "receita").reduce((s, t) => s + Number(t.valor), 0);
  const totalPendente = sessoes.filter((s) => s.status === "realizada" && !s.pago).reduce((s, sess) => s + Number(sess.valor ?? 0), 0);

  const PLANO_LABEL: Record<string, string> = { particular: "Particular", convenio: "Convênio", pacote: "Pacote", isento: "Isento" };
  const STATUS_ANAMNESE: Record<string, string> = { rascunho: "Rascunho", enviada: "Enviada", preenchida: "Preenchida" };
  const STATUS_ANAMNESE_BADGE: Record<string, string> = { rascunho: "badge-gray", enviada: "badge-brand", preenchida: "badge-green" };

  async function toggleTarefa(id: string, current: boolean) {
    const supabase = createClient();
    await supabase.from("tarefas_terapeuticas").update({ concluida: !current, concluida_em: !current ? new Date().toISOString() : null }).eq("id", id);
    setTarefas((ts) => ts.map((t) => t.id === id ? { ...t, concluida: !current } : t));
  }

  async function handleAddTarefa() {
    if (!novaTarefa.trim()) return;
    setSavingTarefa(true);
    try {
      const supabase = createClient();
      const { data: consultorio } = await supabase.auth.getUser().then(({ data: { user } }) =>
        supabase.from("consultorios").select("id").eq("owner_user_id", user!.id).single()
      );
      const { data } = await supabase.from("tarefas_terapeuticas").insert({
        consultorio_id: consultorio!.id,
        paciente_id: paciente.id,
        titulo: novaTarefa.trim(),
        tipo: "exercicio",
      }).select("id, titulo, descricao, tipo, prazo, concluida").single();
      if (data) setTarefas((ts) => [data as Tarefa, ...ts]);
      setNovaTarefa("");
    } finally {
      setSavingTarefa(false);
    }
  }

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
      {showGerarDoc && (
        <GerarDocumentoModal
          pacienteId={paciente.id}
          onClose={() => { setShowGerarDoc(false); router.refresh(); }}
        />
      )}

      <div style={{ display: "flex", gap: "1.5rem", padding: "1.5rem", alignItems: "flex-start" }}>
        {/* Sidebar do paciente */}
        <div style={{ width: 256, flexShrink: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="card" style={{ padding: "1.5rem", textAlign: "center" }}>
            <div className="avatar avatar-lg avatar-brand" style={{ width: 60, height: 60, fontSize: "1.25rem", margin: "0 auto 0.75rem" }}>
              {getInitials(paciente.nome)}
            </div>
            <h2 style={{ marginBottom: "0.375rem", fontSize: "1rem" }}>{paciente.nome}</h2>
            {idade && <p style={{ color: "var(--text-muted)", fontSize: "0.8125rem", marginBottom: "0.5rem" }}>{idade} anos</p>}
            <PacienteStatusMenu pacienteId={paciente.id} currentStatus={paciente.status} />
          </div>

          <div className="card" style={{ padding: "1.125rem", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            {paciente.tcle_assinado ? (
              <div className="lgpd-badge" style={{ justifyContent: "center" }}>
                ✓ TCLE assinado
              </div>
            ) : (
              <button className="btn btn-secondary btn-sm" onClick={() => setShowTcle(true)}>
                Assinar TCLE
              </button>
            )}
            <hr className="divider" />
            {paciente.telefone && (
              <div>
                <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Telefone</p>
                <p style={{ fontSize: "0.8125rem" }}>{paciente.telefone}</p>
              </div>
            )}
            {paciente.email && (
              <div>
                <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Email</p>
                <p style={{ fontSize: "0.8125rem", wordBreak: "break-all" }}>{paciente.email}</p>
              </div>
            )}
            <div>
              <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.125rem" }}>Plano</p>
              <p style={{ fontSize: "0.8125rem" }}>{PLANO_LABEL[paciente.plano] ?? paciente.plano}</p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Link href={`/pacientes/${paciente.id}/editar`} className="btn btn-secondary btn-sm" style={{ justifyContent: "center" }}>Editar dados</Link>
            <Link href={`/sessoes/nova?paciente=${paciente.id}`} className="btn btn-secondary btn-sm" style={{ justifyContent: "center" }}>Nova sessão</Link>
            <Link href={`/pacientes/${paciente.id}/prontuario`} className="btn btn-primary btn-sm" style={{ justifyContent: "center" }}>Prontuário</Link>
          </div>
        </div>

        {/* Conteúdo com abas */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: "1.25rem", overflowX: "auto" }}>
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: "0.5rem 1rem",
                  fontSize: "0.8125rem",
                  fontWeight: activeTab === tab.key ? 600 : 400,
                  color: activeTab === tab.key ? "var(--brand-700)" : "var(--text-muted)",
                  borderBottom: activeTab === tab.key ? "2px solid var(--brand-600)" : "2px solid transparent",
                  background: "none",
                  border: "none",
                  borderBottomStyle: "solid",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  whiteSpace: "nowrap",
                  marginBottom: -1,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "timeline" && (
            <div>{timelineSlot}</div>
          )}

          {activeTab === "evolucao" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
                <div className="stat-card">
                  <p className="stat-label">Total de sessões</p>
                  <p className="stat-value">{paciente.total_sessoes}</p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Última sessão</p>
                  <p className="stat-value" style={{ fontSize: "1.125rem" }}>{formatDate(paciente.ultima_sessao) ?? "—"}</p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Valor da sessão</p>
                  <p className="stat-value" style={{ fontSize: "1.125rem" }}>{paciente.valor_sessao ? formatCurrency(paciente.valor_sessao) : "—"}</p>
                </div>
              </div>
              {paciente.motivo_busca && (
                <div className="card" style={{ padding: "1.25rem" }}>
                  <h3 style={{ marginBottom: "0.5rem", fontSize: "0.875rem" }}>Motivo da busca</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{paciente.motivo_busca}</p>
                </div>
              )}
              {paciente.observacoes && (
                <div className="card" style={{ padding: "1.25rem" }}>
                  <h3 style={{ marginBottom: "0.5rem", fontSize: "0.875rem" }}>Observações</h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{paciente.observacoes}</p>
                </div>
              )}
              <Link href={`/pacientes/${paciente.id}/prontuario`} className="btn btn-primary" style={{ width: "fit-content" }}>
                Acessar prontuário completo →
              </Link>
            </div>
          )}

          {activeTab === "anamneses" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Link href={`/anamneses/nova?paciente=${paciente.id}`} className="btn btn-primary btn-sm">+ Nova anamnese</Link>
              </div>
              {anamneses.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">Nenhuma anamnese</p>
                  <p className="empty-state-desc">Envie uma anamnese ao paciente para coleta estruturada de histórico.</p>
                </div>
              ) : (
                <div className="card" style={{ overflow: "hidden" }}>
                  <table className="table">
                    <thead><tr><th>Tipo</th><th>Data</th><th>Status</th><th></th></tr></thead>
                    <tbody>
                      {anamneses.map((a) => (
                        <tr key={a.id}>
                          <td style={{ textTransform: "capitalize" }}>{a.tipo}</td>
                          <td>{formatDate(a.data_aplicacao)}</td>
                          <td><span className={`badge ${STATUS_ANAMNESE_BADGE[a.status] ?? "badge-gray"}`}>{STATUS_ANAMNESE[a.status] ?? a.status}</span></td>
                          <td><Link href={`/anamneses/${a.id}`} style={{ fontSize: "0.8125rem", color: "var(--brand-600)" }}>Ver →</Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "documentos" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button className="btn btn-primary btn-sm" onClick={() => setShowGerarDoc(true)}>+ Gerar documento</button>
              </div>
              {documentos.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">Nenhum documento gerado</p>
                  <p className="empty-state-desc">Gere recibos, atestados, declarações e outros documentos com 1 clique.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {documentos.map((d) => (
                    <div key={d.id} className="card" style={{ padding: "0.875rem 1.125rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>{d.titulo}</p>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{d.categoria} · {formatDate(d.data_emissao)}</p>
                      </div>
                      <Link href={`/documentos?id=${d.id}`} style={{ fontSize: "0.8125rem", color: "var(--brand-600)" }}>Ver →</Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "tarefas" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  className="input"
                  placeholder="Nova tarefa terapêutica..."
                  value={novaTarefa}
                  onChange={(e) => setNovaTarefa(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAddTarefa(); }}
                  style={{ flex: 1 }}
                />
                <button className="btn btn-primary btn-sm" onClick={handleAddTarefa} disabled={savingTarefa || !novaTarefa.trim()}>
                  Adicionar
                </button>
              </div>
              {tarefas.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">Nenhuma tarefa</p>
                  <p className="empty-state-desc">Adicione tarefas terapêuticas para o paciente realizar entre as sessões.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {tarefas.map((t) => (
                    <div
                      key={t.id}
                      className="card"
                      style={{ padding: "0.875rem 1.125rem", display: "flex", alignItems: "center", gap: "0.75rem", opacity: t.concluida ? 0.6 : 1 }}
                    >
                      <input
                        type="checkbox"
                        checked={t.concluida}
                        onChange={() => toggleTarefa(t.id, t.concluida)}
                        style={{ flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 500, fontSize: "0.875rem", textDecoration: t.concluida ? "line-through" : "none" }}>{t.titulo}</p>
                        {t.descricao && <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>{t.descricao}</p>}
                        {t.prazo && <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Prazo: {formatDate(t.prazo)}</p>}
                      </div>
                      <span className="badge badge-gray">{t.tipo}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "questionarios" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {questionarios.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state-title">Nenhum questionário</p>
                  <p className="empty-state-desc">Aplique escalas psicométricas como BDI, BAI, PHQ-9 e GAD-7.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {questionarios.map((q) => <QuestionarioCard key={q.id} q={q} />)}
                </div>
              )}
            </div>
          )}

          {activeTab === "mood" && (
            <div className="card" style={{ padding: "1.25rem" }}>
              <h3 style={{ marginBottom: "1rem", fontSize: "0.9375rem" }}>Rastreamento de humor</h3>
              <MoodTrackerChart entries={moodEntries} />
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
        </div>
      </div>
    </>
  );
}
