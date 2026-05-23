import Link from "next/link";
import EdenMindLogo from "@/components/EdenMindLogo";
import { signIn } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirect?: string }>;
}) {
  const params = await searchParams;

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
          <h1 style={{ fontSize: "1.5rem" }}>Entrar</h1>
        </div>

        <div className="card" style={{ padding: "2rem" }}>
          {params.error && (
            <div
              style={{
                background: "var(--danger-bg)",
                color: "var(--danger)",
                border: "1px solid #F5C2C7",
                borderRadius: "var(--radius)",
                padding: "0.75rem 1rem",
                fontSize: "0.875rem",
                marginBottom: "1.25rem",
              }}
            >
              {params.error}
            </div>
          )}

          <form action={signIn} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <input type="hidden" name="redirect" value={params.redirect ?? ""} />

            <div>
              <label className="label" htmlFor="email">E-mail</label>
              <input id="email" name="email" type="email" className="input" placeholder="seu@email.com" required />
            </div>

            <div>
              <label className="label" htmlFor="password">Senha</label>
              <input id="password" name="password" type="password" className="input" placeholder="••••••••" required />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
              Entrar
            </button>
          </form>

          <div style={{ marginTop: "1.25rem", textAlign: "center", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Link href="/recuperar-senha" style={{ fontSize: "0.875rem", color: "var(--brand-600)", textDecoration: "none" }}>
              Esqueci minha senha
            </Link>
            <Link href="/cadastro" style={{ fontSize: "0.875rem", color: "var(--text-muted)", textDecoration: "none" }}>
              Não tem conta? <span style={{ color: "var(--brand-600)" }}>Criar conta</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
