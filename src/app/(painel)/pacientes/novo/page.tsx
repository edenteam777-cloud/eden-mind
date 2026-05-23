"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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

const INITIAL: FormState = {
  nome: "", email: "", telefone: "",
  data_nascimento: "", cpf: "", genero: "",
  endereco: "", como_conheceu: "",
  contato_emergencia_nome: "", contato_emergencia_telefone: "",
  plano: "particular", convenio_nome: "", valor_sessao: "",
  motivo_busca: "", observacoes: "",
};

export default function NovoPacientePage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nome.trim()) { setError("Nome é obrigatório."); return; }
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");

      const { data: profile } = await supabase
        .from("profiles")
        .select("consultorio_id")
        .eq("id", user.id)
        .single();

      if (!profile?.consultorio_id) throw new Error("Consultório não encontrado");

      const { data: paciente, error: err } = await supabase
        .from("pacientes")
        .insert({
          consultorio_id: profile.consultorio_id,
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
          status: "ativo",
        })
        .select("id")
        .single();

      if (err) throw err;
      router.push(`/pacientes/${paciente!.id}?toast=Paciente+cadastrado&type=success`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao cadastrar paciente");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Topbar title="Novo Paciente" />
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
                <input className="input" value={form.nome} onChange={set("nome")} placeholder="Nome do paciente" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={form.email} onChange={set("email")} placeholder="email@exemplo.com" />
              </div>
              <div>
                <label className="label">Telefone</label>
                <PhoneInput value={form.telefone} onChange={(v) => setForm((f) => ({ ...f, telefone: v }))} />
              </div>
              <div>
                <label className="label">Data de nascimento</label>
                <input type="date" className="input" value={form.data_nascimento} onChange={set("data_nascimento")} />
              </div>
              <div>
                <label className="label">CPF</label>
                <input className="input" value={form.cpf} onChange={set("cpf")} placeholder="000.000.000-00" />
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
                <input className="input" value={form.endereco} onChange={set("endereco")} placeholder="Rua, número, bairro, cidade" />
              </div>
              <div>
                <label className="label">Como conheceu o consultório</label>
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
                <input className="input" value={form.contato_emergencia_nome} onChange={set("contato_emergencia_nome")} placeholder="Nome do contato" />
              </div>
              <div>
                <label className="label">Telefone</label>
                <PhoneInput value={form.contato_emergencia_telefone} onChange={(v) => setForm((f) => ({ ...f, contato_emergencia_telefone: v }))} />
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
                  <input type="number" step="0.01" min="0" className="input" value={form.valor_sessao} onChange={set("valor_sessao")} placeholder="0.00" />
                </div>
              </div>
              {form.plano === "convenio" && (
                <div>
                  <label className="label">Convênio / operadora</label>
                  <input className="input" value={form.convenio_nome} onChange={set("convenio_nome")} placeholder="Nome do convênio" />
                </div>
              )}
              <div>
                <label className="label">Motivo da busca</label>
                <textarea className="textarea" value={form.motivo_busca} onChange={set("motivo_busca")} placeholder="Descreva brevemente o motivo que trouxe o paciente à terapia..." />
              </div>
              <div>
                <label className="label">Observações</label>
                <textarea className="textarea" value={form.observacoes} onChange={set("observacoes")} placeholder="Informações adicionais relevantes..." />
              </div>
            </div>
          </FormCard>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
            <Link href="/pacientes" className="btn btn-secondary">Cancelar</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Cadastrando..." : "Cadastrar paciente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
