"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Topbar from "@/components/Topbar";

type Paciente = { id: string; nome: string };

export default function NovaAnamnese() {
  const router = useRouter();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [pacienteId, setPacienteId] = useState("");
  const [tipo, setTipo] = useState("adulto");
  const [modo, setModo] = useState<"presencial" | "remoto">("presencial");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("consultorios").select("id").eq("owner_user_id", user.id).single().then(({ data: c }) => {
        if (!c) return;
        supabase.from("pacientes").select("id, nome").eq("consultorio_id", c.id).eq("status", "ativo").order("nome").then(({ data }) => {
          setPacientes(data ?? []);
        });
      });
    });
  }, []);

  async function handleCreate() {
    if (!pacienteId) { setError("Selecione um paciente."); return; }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: c } = await supabase.from("consultorios").select("id").eq("owner_user_id", user!.id).single();

      const token = modo === "remoto" ? crypto.randomUUID() : null;

      const { data: anamnese, error: err } = await supabase
        .from("anamneses")
        .insert({
          consultorio_id: c!.id,
          paciente_id: pacienteId,
          tipo,
          status: modo === "remoto" ? "enviada_paciente" : "rascunho",
          link_paciente: token,
        })
        .select("id")
        .single();

      if (err) throw err;

      if (modo === "remoto" && token) {
        const link = `${window.location.origin}/anamnese/${token}`;
        await navigator.clipboard.writeText(link).catch(() => {});
        alert(`Link copiado! Compartilhe com o paciente:\n${link}`);
        router.push("/anamneses");
      } else {
        router.push(`/anamneses/${anamnese!.id}`);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao criar anamnese");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Topbar title="Nova anamnese" />
      <div style={{ padding: "1.5rem", maxWidth: 520 }}>
        <div className="card" style={{ padding: "1.75rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {error && (
            <div style={{ background: "var(--danger-bg)", border: "1px solid #DDB8B5", borderRadius: "var(--radius)", padding: "0.75rem", fontSize: "0.875rem", color: "var(--danger)" }}>
              {error}
            </div>
          )}
          <div>
            <label className="label">Paciente *</label>
            <select className="select" value={pacienteId} onChange={(e) => setPacienteId(e.target.value)}>
              <option value="">Selecionar paciente</option>
              {pacientes.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Tipo de anamnese</label>
            <select className="select" value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="adulto">Adulto</option>
              <option value="infantil">Infantil</option>
              <option value="adolescente">Adolescente</option>
              <option value="casal">Casal</option>
            </select>
          </div>
          <div>
            <label className="label">Modo de preenchimento</label>
            <div style={{ display: "flex", gap: "1rem", marginTop: "0.25rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                <input type="radio" name="modo" value="presencial" checked={modo === "presencial"} onChange={() => setModo("presencial")} />
                Preencher agora
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.875rem" }}>
                <input type="radio" name="modo" value="remoto" checked={modo === "remoto"} onChange={() => setModo("remoto")} />
                Enviar link ao paciente
              </label>
            </div>
          </div>
          {modo === "remoto" && (
            <div style={{ background: "var(--sage-50)", borderRadius: "var(--radius)", padding: "0.875rem", fontSize: "0.875rem", color: "var(--sage-700)", border: "1px solid var(--sage-100)" }}>
              Um link único será gerado e copiado para sua área de transferência. O paciente poderá preencher sem criar conta.
            </div>
          )}
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
            <button className="btn btn-ghost" onClick={() => router.back()}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
              {loading ? "Criando..." : modo === "remoto" ? "Gerar link" : "Iniciar preenchimento"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
