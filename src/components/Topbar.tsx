"use client";

export default function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  function toggleSidebar() {
    window.dispatchEvent(new Event("toggle-sidebar"));
  }

  return (
    <header
      style={{
        padding: "1.25rem 1.5rem",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "var(--surface)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        flexShrink: 0,
      }}
    >
      <div>
        <h1 style={{ fontSize: "1.25rem", margin: 0 }}>{title}</h1>
        {subtitle && (
          <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>
            {subtitle}
          </p>
        )}
      </div>
      <button
        onClick={toggleSidebar}
        aria-label="Abrir menu"
        className="btn btn-ghost lg:hidden"
        style={{ display: "flex" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
    </header>
  );
}
