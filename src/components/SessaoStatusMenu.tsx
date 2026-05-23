"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const STATUS_OPTIONS = [
  { value: "agendada", label: "Agendada", badge: "badge-blue" },
  { value: "confirmada", label: "Confirmada", badge: "badge-green" },
  { value: "realizada", label: "Realizada", badge: "badge-gray" },
  { value: "cancelada", label: "Cancelada", badge: "badge-red" },
  { value: "falta", label: "Falta", badge: "badge-yellow" },
];

export default function SessaoStatusMenu({
  sessaoId,
  currentStatus,
}: {
  sessaoId: string;
  currentStatus: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const current = STATUS_OPTIONS.find((s) => s.value === currentStatus) ?? STATUS_OPTIONS[0];

  async function changeStatus(status: string) {
    setLoading(true);
    setOpen(false);
    const supabase = createClient();
    await supabase.from("sessoes").update({ status }).eq("id", sessaoId);
    setLoading(false);
    router.refresh();
  }

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        className={`badge ${current.badge}`}
        onClick={() => setOpen(!open)}
        disabled={loading}
        style={{ cursor: "pointer" }}
      >
        {current.label}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div
          className="card"
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            zIndex: 50,
            minWidth: 140,
            padding: "0.25rem",
          }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => changeStatus(opt.value)}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "0.5rem 0.75rem",
                fontSize: "0.8125rem",
                borderRadius: "var(--radius-sm)",
                border: "none",
                background: opt.value === currentStatus ? "var(--bg-subtle)" : "transparent",
                cursor: "pointer",
                color: "var(--text-primary)",
                fontFamily: "inherit",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
