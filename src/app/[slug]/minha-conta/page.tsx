"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EdenMindLogo from "@/components/EdenMindLogo";
import Link from "next/link";
import { formatDate } from "@/lib/format";

type Sessao = { id: string; data: string; hora: string; status: string; modalidade: string };

export default function MinhaContaPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [view, setView] = useState<"loading" | "login" | "sending" | "sent" | "area">("loading");
  const [email, setEmail] = useState("");
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [nomeConsultorio, setNomeConsultorio] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.from("consultorios").select("nome_consultorio").eq("slug", slug).single()
      .then(({ data }) => { if (data) setNomeConsultorio(data.nome_consultorio); });

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { setView("login"); return; }
      const { data: consultorio } = await supabase.from("consultorios").select("id").eq("slug", slug).single();
      if (!consultorio) { setView("login"); return; }
      const { data: paciente } = await supabase.from("pacientes").select("id").eq("consultorio_id", consultorio.id).eq("auth_user_id", user.id).maybeSingle();
      if (!paciente) { setView("login"); return; }
      const { data: prox } = await supabase.from("sessoes").select("id, data, hora, status, modalidade").eq("paciente_id", paciente.id).gte("data", new Date().toISOString().split("T")[0]).order("data").order("hora").limit(10);
      if (prox) setSessoes(prox);
      setView("area");
    });
  }, [slug]);

  async function handleSendMagicLink() {
    if (!email.trim()) return;
    const supabase = createClient();
    setView("sending");
    await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: typeof window !== "undefined" ? window.location.href : undefined },
    });
    setView("sent");
  }

  const STATUS_LABEL: Record<string, string> = {
    agendada: "Agendada", confirmada: "Confirmada", realizada: "Realizada", cancelada: "Cancelada", falta: "Falta",
  };
  const STATUS_BADGE: Record<string, string> = {
    agendada: "badge-blue", confirmada: "badge-green", realizada: "badge-gray", cancelada: "badge-red", falta: "badge-yellow",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <EdenMindLogo size={32} />
          <h1 style={{ marginTop: "0.75rem", fontSize: "1.375rem" }}>{nomeConsultorio || "Consultório"}</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Área do paciente</p>
        </div>

        {view === "loading" && (
          <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "var(--text-muted)" }}>Carregando...</p>
          </div>
        )}

        {view === "login" && (
          <div className="card" style={{ padding: "1.75rem" }}>
            <h2 style={{ marginBottom: "0.375rem" }}>Acessar minha conta</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
              Digite seu email para receber um link de acesso.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  onKeyDown={(e) => e.key === "Enter" && handleSendMagicLink()}
                />
              </div>
              <button className="btn btn-primary" onClick={handleSendMagicLink} disabled={!email.trim()}>
                Enviar link de acesso
              </button>
            </div>
            <p style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.8125rem", color: "var(--text-muted)" }}>
              Não tem conta? <Link href={`/${slug}/agendar`} style={{ color: "var(--brand-600)" }}>Agende sua primeira sessão</Link>
            </p>
          </div>
        )}

        {view === "sending" && (
          <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ color: "var(--text-muted)" }}>Enviando...</p>
          </div>
        )}

        {view === "sent" && (
          <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
            <p style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📬</p>
            <h2 style={{ marginBottom: "0.5rem" }}>Verifique seu email!</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              Enviamos um link de acesso para <strong>{email}</strong>. Clique no link para entrar na sua conta.
            </p>
          </div>
        )}

        {view === "area" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="card" style={{ padding: "1.5rem" }}>
              <h2 style={{ marginBottom: "1rem" }}>Próximas sessões</h2>
              {sessoes.length === 0 ? (
                <div>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "1rem" }}>Você não tem sessões agendadas.</p>
                  <Link href={`/${slug}/agendar`} className="btn btn-primary">Agendar sessão</Link>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                  {sessoes.map((s) => (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem", background: "var(--bg-subtle)", borderRadius: "var(--radius)" }}>
                      <div>
                        <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>{formatDate(s.data)} · {s.hora.slice(0, 5)}</p>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                          {s.modalidade === "online" ? "💻 Online" : "🏥 Presencial"}
                        </p>
                      </div>
                      <span className={`badge ${STATUS_BADGE[s.status] ?? "badge-gray"}`}>
                        {STATUS_LABEL[s.status] ?? s.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              className="btn btn-ghost"
              style={{ alignSelf: "center", color: "var(--danger)" }}
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                setView("login");
              }}
            >
              Sair da conta
            </button>
          </div>
        )}

        <div style={{ marginTop: "2rem", textAlign: "center" }}>
          <Link href={`/${slug}`} style={{ fontSize: "0.8125rem", color: "var(--text-muted)", textDecoration: "none" }}>
            ← Voltar ao consultório
          </Link>
        </div>
      </div>
    </div>
  );
}
