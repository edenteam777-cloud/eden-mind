import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";

const CATEGORIA_BADGE: Record<string, string> = {
  recibo: "badge-sand",
  atestado: "badge-brand",
  declaracao: "badge-blue",
  laudo: "badge-sage",
  relatorio: "badge-sage",
  contrato: "badge-gray",
  encaminhamento: "badge-yellow",
  anamnese: "badge-green",
  outro: "badge-gray",
};

export default async function TemplatesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id")
    .eq("owner_user_id", user!.id)
    .single();

  const { data: templates } = await supabase
    .from("templates_documentos")
    .select("id, nome, categoria, ativo, padrao_sistema, created_at")
    .eq("consultorio_id", consultorio!.id)
    .order("categoria")
    .order("nome");

  return (
    <div>
      <Topbar title="Templates de documentos" subtitle="Modelos reutilizáveis do consultório" />
      <div style={{ padding: "1.5rem" }}>
        <div className="page-header" style={{ marginBottom: "1.5rem" }}>
          <div />
          <Link href="/documentos/templates/novo" className="btn btn-primary">
            + Novo template
          </Link>
        </div>

        {!templates || templates.length === 0 ? (
          <div className="card empty-state">
            <p className="empty-state-title">Nenhum template</p>
            <p className="empty-state-desc">Crie templates para gerar documentos com um clique.</p>
            <Link href="/documentos/templates/novo" className="btn btn-primary">Criar template</Link>
          </div>
        ) : (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Categoria</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {templates.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 500 }}>
                      {t.nome}
                      {t.padrao_sistema && (
                        <span className="badge badge-brand" style={{ marginLeft: "0.5rem", fontSize: "0.65rem" }}>CFP</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${CATEGORIA_BADGE[t.categoria] ?? "badge-gray"}`}>{t.categoria}</span>
                    </td>
                    <td>
                      <span className={`badge ${t.ativo ? "badge-green" : "badge-gray"}`}>
                        {t.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td>
                      <Link href={`/documentos/templates/${t.id}`} className="btn btn-sm btn-secondary">
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
