"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function TCLEModal({
  pacienteId,
  pacienteNome,
  onClose,
  onAccept,
}: {
  pacienteId: string;
  pacienteNome: string;
  onClose: () => void;
  onAccept: () => void;
}) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  async function handleAccept() {
    setLoading(true);
    try {
      let ip = "";
      try {
        const res = await fetch("https://api.ipify.org?format=json");
        const data = await res.json();
        ip = data.ip;
      } catch {}
      const supabase = createClient();
      await supabase.from("pacientes").update({
        tcle_assinado: true,
        tcle_assinado_em: new Date().toISOString(),
        tcle_ip: ip,
      }).eq("id", pacienteId);
      onAccept();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgb(0 0 0 / 0.4)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1rem",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card" style={{ width: "100%", maxWidth: 560, padding: "2rem", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2>Termo de Consentimento Livre e Esclarecido</h2>
          <button onClick={onClose} aria-label="Fechar" className="btn btn-ghost" style={{ padding: "0.25rem" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m18 6-12 12M6 6l12 12"/></svg>
          </button>
        </div>

        <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "1.5rem" }}>
          <p style={{ marginBottom: "1rem" }}>
            <strong>Paciente: {pacienteNome}</strong>
          </p>
          <p style={{ marginBottom: "0.75rem" }}>
            Este termo visa garantir sua plena ciência sobre o atendimento psicológico que você está prestes a iniciar, em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018) e o Código de Ética Profissional do Psicólogo.
          </p>
          <p style={{ marginBottom: "0.75rem" }}>
            <strong>Coleta de dados:</strong> Para a realização do acompanhamento psicológico, serão coletados dados pessoais e de saúde, incluindo nome, data de nascimento, contato e registros das sessões (prontuário). Esses dados são necessários para a prestação adequada do serviço.
          </p>
          <p style={{ marginBottom: "0.75rem" }}>
            <strong>Sigilo profissional:</strong> Todas as informações compartilhadas durante as sessões são protegidas pelo sigilo profissional, conforme determina o Código de Ética do Psicólogo (CFP). Dados clínicos não serão divulgados a terceiros sem seu consentimento expresso, exceto nas situações previstas em lei.
          </p>
          <p style={{ marginBottom: "0.75rem" }}>
            <strong>Armazenamento:</strong> Seus dados serão armazenados em ambiente seguro e criptografado, com acesso restrito ao profissional responsável pelo seu atendimento.
          </p>
          <p style={{ marginBottom: "0.75rem" }}>
            <strong>Seus direitos (LGPD):</strong> Você tem o direito de acessar, corrigir, solicitar a exclusão ou portabilidade dos seus dados a qualquer momento, mediante solicitação ao profissional responsável.
          </p>
          <p style={{ marginBottom: "0.75rem" }}>
            <strong>Direito de recesso:</strong> Você pode interromper o acompanhamento a qualquer momento, sem necessidade de justificativa.
          </p>
          <p>
            Ao clicar em &ldquo;Aceitar e assinar&rdquo;, você declara ter lido e compreendido este termo e consente com o tratamento dos seus dados para as finalidades descritas acima.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleAccept} disabled={loading}>
            {loading ? "Registrando..." : "Aceitar e assinar"}
          </button>
        </div>
      </div>
    </div>
  );
}
