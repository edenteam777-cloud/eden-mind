"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Topbar from "@/components/Topbar";
import PhoneInput from "@/components/PhoneInput";
import FormCard from "@/components/FormCard";
import Link from "next/link";

type FormState = {
  nome: string; email: string; telefone: string;
  data_nascimento: string; cpf: string; genero: string;
  endereco: string; como_conheceu: string;
  contato_emergencia_nome: string; contato_emergencia_telefone: string;
  plano: string; convenio_nome: string; valor_sessao: string;
  motivo_busca: string; observacoes: string;
};

export default function EditarPacientePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("pacientes")
      .select("nome, email, telefone, data_nascimento, cpf, genero, endereco, como_conheceu, contato_emergencia_nome, contato_emergencia_telefone, plano, convenio_nome, valor_sessao, motivo_busca, observacoes")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) { setFetchError("Paciente não encontrado."); return; }
        setForm({
          nome: data.nome ?? "",
          email: data.email ?? "",
          telefone: data.telefone ?? "",
          data_nascimento: data.data_nascimento ?? "",
          cpf: data.cpf ?? "",
          genero: data.genero ?? "",
          endereco: data.endereco ?? "",
          como_conheceu: data.como_conheceu ?? "",
          contato_emergencia_nome: data.contato_emergencia_nome ?? "",
          contato_emergencia_telefone: data.contato_emergencia_telefone ?? "",
          plano: data.plano ?? "particular",
          convenio_nome: data.convenio_nome ?? "",
          valor_sessao: data.valor_sessao != null ? String(data.valor_sessao) : "",
          motivo_busca: data.motivo_busca ?? "",
          observacoes: data.observacoes ?? "",
        });
      });
  }, [id]);

  function set(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => f ? { ...f, [key]: e.target.value } : f);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.nome.trim()) { setError("Nome é obrigatório."); return; }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: err } = await supabase
        .from("pacientes")
        .update({
          nome: form.nome,
          email: form.email || null,
          telefone: form.telefone || null,
          data_nascimento: form.data_nascimento || null,
          cpf: form.cpf || null,
          genero: form.genero || null,
          endereco: form.endereco || null,
          como_conheceu: form.como_conheceu || null,
          contato_emergencia_nome: form.contato_emergencia_nome || null,
          contato_emergencia_telefone: form.contato_emergencia_telefone || null,
          plano: form.plano,
          convenio_nome: form.plano === "convenio" ? form.convenio_nome || null : null,
          valor_sessao: form.valor_sessao ? parseFloat(form.valor_sessao) : null,
          motivo_busca: form.motivo_busca || null,
          observacoes: form.observacoes || null,
        })
        .eq("id", id);
      if (err) throw err;
      router.push(`/pacientes/${id}?toast=Dados+atualizados&type=success`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao atualizar");
    } finally {
      setLoading(false);
    }
  }

  if (fetchError) return <div style={{ padding: "2rem" }}>{fetchError}</div>;
  if (!form) return <div style={{ padding: "2rem", color: "var(--text-muted)" }}>Carregando...</div>;

  return (
    <div>
      <Topbar title="Editar Paciente" />
      <div style={{ padding: "1.5rem", maxWidth: 720 }}>
        {error && (
          <div style={{ background: "var(--danger-bg)", border: "1px solid #F5C2C7", borderRadius: "var(--radius)", padding: "0.75rem 1rem", marginBottom: "1.25rem", fontSize: "0.875rem", color: "var(--danger)" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <FormCard title="Dados pessoais">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="label">Nome completo *</label>
                <input className="input" value={form.nome} onChange={set("nome")} required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={form.email} onChange={set("email")} />
              </div>
              <div>
                <label className="label">Telefone</label>
                <PhoneInput value={form.telefone} onChange={(v) => setForm((f) => f ? { ...f, telefone: v } : f)} />
              </div>
              <div>
                <label className="label">Data de nascimento</label>
                <input type="date" className="input" value={form.data_nascimento} onChange={set("data_nascimento")} />
              </div>
              <div>
                <label className="label">CPF</label>
                <input className="input" value={form.cpf} onChange={set("cpf")} />
              </div>
              <div>
                <label className="label">Gênero</label>
                <select className="select" value={form.genero} onChange={set("genero")}>
                  <option value="">Prefiro não informar</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Não-binário">Não-binário</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>
          </FormCard>

          <FormCard title="Contato e endereço">
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label className="label">Endereço</label>
                <input className="input" value={form.endereco} onChange={set("endereco")} />
              </div>
              <div>
                <label className="label">Como conheceu</label>
                <select className="select" value={form.como_conheceu} onChange={set("como_conheceu")}>
                  <option value="">Selecionar...</option>
                  <option value="Indicação">Indicação</option>
                  <option value="Redes sociais">Redes sociais</option>
                  <option value="Google">Google</option>
                  <option value="Plano de saúde">Plano de saúde</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>
          </FormCard>

          <FormCard title="Contato de emergência">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label className="label">Nome</label>
                <input className="input" value={form.contato_emergencia_nome} onChange={set("contato_emergencia_nome")} />
              </div>
              <div>
                <label className="label">Telefone</label>
                <PhoneInput value={form.contato_emergencia_telefone} onChange={(v) => setForm((f) => f ? { ...f, contato_emergencia_telefone: v } : f)} />
              </div>
            </div>
          </FormCard>

          <FormCard title="Dados clínicos">
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Plano</label>
                  <select className="select" value={form.plano} onChange={set("plano")}>
                    <option value="particular">Particular</option>
                    <option value="convenio">Convênio</option>
                    <option value="pacote">Pacote</option>
                    <option value="isento">Isento</option>
                  </select>
                </div>
                <div>
                  <label className="label">Valor da sessão (R$)</label>
                  <input type="number" step="0.01" min="0" className="input" value={form.valor_sessao} onChange={set("valor_sessao")} />
                </div>
              </div>
              {form.plano === "convenio" && (
                <div>
                  <label className="label">Convênio</label>
                  <input className="input" value={form.convenio_nome} onChange={set("convenio_nome")} />
                </div>
              )}
              <div>
                <label className="label">Motivo da busca</label>
                <textarea className="textarea" value={form.motivo_busca} onChange={set("motivo_busca")} />
              </div>
              <div>
                <label className="label">Observações</label>
                <textarea className="textarea" value={form.observacoes} onChange={set("observacoes")} />
              </div>
            </div>
          </FormCard>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
            <Link href={`/pacientes/${id}`} className="btn btn-secondary">Cancelar</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
