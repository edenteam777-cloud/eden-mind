"use client";
import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PhoneInput from "@/components/PhoneInput";
import EdenMindLogo from "@/components/EdenMindLogo";
import Link from "next/link";

type Consultorio = {
  id: string; nome_consultorio: string; especialidade: string | null;
  atende_presencial: boolean; atende_online: boolean;
  valor_sessao_padrao: number | null;
};

type Step = 1 | 2 | 3 | 4 | 5 | "success";

export default function AgendarPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [consultorio, setConsultorio] = useState<Consultorio | null>(null);
  const [loadingC, setLoadingC] = useState(true);
  const [step, setStep] = useState<Step>(1);

  const [modalidade, setModalidade] = useState<"presencial" | "online">("presencial");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [horariosDisponiveis, setHorariosDisponiveis] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.from("consultorios").select("id, nome_consultorio, especialidade, atende_presencial, atende_online, valor_sessao_padrao").eq("slug", slug).single()
      .then(({ data }) => { if (data) setConsultorio(data as Consultorio); setLoadingC(false); });
  }, [slug]);

  const fetchHorarios = useCallback(async () => {
    if (!consultorio || !data) { setHorariosDisponiveis([]); return; }
    const supabase = createClient();
    const { data: slots } = await supabase.rpc("get_horarios_disponiveis", {
      p_consultorio_id: consultorio.id,
      p_data: data,
    });
    if (slots) setHorariosDisponiveis(slots.map((s: { hora: string }) => s.hora));
  }, [consultorio, data]);

  useEffect(() => { fetchHorarios(); }, [fetchHorarios]);

  const hoje = new Date().toISOString().split("T")[0];
  const maxDate = (() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split("T")[0]; })();

  async function handleFinalSubmit() {
    if (!consultorio) return;
    if (!nome.trim() || !telefone.trim()) { setError("Nome e telefone são obrigatórios."); return; }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      let pacienteId: string;

      const { data: existing } = await supabase
        .from("pacientes").select("id").eq("consultorio_id", consultorio.id).eq("telefone", telefone).maybeSingle();

      if (existing) {
        pacienteId = existing.id;
      } else {
        const { data: novo, error: e1 } = await supabase.from("pacientes").insert({
          consultorio_id: consultorio.id,
          nome, email: email || null, telefone,
          status: "ativo", plano: "particular",
        }).select("id").single();
        if (e1) throw e1;
        pacienteId = novo!.id;
      }

      const { error: e2 } = await supabase.from("sessoes").insert({
        consultorio_id: consultorio.id,
        paciente_id: pacienteId,
        data, hora, modalidade,
        status: "agendada",
        valor: consultorio.valor_sessao_padrao,
      });
      if (e2) throw e2;
      setStep("success");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao agendar");
    } finally {
      setLoading(false);
    }
  }

  if (loadingC) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
        <p style={{ color: "var(--text-muted)" }}>Carregando...</p>
      </div>
    );
  }

  if (!consultorio) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
        <p style={{ color: "var(--text-muted)" }}>Consultório não encontrado.</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "2rem 1rem", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <EdenMindLogo size={32} />
          <h1 style={{ marginTop: "0.75rem", fontSize: "1.5rem" }}>{consultorio.nome_consultorio}</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Agendamento online</p>
        </div>

        {step !== "success" && (
          <div style={{ display: "flex", gap: "0.375rem", marginBottom: "1.75rem" }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} style={{ flex: 1, height: 4, borderRadius: 99, background: s <= (step as number) ? "var(--brand-600)" : "var(--border)", transition: "background 0.2s" }} />
            ))}
          </div>
        )}

        {error && (
          <div style={{ background: "var(--danger-bg)", border: "1px solid #F5C2C7", borderRadius: "var(--radius)", padding: "0.75rem 1rem", marginBottom: "1.25rem", fontSize: "0.875rem", color: "var(--danger)" }}>
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="card" style={{ padding: "1.75rem" }}>
            <h2 style={{ marginBottom: "1.25rem" }}>Como prefere ser atendido?</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {consultorio.atende_presencial && (
                <button
                  type="button"
                  onClick={() => { setModalidade("presencial"); setStep(2); }}
                  className="card"
                  style={{
                    padding: "1.25rem", textAlign: "left", cursor: "pointer",
                    border: `1px solid ${modalidade === "presencial" ? "var(--brand-500)" : "var(--border)"}`,
                    background: modalidade === "presencial" ? "var(--brand-50)" : "var(--surface)",
                  }}
                >
                  <p style={{ fontSize: "1.25rem", marginBottom: "0.25rem" }}>🏥</p>
                  <p style={{ fontWeight: 600 }}>Presencial</p>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Atendimento no consultório</p>
                </button>
              )}
              {consultorio.atende_online && (
                <button
                  type="button"
                  onClick={() => { setModalidade("online"); setStep(2); }}
                  className="card"
                  style={{
                    padding: "1.25rem", textAlign: "left", cursor: "pointer",
                    border: `1px solid ${modalidade === "online" ? "var(--brand-500)" : "var(--border)"}`,
                    background: modalidade === "online" ? "var(--brand-50)" : "var(--surface)",
                  }}
                >
                  <p style={{ fontSize: "1.25rem", marginBottom: "0.25rem" }}>💻</p>
                  <p style={{ fontWeight: 600 }}>Online</p>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Videochamada segura</p>
                </button>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="card" style={{ padding: "1.75rem" }}>
            <h2 style={{ marginBottom: "1.25rem" }}>Escolha a data</h2>
            <input
              type="date"
              className="input"
              value={data}
              min={hoje}
              max={maxDate}
              onChange={(e) => setData(e.target.value)}
              style={{ fontSize: "1rem" }}
            />
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setStep(1)}>Voltar</button>
              <button className="btn btn-primary" onClick={() => { if (!data) { setError("Selecione uma data."); return; } setError(""); setStep(3); }} disabled={!data}>Próximo</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card" style={{ padding: "1.75rem" }}>
            <h2 style={{ marginBottom: "1.25rem" }}>Escolha o horário</h2>
            {horariosDisponiveis.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
                Sem horários disponíveis para {data}. Tente outra data.
              </p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
                {horariosDisponiveis.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHora(h)}
                    className="btn"
                    style={{
                      background: hora === h ? "var(--brand-700)" : "var(--surface)",
                      color: hora === h ? "#fff" : "var(--text-primary)",
                      border: `1px solid ${hora === h ? "var(--brand-700)" : "var(--border)"}`,
                    }}
                  >
                    {h.slice(0, 5)}
                  </button>
                ))}
              </div>
            )}
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setStep(2)}>Voltar</button>
              <button className="btn btn-primary" onClick={() => { if (!hora) { setError("Selecione um horário."); return; } setError(""); setStep(4); }} disabled={!hora}>Próximo</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="card" style={{ padding: "1.75rem" }}>
            <h2 style={{ marginBottom: "1.25rem" }}>Seus dados</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="label">Nome completo *</label>
                <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" />
              </div>
              <div>
                <label className="label">Telefone *</label>
                <PhoneInput value={telefone} onChange={setTelefone} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setStep(3)}>Voltar</button>
              <button className="btn btn-primary" onClick={() => { if (!nome.trim() || !telefone.trim()) { setError("Nome e telefone são obrigatórios."); return; } setError(""); setStep(5); }}>Próximo</button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="card" style={{ padding: "1.75rem" }}>
            <h2 style={{ marginBottom: "1.25rem" }}>Confirmar agendamento</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.625rem 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Modalidade</span>
                <span style={{ fontWeight: 500 }}>{modalidade === "presencial" ? "🏥 Presencial" : "💻 Online"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.625rem 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Data</span>
                <span style={{ fontWeight: 500 }}>{data.split("-").reverse().join("/")}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.625rem 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Horário</span>
                <span style={{ fontWeight: 500 }}>{hora.slice(0, 5)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.625rem 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Paciente</span>
                <span style={{ fontWeight: 500 }}>{nome}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setStep(4)}>Voltar</button>
              <button className="btn btn-primary" onClick={handleFinalSubmit} disabled={loading}>
                {loading ? "Agendando..." : "Confirmar agendamento"}
              </button>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>✅</p>
            <h2 style={{ marginBottom: "0.5rem" }}>Agendamento confirmado!</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "0.375rem" }}>
              Sua sessão foi agendada para <strong>{data.split("-").reverse().join("/")} às {hora.slice(0, 5)}</strong>.
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
              Você receberá uma confirmação em breve. Em caso de dúvidas, entre em contato.
            </p>
            <Link href={`/${slug}`} className="btn btn-secondary">Voltar ao início</Link>
          </div>
        )}
      </div>
    </div>
  );
}
