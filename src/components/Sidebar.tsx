"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EdenMindLogo from "@/components/EdenMindLogo";

const navGroups = [
  {
    label: null,
    items: [
      {
        href: "/dashboard", label: "Início",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
      },
      {
        href: "/agenda", label: "Agenda",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
      },
    ],
  },
  {
    label: "Clínico",
    items: [
      {
        href: "/pacientes", label: "Pacientes",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/></svg>,
      },
      {
        href: "/sessoes", label: "Sessões",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
      },
      {
        href: "/documentos", label: "Documentos",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
      },
      {
        href: "/anamneses", label: "Anamneses",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
      },
    ],
  },
  {
    label: "Gestão",
    items: [
      {
        href: "/financeiro", label: "Financeiro",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
      },
      {
        href: "/relatorios", label: "Relatórios",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
      },
    ],
  },
  {
    label: "Sistema",
    items: [
      {
        href: "/configuracoes", label: "Configurações",
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
      },
    ],
  },
];

type ConsultorioData = { nome_consultorio: string; logo_url: string | null };

function SidebarContent({ consultorio, onSignOut, pathname }: {
  consultorio: ConsultorioData | null;
  onSignOut: () => void;
  pathname: string;
}) {
  const initials = consultorio?.nome_consultorio
    ? consultorio.nome_consultorio.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]).join("").toUpperCase()
    : "?";

  return (
    <nav style={{
      width: "var(--sidebar-w)",
      height: "100vh",
      background: "var(--surface)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      padding: "1rem 0",
      overflow: "hidden",
      flexShrink: 0,
    }}>
      <div style={{ padding: "0 1rem 1rem", display: "flex", alignItems: "center", gap: "0.625rem" }}>
        <EdenMindLogo size={28} />
        <div style={{ overflow: "hidden" }}>
          <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "0.9375rem", fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}>
            Eden Mind
          </p>
        </div>
      </div>

      {consultorio && (
        <div style={{ margin: "0 0.75rem 0.75rem", padding: "0.625rem 0.75rem", background: "var(--bg-subtle)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{
            width: 28, height: 28, borderRadius: "var(--radius-sm)",
            background: "var(--brand-100)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, overflow: "hidden",
          }}>
            {consultorio.logo_url ? (
              <Image src={consultorio.logo_url} alt="" width={28} height={28} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
            ) : (
              <span style={{ color: "var(--brand-700)", fontWeight: 700, fontSize: "0.625rem" }}>{initials}</span>
            )}
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {consultorio.nome_consultorio}
          </p>
        </div>
      )}

      <div style={{ borderTop: "1px solid var(--border)", margin: "0 0.75rem 0.75rem" }} />

      <div style={{ flex: 1, overflowY: "auto", padding: "0 0.5rem" }}>
        {navGroups.map((group, gi) => (
          <div key={gi} style={{ marginBottom: "0.75rem" }}>
            {group.label && (
              <p className="nav-group-label">{group.label}</p>
            )}
            {group.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link key={item.href} href={item.href} className={`nav-item${active ? " active" : ""}`}>
                  <span className="nav-item-icon">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ padding: "0 0.5rem" }}>
        <div style={{ borderTop: "1px solid var(--border)", marginBottom: "0.5rem" }} />
        <button
          onClick={onSignOut}
          className="nav-item"
          style={{ fontFamily: "inherit", width: "100%", textAlign: "left" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ flexShrink: 0 }}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sair
        </button>
      </div>
    </nav>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [consultorio, setConsultorio] = useState<ConsultorioData | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase
        .from("consultorios")
        .select("nome_consultorio, logo_url")
        .eq("owner_user_id", user.id)
        .single()
        .then(({ data }) => { if (data) setConsultorio(data as ConsultorioData); });
    });
  }, []);

  useEffect(() => {
    const handler = () => setOpen((o) => !o);
    window.addEventListener("toggle-sidebar", handler);
    return () => window.removeEventListener("toggle-sidebar", handler);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      <div className="hidden lg:block" style={{ flexShrink: 0 }}>
        <SidebarContent consultorio={consultorio} onSignOut={handleSignOut} pathname={pathname} />
      </div>

      {open && (
        <div className="lg:hidden" style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex" }}>
          <div
            style={{ position: "absolute", inset: 0, background: "rgb(0 0 0 / 0.4)" }}
            onClick={() => setOpen(false)}
          />
          <div style={{ position: "relative", zIndex: 101 }}>
            <SidebarContent consultorio={consultorio} onSignOut={handleSignOut} pathname={pathname} />
          </div>
        </div>
      )}
    </>
  );
}
