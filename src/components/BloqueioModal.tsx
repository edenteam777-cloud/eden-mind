"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function BloqueioModal({
  consultorioId,
  onClose,
}: {
  consultorioId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error: err } = await supabase.from("bloqueios").insert({
      consultorio_id: consultorioId,
      data: fd.get("data"),
      hora_inicio: fd.get("hora_inicio"),
      hora_fim: fd.get("hora_fim"),
      motivo: fd.get("motivo"),
    });
    setLoading(false);
    if (err) { setError(err.message); return; }
    router.refresh();
    onClose();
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
      <div className="card" style={{ width: "100%", maxWidth: 440, padding: "1.5rem" }}>
        <h2 style={{ marginBottom: "1.25rem" }}>Bloquear horário</h2>
        {error && <p style={{ color: "var(--danger)", fontSize: "0.875rem", marginBottom: "1rem" }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="label">Data</label>
            <input type="date" name="data" className="input" required />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label className="label">Hora início</label>
              <input type="time" name="hora_inicio" className="input" required />
            </div>
            <div>
              <label className="label">Hora fim</label>
              <input type="time" name="hora_fim" className="input" required />
            </div>
          </div>
          <div>
            <label className="label">Motivo</label>
            <input type="text" name="motivo" className="input" placeholder="Ex: Supervisão, feriado..." />
          </div>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Salvando..." : "Bloquear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
