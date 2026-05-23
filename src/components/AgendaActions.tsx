"use client";
import { useState } from "react";
import Link from "next/link";
import BloqueioModal from "@/components/BloqueioModal";

export default function AgendaActions({ consultorioId }: { consultorioId: string }) {
  const [showBloqueio, setShowBloqueio] = useState(false);

  return (
    <>
      {showBloqueio && (
        <BloqueioModal consultorioId={consultorioId} onClose={() => setShowBloqueio(false)} />
      )}
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <button className="btn btn-secondary" onClick={() => setShowBloqueio(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          Bloquear horário
        </button>
        <Link href="/sessoes/nova" className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nova sessão
        </Link>
      </div>
    </>
  );
}
