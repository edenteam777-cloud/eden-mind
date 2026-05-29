import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";
import Link from "next/link";
import { formatDate } from "@/lib/format";

const STATUS_BADGE: Record<string, string> = {
  rascunho: "badge-gray",
  enviada_paciente: "badge-yellow",
  preenchida: "badge-green",
  revisada: "badge-brand",
};

const STATUS_LABEL: Record<string, string> = {
  rascunho: "Rascunho",
  enviada_paciente: "Aguardando paciente",
  preenchida: "Preenchida",
  revisada: "Revisada",
};

export default async function AnamnesesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id")
    .eq("owner_user_id", user!.id)
    .single();

  const { data: anamneses } = await supabase
    .from("anamneses")
    .select("id, tipo, status, data_aplicacao, link_paciente, preenchida_em, paciente_id, pacientes(nome)")
    .eq("consultorio_id", consultorio!.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <Topbar title="Anamneses" subtitle="Formulários de avaliação inicial e psicométrica" />
      <div style={{ padding: "1.5rem" }}>
        <div className="page-header" style={{ marginBottom: "1.5rem" }}>
          <div />
          <Link href="/anamneses/nova" className="btn btn-primary">
            + Nova anamnese
          </Link>
        </div>

        {!anamneses || anamneses.length === 0 ? (
          <div className="card empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 11l3 3 8-8M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="empty-state-title">Nenhuma anamnese ainda</p>
            <p className="empty-state-desc">
              Crie anamneses estruturadas para seus pacientes preencherem presencialmente ou de forma remota.
            </p>
            <Link href="/anamneses/nova" className="btn btn-primary">Criar primeira anamnese</Link>
          </div>
        ) : (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Tipo</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th>Preenchida em</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {anamneses.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 500 }}>
                      {(a.pacientes as unknown as { nome: string } | null)?.nome ?? "—"}
                    </td>
                    <td style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{a.tipo}</td>
                    <td style={{ color: "var(--text-muted)" }}>{formatDate(a.data_aplicacao)}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[a.status] ?? "badge-gray"}`}>
                        {STATUS_LABEL[a.status] ?? a.status}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>
                      {a.preenchida_em ? formatDate(a.preenchida_em.split("T")[0]) : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Link href={`/anamneses/${a.id}`} className="btn btn-sm btn-secondary">Ver</Link>
                        {a.link_paciente && (
                          <button
                            onClick={() => navigator.clipboard.writeText(`${window.location.origin}/anamnese/${a.link_paciente}`)}
                            className="btn btn-sm btn-ghost"
                            title="Copiar link para paciente"
                          >
                            Link
                          </button>
                        )}
                      </div>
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
