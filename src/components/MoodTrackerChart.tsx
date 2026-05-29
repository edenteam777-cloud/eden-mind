"use client";

import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

type MoodEntry = {
  id: string;
  data: string;
  humor: number;
  ansiedade: number | null;
  sono_qualidade: number | null;
  energia: number | null;
};

export default function MoodTrackerChart({ entries }: { entries: MoodEntry[] }) {
  const [visivel, setVisivel] = useState({
    humor: true,
    ansiedade: true,
    sono: true,
    energia: true,
  });

  if (entries.length === 0) {
    return (
      <div className="empty-state" style={{ padding: "2rem" }}>
        <p className="empty-state-title">Sem registros de humor</p>
        <p className="empty-state-desc">O paciente ainda não registrou humor entre as sessões.</p>
      </div>
    );
  }

  const data = entries.map((e) => ({
    data: new Date(e.data + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
    humor: e.humor,
    ansiedade: e.ansiedade,
    sono: e.sono_qualidade,
    energia: e.energia,
  })).reverse();

  return (
    <div>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {(["humor", "ansiedade", "sono", "energia"] as const).map((k) => {
          const CORES: Record<string, string> = { humor: "#2F4F56", ansiedade: "#B8826A", sono: "#6B7E5F", energia: "#B8A57F" };
          const LABELS: Record<string, string> = { humor: "Humor", ansiedade: "Ansiedade", sono: "Sono", energia: "Energia" };
          return (
            <button
              key={k}
              onClick={() => setVisivel((v) => ({ ...v, [k]: !v[k] }))}
              style={{
                padding: "0.25rem 0.75rem",
                borderRadius: 99,
                fontSize: "0.75rem",
                fontWeight: 500,
                border: `1px solid ${CORES[k]}`,
                background: visivel[k] ? CORES[k] : "transparent",
                color: visivel[k] ? "white" : CORES[k],
                cursor: "pointer",
              }}
            >
              {LABELS[k]}
            </button>
          );
        })}
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <XAxis dataKey="data" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
          <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
          <Tooltip
            contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
          />
          <Legend />
          {visivel.humor && <Line type="monotone" dataKey="humor" stroke="#2F4F56" strokeWidth={2} dot={false} name="Humor" />}
          {visivel.ansiedade && <Line type="monotone" dataKey="ansiedade" stroke="#B8826A" strokeWidth={2} dot={false} name="Ansiedade" />}
          {visivel.sono && <Line type="monotone" dataKey="sono" stroke="#6B7E5F" strokeWidth={2} dot={false} name="Sono" />}
          {visivel.energia && <Line type="monotone" dataKey="energia" stroke="#B8A57F" strokeWidth={2} dot={false} name="Energia" />}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
