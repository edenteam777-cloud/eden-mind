"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Sessao = {
  id: string;
  data: string;
  hora: string;
  duracao_min: number;
  status: string;
  modalidade: string;
  valor: number | null;
  paciente_id?: string;
  pacientes: { id?: string; nome: string } | null;
};

type Bloqueio = {
  id: string;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  motivo: string | null;
};

type Consultorio = {
  horario_abertura: string;
  horario_fechamento: string;
  duracao_sessao_min: number;
};

const STATUS_STYLE: Record<string, { bg: string; border: string; color: string }> = {
  agendada:   { bg: "var(--info-bg)",     border: "var(--info)",          color: "var(--info)" },
  confirmada: { bg: "var(--success-bg)",  border: "var(--success)",       color: "var(--success)" },
  realizada:  { bg: "var(--bg-subtle)",   border: "var(--concrete-500)",  color: "var(--text-muted)" },
  cancelada:  { bg: "var(--danger-bg)",   border: "var(--danger)",        color: "var(--danger)" },
  falta:      { bg: "var(--warning-bg)",  border: "var(--warning)",       color: "var(--warning)" },
};

function parseHour(timeStr: string): number {
  return parseInt(timeStr.split(":")[0], 10);
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function getMonday(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split("T")[0];
}

function formatDayHeader(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00");
  const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  return `${days[d.getDay()]} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function formatWeekRange(monday: string): string {
  const sunday = addDays(monday, 6);
  const [, mm1, dd1] = monday.split("-");
  const [, mm2, dd2] = sunday.split("-");
  return `${dd1}/${mm1} – ${dd2}/${mm2}`;
}

export default function AgendaSemanal({
  sessoes,
  bloqueios,
  consultorio,
  semana,
}: {
  sessoes: Sessao[];
  bloqueios: Bloqueio[];
  consultorio: Consultorio;
  semana: string;
}) {
  const router = useRouter();
  const [selectedSessao, setSelectedSessao] = useState<string | null>(null);
  const today = new Date().toISOString().split("T")[0];

  const monday = getMonday(semana);
  const prevWeek = addDays(monday, -7);
  const nextWeek = addDays(monday, 7);
  const todayMonday = getMonday(today);

  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  const startHour = parseHour(consultorio.horario_abertura ?? "08:00");
  const endHour = parseHour(consultorio.horario_fechamento ?? "20:00");
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);

  const sessaoMap: Record<string, Record<string, Sessao[]>> = {};
  for (const s of sessoes) {
    const h = parseHour(s.hora);
    if (!sessaoMap[s.data]) sessaoMap[s.data] = {};
    if (!sessaoMap[s.data][h]) sessaoMap[s.data][h] = [];
    sessaoMap[s.data][h].push(s);
  }

  const bloqueioSet: Record<string, string[]> = {};
  for (const b of bloqueios) {
    const startH = parseHour(b.hora_inicio);
    const endH = parseHour(b.hora_fim);
    if (!bloqueioSet[b.data]) bloqueioSet[b.data] = [];
    for (let h = startH; h < endH; h++) {
      bloqueioSet[b.data].push(String(h));
    }
  }

  const fmt = (v: number | null) =>
    v != null ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v) : "";

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <button className="btn btn-secondary" style={{ fontSize: "0.8125rem" }} onClick={() => router.push(`?semana=${prevWeek}`)}>
          ‹ Anterior
        </button>
        <button className="btn btn-ghost" style={{ fontSize: "0.8125rem" }} onClick={() => router.push(`?semana=${todayMonday}`)}>
          Hoje
        </button>
        <button className="btn btn-secondary" style={{ fontSize: "0.8125rem" }} onClick={() => router.push(`?semana=${nextWeek}`)}>
          Próxima ›
        </button>
        <span style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>
          Semana de {formatWeekRange(monday)}
        </span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 700 }}>
          <div style={{ display: "grid", gridTemplateColumns: "56px repeat(7, 1fr)", gap: 0, border: "1px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden", background: "var(--surface)" }}>
            <div style={{ background: "var(--bg-subtle)", borderBottom: "1px solid var(--border)" }} />
            {days.map((day) => (
              <div
                key={day}
                style={{
                  background: day === today ? "var(--brand-50)" : "var(--bg-subtle)",
                  borderBottom: "1px solid var(--border)",
                  borderLeft: "1px solid var(--border)",
                  padding: "0.625rem 0.25rem",
                  textAlign: "center",
                  fontSize: "0.75rem",
                  fontWeight: day === today ? 600 : 500,
                  color: day === today ? "var(--brand-700)" : "var(--text-muted)",
                }}
              >
                {formatDayHeader(day)}
              </div>
            ))}

            {hours.map((hour) => (
              <>
                <div
                  key={`h-${hour}`}
                  style={{
                    borderBottom: "1px solid var(--border)",
                    padding: "0.5rem 0.25rem",
                    textAlign: "right",
                    fontSize: "0.6875rem",
                    color: "var(--text-muted)",
                    background: "var(--bg-subtle)",
                  }}
                >
                  {String(hour).padStart(2, "0")}h
                </div>
                {days.map((day) => {
                  const daySessoes = sessaoMap[day]?.[hour] ?? [];
                  const isBloqueado = (bloqueioSet[day] ?? []).includes(String(hour));
                  const isToday = day === today;

                  return (
                    <div
                      key={`${day}-${hour}`}
                      style={{
                        borderBottom: "1px solid var(--border)",
                        borderLeft: "1px solid var(--border)",
                        minHeight: 60,
                        padding: "0.25rem",
                        background: isBloqueado
                          ? "var(--bg-subtle)"
                          : isToday
                          ? "rgb(250 245 240 / 0.4)"
                          : "transparent",
                        cursor: daySessoes.length === 0 && !isBloqueado ? "pointer" : "default",
                      }}
                      onClick={() => {
                        if (daySessoes.length === 0 && !isBloqueado) {
                          const hora = `${String(hour).padStart(2, "0")}:00`;
                          router.push(`/sessoes/nova?data=${day}&hora=${hora}`);
                        }
                      }}
                    >
                      {isBloqueado && daySessoes.length === 0 && (
                        <div style={{
                          background: "var(--concrete-100)",
                          border: "1px solid var(--concrete-300)",
                          borderRadius: "var(--radius-sm)",
                          padding: "0.25rem 0.375rem",
                          fontSize: "0.6875rem",
                          color: "var(--text-muted)",
                        }}>
                          Bloqueado
                        </div>
                      )}
                      {daySessoes.map((s) => {
                        const style = STATUS_STYLE[s.status] ?? STATUS_STYLE.agendada;
                        const isSelected = selectedSessao === s.id;
                        return (
                          <div key={s.id} style={{ position: "relative" }}>
                            <div
                              style={{
                                background: style.bg,
                                border: `1px solid ${style.border}`,
                                borderRadius: "var(--radius-sm)",
                                padding: "0.25rem 0.375rem",
                                fontSize: "0.6875rem",
                                marginBottom: "0.25rem",
                                cursor: "pointer",
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSessao(isSelected ? null : s.id);
                              }}
                            >
                              <p style={{ fontWeight: 600, color: style.color }}>{s.hora.slice(0, 5)}</p>
                              <p style={{ color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {s.pacientes?.nome ?? "—"}
                              </p>
                              <p style={{ color: "var(--text-muted)" }}>
                                {s.modalidade === "online" ? "💻" : "🏥"} {s.valor != null ? fmt(s.valor) : ""}
                              </p>
                            </div>
                            {isSelected && (
                              <div
                                className="card"
                                style={{
                                  position: "absolute", top: "100%", left: 0, zIndex: 20,
                                  minWidth: 180, padding: "0.625rem", fontSize: "0.8125rem",
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>{s.pacientes?.nome}</p>
                                <p style={{ color: "var(--text-muted)", marginBottom: "0.5rem" }}>{s.status} · {s.modalidade}</p>
                                {s.pacientes?.id && (
                                  <Link href={`/pacientes/${s.pacientes.id}`} className="btn btn-secondary" style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem", display: "block", textAlign: "center" }}>
                                    Ver paciente
                                  </Link>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
