"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const mainItems = [
  { href: "/dashboard", label: "Início", icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
  )},
  { href: "/agenda", label: "Agenda", icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
  )},
  { href: "/pacientes", label: "Pacientes", icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/></svg>
  )},
  { href: "/financeiro", label: "Financeiro", icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
  )},
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      {moreOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgb(0 0 0 / 0.3)" }}
          onClick={() => setMoreOpen(false)}
        />
      )}
      {moreOpen && (
        <div
          className="card"
          style={{
            position: "fixed", bottom: "calc(64px + 0.5rem)", right: "0.75rem",
            zIndex: 50, minWidth: 180, padding: "0.25rem",
          }}
        >
          {[
            { href: "/sessoes", label: "Sessões" },
            { href: "/relatorios", label: "Relatórios" },
            { href: "/configuracoes", label: "Configurações" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              style={{
                display: "block",
                padding: "0.625rem 0.875rem",
                fontSize: "0.875rem",
                color: "var(--text-primary)",
                textDecoration: "none",
                borderRadius: "var(--radius-sm)",
              }}
            >
              {item.label}
            </Link>
          ))}
          <hr className="divider" style={{ margin: "0.25rem 0" }} />
          <button
            onClick={handleSignOut}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "0.625rem 0.875rem",
              fontSize: "0.875rem",
              color: "var(--danger)",
              background: "none",
              border: "none",
              cursor: "pointer",
              borderRadius: "var(--radius-sm)",
              fontFamily: "inherit",
            }}
          >
            Sair
          </button>
        </div>
      )}
      <nav
        style={{
          position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 30,
          height: 64,
          background: "var(--surface)",
          borderTop: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
        }}
        className="lg:hidden"
      >
        {mainItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.25rem",
                textDecoration: "none",
                color: active ? "var(--brand-700)" : "var(--text-muted)",
                fontSize: "0.625rem",
                fontWeight: active ? 600 : 400,
                padding: "0.5rem",
              }}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
        <button
          onClick={() => setMoreOpen(!moreOpen)}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.25rem",
            color: "var(--text-muted)",
            fontSize: "0.625rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "0.5rem",
            fontFamily: "inherit",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
          </svg>
          Mais
        </button>
      </nav>
    </>
  );
}
