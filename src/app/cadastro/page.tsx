import Link from "next/link";
import EdenMindLogo from "@/components/EdenMindLogo";
import { signUp } from "./actions";

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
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
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <EdenMindLogo size={40} />
          </div>
          <h1 style={{ fontSize: "1.5rem" }}>Criar conta</h1>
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

          <form action={signUp} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="label" htmlFor="nome">Nome completo</label>
              <input id="nome" name="nome" type="text" className="input" placeholder="Dr. João Silva" required />
            </div>
            <div>
              <label className="label" htmlFor="email">E-mail</label>
              <input id="email" name="email" type="email" className="input" placeholder="seu@email.com" required />
            </div>
            <div>
              <label className="label" htmlFor="password">Senha</label>
              <input id="password" name="password" type="password" className="input" placeholder="Mínimo 6 caracteres" required minLength={6} />
            </div>
            <div>
              <label className="label" htmlFor="confirm">Confirmar senha</label>
              <input id="confirm" name="confirm" type="password" className="input" placeholder="Repita a senha" required minLength={6} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
              Criar conta
            </button>
          </form>

          <p style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.875rem", color: "var(--text-muted)" }}>
            Já tem conta?{" "}
            <Link href="/login" style={{ color: "var(--brand-600)", textDecoration: "none" }}>
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
