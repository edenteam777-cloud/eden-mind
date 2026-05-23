import Link from "next/link";
import EdenMindLogo from "@/components/EdenMindLogo";

export default function RecuperarSenhaPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <EdenMindLogo size={40} />
          </div>
          <h1 style={{ fontSize: "1.5rem" }}>Recuperar senha</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
            Enviaremos um link para redefinir sua senha.
          </p>
        </div>
        <div className="card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="label" htmlFor="email">E-mail</label>
              <input id="email" type="email" className="input" placeholder="seu@email.com" />
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }}>
              Enviar link
            </button>
          </div>
          <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.875rem" }}>
            <Link href="/login" style={{ color: "var(--brand-600)", textDecoration: "none" }}>
              Voltar ao login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
