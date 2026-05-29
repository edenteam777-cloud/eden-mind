import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatDate } from "@/lib/format";

const CATEGORIAS = [
  { key: "todos", label: "Todos" },
  { key: "recibo", label: "Recibos" },
  { key: "atestado", label: "Atestados" },
  { key: "declaracao", label: "Declarações" },
  { key: "laudo", label: "Laudos" },
  { key: "relatorio", label: "Relatórios" },
  { key: "contrato", label: "Contratos" },
  { key: "encaminhamento", label: "Encaminhamentos" },
  { key: "anamnese", label: "Anamneses" },
];

const CATEGORIA_BADGE: Record<string, string> = {
  recibo: "badge-sand",
  atestado: "badge-brand",
  declaracao: "badge-blue",
  laudo: "badge-sage",
  relatorio: "badge-sage",
  contrato: "badge-gray",
  encaminhamento: "badge-yellow",
  anamnese: "badge-green",
};

export default async function DocumentosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria = "todos" } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id")
    .eq("owner_user_id", user!.id)
    .single();

  if (!consultorio) {
    return <div style={{ padding: "2rem" }}>Consultório não configurado.</div>;
  }

  let docsQuery = supabase
    .from("documentos_gerados")
    .select("id, titulo, categoria, data_emissao, numero, paciente_id, pacientes(nome)")
    .eq("consultorio_id", consultorio.id)
    .order("data_emissao", { ascending: false })
    .limit(50);

  if (categoria !== "todos") {
    docsQuery = docsQuery.eq("categoria", categoria);
  }

  const [{ data: documentos }, { data: templates }] = await Promise.all([
    docsQuery,
    supabase
      .from("templates_documentos")
      .select("id, nome, categoria, ativo")
      .eq("consultorio_id", consultorio.id)
      .eq("ativo", true)
      .order("nome"),
  ]);

  return (
    <div>
      <Topbar title="Documentos" subtitle="Recibos, atestados, declarações e mais" />
      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "2rem" }}>

        {/* Header actions */}
        <div className="page-header">
          <div />
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Link href="/documentos/templates/novo" className="btn btn-secondary">
              Novo template
            </Link>
            <Link href="/documentos/templates" className="btn btn-secondary">
              Ver templates
            </Link>
          </div>
        </div>

        {/* Filtros por categoria */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {CATEGORIAS.map((c) => (
            <Link
              key={c.key}
              href={`/documentos?categoria=${c.key}`}
              className="btn btn-sm"
              style={{
                background: categoria === c.key ? "var(--brand-700)" : "var(--surface)",
                color: categoria === c.key ? "var(--text-inverse)" : "var(--text-secondary)",
                border: `1px solid ${categoria === c.key ? "var(--brand-700)" : "var(--border)"}`,
              }}
            >
              {c.label}
            </Link>
          ))}
        </div>

        {/* Documentos recentes */}
        <div>
          <h2 style={{ marginBottom: "1rem" }}>Documentos recentes</h2>
          {!documentos || documentos.length === 0 ? (
            <div className="card empty-state">
              <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="empty-state-title">Nenhum documento gerado ainda</p>
              <p className="empty-state-desc">
                Use um template para gerar recibos, atestados e declarações para seus pacientes.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              {documentos.map((doc) => (
                <div key={doc.id} className="doc-card">
                  <div className="doc-card-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8" />
                    </svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.25rem" }}>
                      <span style={{ fontWeight: 500, fontSize: "0.875rem" }}>{doc.titulo}</span>
                      <span className={`badge ${CATEGORIA_BADGE[doc.categoria] ?? "badge-gray"}`}>{doc.categoria}</span>
                    </div>
                    <div style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
                      {(doc.pacientes as unknown as { nome: string } | null)?.nome ?? "—"} · {formatDate(doc.data_emissao)}
                      {doc.numero && ` · Nº ${doc.numero}`}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                    <Link
                      href={`/documentos/${doc.id}`}
                      className="btn btn-sm btn-secondary"
                    >
                      Ver
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Templates ativos */}
        <div>
          <h2 style={{ marginBottom: "1rem" }}>Modelos prontos</h2>
          {!templates || templates.length === 0 ? (
            <div className="card" style={{ padding: "1.5rem", textAlign: "center" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "1rem" }}>
                Nenhum template cadastrado.
              </p>
              <Link href="/documentos/templates/novo" className="btn btn-primary">Criar primeiro template</Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
              {templates.map((t) => (
                <div key={t.id} className="card" style={{ padding: "1.25rem" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                    <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>{t.nome}</span>
                    <span className={`badge ${CATEGORIA_BADGE[t.categoria] ?? "badge-gray"}`}>{t.categoria}</span>
                  </div>
                  <Link
                    href={`/documentos/templates/${t.id}`}
                    className="btn btn-sm btn-secondary"
                    style={{ width: "100%", justifyContent: "center" }}
                  >
                    Editar template
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
