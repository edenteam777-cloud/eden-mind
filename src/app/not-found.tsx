import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--bg)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: "4rem", fontWeight: 700, color: "var(--border-strong)", marginBottom: "1rem" }}>404</p>
        <h1 style={{ marginBottom: "0.5rem" }}>Página não encontrada</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
          O endereço que você buscou não existe ou foi removido.
        </p>
        <Link href="/" className="btn btn-secondary">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
