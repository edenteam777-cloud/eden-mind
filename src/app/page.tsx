import Link from "next/link";
import EdenMindLogo from "@/components/EdenMindLogo";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 520 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
          <EdenMindLogo size={56} />
        </div>
        <h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>Eden Mind</h1>
        <p
          style={{
            fontSize: "1.125rem",
            color: "var(--text-secondary)",
            marginBottom: "2.5rem",
            lineHeight: 1.6,
          }}
        >
          Um sistema sereno para quem cuida da mente.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <Link href="/login" className="btn btn-primary" style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}>
            Entrar
          </Link>
          <Link href="/cadastro" className="btn btn-secondary" style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}>
            Criar conta
          </Link>
        </div>
      </div>
    </main>
  );
}
