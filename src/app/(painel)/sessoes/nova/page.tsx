"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Topbar from "@/components/Topbar";
import Link from "next/link";

type PacienteItem = { id: string; nome: string; valor_sessao: number | null };

export default function NovaSessaoPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem" }}>Carregando...</div>}>
      <NovaSessaoForm />
    </Suspense>
  );
}

function NovaSessaoForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [pacientes, setPacientes] = useState<PacienteItem[]>([]);
  const [pacienteSearch, setPacienteSearch] = useState("");
  const [pacienteFiltrado, setPacienteFiltrado] = useState<PacienteItem[]>([]);
  const [pacienteId, setPacienteId] = useState(searchParams.get("paciente") ?? "");
  const [showDropdown, setShowDropdown] = useState(false);

  const [data, setData] = useState(searchParams.get("data") ?? "");
  const [hora, setHora] = useState(searchParams.get("hora") ?? "");
  const [horariosDisponiveis, setHorariosDisponiveis] = useState<string[]>([]);
  const [duracao, setDuracao] = useState(50);
  const [modalidade, setModalidade] = useState("presencial");
  const [linkVideochamada, setLinkVideochamada] = useState("");
  const [valor, setValor] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("pix");
  const [notasPre, setNotasPre] = useState("");
  const [recorrente, setRecorrente] = useState(false);
  const [recorrenciaRegra, setRecorrenciaRegra] = useState("semanal");
  const [recorrenciaAte, setRecorrenciaAte] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [consultorioId, setConsultorioId] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("consultorios").select("id, duracao_sessao_min").eq("owner_user_id", user.id).single().then(({ data: c }) => {
        if (c) { setConsultorioId(c.id); setDuracao(c.duracao_sessao_min ?? 50); }
      });
      supabase.from("pacientes").select("id, nome, valor_sessao").eq("consultorio_id", "placeholder").then(() => {});
      supabase.from("profiles").select("consultorio_id").eq("id", user.id).single().then(({ data: p }) => {
        if (p?.consultorio_id) {
          supabase.from("pacientes").select("id, nome, valor_sessao").eq("consultorio_id", p.consultorio_id).order("nome").then(({ data }) => {
            if (data) setPacientes(data);
          });
        }
      });
    });
  }, []);

  useEffect(() => {
    if (pacienteSearch.trim()) {
      setPacienteFiltrado(pacientes.filter((p) => p.nome.toLowerCase().includes(pacienteSearch.toLowerCase())));
    } else {
      setPacienteFiltrado([]);
    }
  }, [pacienteSearch, pacientes]);

  const fetchHorarios = useCallback(async () => {
    if (!consultorioId || !data) { setHorariosDisponiveis([]); return; }
    const supabase = createClient();
    const { data: slots } = await supabase.rpc("get_horarios_disponiveis", {
      p_consultorio_id: consultorioId,
      p_data: data,
    });
    if (slots) setHorariosDisponiveis(slots.map((s: { hora: string }) => s.hora));
  }, [consultorioId, data]);

  useEffect(() => { fetchHorarios(); }, [fetchHorarios]);

  function selectPaciente(p: PacienteItem) {
    setPacienteId(p.id);
    setPacienteSearch(p.nome);
    setShowDropdown(false);
    if (p.valor_sessao) setValor(String(p.valor_sessao));
  }

  function addDaysToDate(isoDate: string, days: number): string {
    const d = new Date(isoDate + "T00:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  }

  function getRecurrenceDates(): string[] {
    if (!recorrente || !data || !recorrenciaAte) return [data];
    const dates: string[] = [data];
    const intervalDays = recorrenciaRegra === "semanal" ? 7 : recorrenciaRegra === "quinzenal" ? 14 : 30;
    const maxDate = recorrenciaAte;
    let current = data;
    for (let i = 0; i < 100; i++) {
      current = addDaysToDate(current, intervalDays);
      if (current > maxDate) break;
      dates.push(current);
    }
    return dates;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pacienteId) { setError("Selecione um paciente."); return; }
    if (!data) { setError("Selecione a data."); return; }
    if (!hora) { setError("Selecione o horário."); return; }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const dates = getRecurrenceDates();
      const groupId = dates.length > 1 ? crypto.randomUUID() : null;

      const inserts = dates.map((d) => ({
        consultorio_id: consultorioId,
        paciente_id: pacienteId,
        data: d,
        hora,
        duracao_min: duracao,
        status: "agendada",
        modalidade,
        link_videochamada: modalidade === "online" ? linkVideochamada || null : null,
        valor: valor ? parseFloat(valor) : null,
        forma_pagamento: formaPagamento || null,
        notas_pre: notasPre || null,
        recorrente: dates.length > 1,
        recorrencia_regra: dates.length > 1 ? recorrenciaRegra : null,
        recorrencia_grupo: groupId,
      }));

      const { error: err } = await supabase.from("sessoes").insert(inserts);
      if (err) throw err;
      router.push(`/agenda?toast=Sessão+agendada&type=success`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao agendar sessão");
    } finally {
      setLoading(false);
    }
  }

  const hoje = new Date().toISOString().split("T")[0];
  const maxDate = addDaysToDate(hoje, 180);

  return (
    <div>
      <Topbar title="Nova Sessão" />
      <div style={{ padding: "1.5rem", maxWidth: 600 }}>
        {error && (
          <div style={{ background: "var(--danger-bg)", border: "1px solid #F5C2C7", borderRadius: "var(--radius)", padding: "0.75rem 1rem", marginBottom: "1.25rem", fontSize: "0.875rem", color: "var(--danger)" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ position: "relative" }}>
              <label className="label">Paciente *</label>
              <input
                className="input"
                value={pacienteSearch}
                onChange={(e) => { setPacienteSearch(e.target.value); setShowDropdown(true); if (!e.target.value) { setPacienteId(""); } }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Buscar paciente..."
              />
              {showDropdown && pacienteFiltrado.length > 0 && (
                <div className="card" style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50, padding: "0.25rem", maxHeight: 200, overflowY: "auto" }}>
                  {pacienteFiltrado.map((p) => (
                    <button key={p.id} type="button" onClick={() => selectPaciente(p)} style={{
                      display: "block", width: "100%", textAlign: "left",
                      padding: "0.5rem 0.75rem", fontSize: "0.875rem",
                      background: "none", border: "none", cursor: "pointer",
                      borderRadius: "var(--radius-sm)", fontFamily: "inherit",
                      color: "var(--text-primary)",
                    }}>
                      {p.nome}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label className="label">Data *</label>
                <input type="date" className="input" value={data} min={hoje} onChange={(e) => setData(e.target.value)} />
              </div>
              <div>
                <label className="label">Horário *</label>
                {horariosDisponiveis.length > 0 ? (
                  <select className="select" value={hora} onChange={(e) => setHora(e.target.value)}>
                    <option value="">Selecionar horário</option>
                    {horariosDisponiveis.map((h) => (
                      <option key={h} value={h}>{h.slice(0, 5)}</option>
                    ))}
                  </select>
                ) : (
                  <input type="time" className="input" value={hora} onChange={(e) => setHora(e.target.value)} />
                )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label className="label">Duração</label>
                <select className="select" value={duracao} onChange={(e) => setDuracao(Number(e.target.value))}>
                  <option value={30}>30 min</option>
                  <option value={40}>40 min</option>
                  <option value={50}>50 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
              <div>
                <label className="label">Modalidade</label>
                <select className="select" value={modalidade} onChange={(e) => setModalidade(e.target.value)}>
                  <option value="presencial">Presencial</option>
                  <option value="online">Online</option>
                </select>
              </div>
            </div>

            {modalidade === "online" && (
              <div>
                <label className="label">Link de videochamada</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input className="input" value={linkVideochamada} onChange={(e) => setLinkVideochamada(e.target.value)} placeholder="https://meet.google.com/..." style={{ flex: 1 }} />
                  <button type="button" className="btn btn-secondary" onClick={() => setLinkVideochamada("https://meet.google.com/novo")}>
                    Gerar Meet
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label className="label">Valor (R$)</label>
                <input type="number" step="0.01" min="0" className="input" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0.00" />
              </div>
              <div>
                <label className="label">Forma de pagamento</label>
                <select className="select" value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)}>
                  <option value="pix">Pix</option>
                  <option value="cartao">Cartão</option>
                  <option value="transferencia">Transferência</option>
                  <option value="convenio">Convênio</option>
                  <option value="pacote">Pacote</option>
                  <option value="isento">Isento</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Notas pré-sessão</label>
              <textarea className="textarea" value={notasPre} onChange={(e) => setNotasPre(e.target.value)} placeholder="Anotações para se preparar para a sessão..." />
            </div>
          </div>

          <div className="card" style={{ padding: "1.25rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.625rem", cursor: "pointer", fontSize: "0.875rem", fontWeight: 500 }}>
              <input type="checkbox" checked={recorrente} onChange={(e) => setRecorrente(e.target.checked)} />
              Sessão recorrente
            </label>
            {recorrente && (
              <div style={{ marginTop: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Repetir</label>
                  <select className="select" value={recorrenciaRegra} onChange={(e) => setRecorrenciaRegra(e.target.value)}>
                    <option value="semanal">Semanalmente</option>
                    <option value="quinzenal">Quinzenalmente</option>
                    <option value="mensal">Mensalmente</option>
                  </select>
                </div>
                <div>
                  <label className="label">Até (máx. 6 meses)</label>
                  <input type="date" className="input" value={recorrenciaAte} min={data || hoje} max={maxDate} onChange={(e) => setRecorrenciaAte(e.target.value)} />
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
            <Link href="/agenda" className="btn btn-secondary">Cancelar</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Agendando..." : recorrente ? `Agendar sessões recorrentes` : "Agendar sessão"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
