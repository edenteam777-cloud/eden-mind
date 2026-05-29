import type { SupabaseClient } from "@supabase/supabase-js";

const TEMPLATES = [
  {
    nome: "Recibo de Pagamento",
    categoria: "recibo",
    conteudo: `RECIBO DE PAGAMENTO Nº {{numero}}

Eu, {{nome_psicologo}}, inscrito(a) no Conselho Regional de Psicologia sob o número CRP {{crp}}, declaro para os devidos fins que recebi de {{nome_paciente}}, portador(a) do CPF {{cpf_paciente}}, a importância de R$ {{valor}} ({{valor_extenso}}), referente a {{descricao_servico}}, prestado(a) em {{data_sessao}}.

Por ser verdade, firmo o presente recibo.

{{cidade}}, {{data_emissao_extenso}}.


_______________________________________
{{nome_psicologo}}
CRP {{crp}}`,
  },
  {
    nome: "Atestado de Comparecimento",
    categoria: "atestado",
    conteudo: `ATESTADO DE COMPARECIMENTO

Atesto, para os devidos fins, que {{nome_paciente}}, portador(a) do CPF {{cpf_paciente}}, compareceu a atendimento psicológico no dia {{data_sessao}}, das {{hora_inicio}} às {{hora_fim}}, neste consultório.

O presente atestado é fornecido a pedido do(a) interessado(a), para os fins que se fizer necessário.

{{cidade}}, {{data_emissao_extenso}}.


_______________________________________
{{nome_psicologo}}
Psicólogo(a) — CRP {{crp}}`,
  },
  {
    nome: "Declaração de Acompanhamento Psicológico",
    categoria: "declaracao",
    conteudo: `DECLARAÇÃO DE ACOMPANHAMENTO PSICOLÓGICO

Declaro, para os devidos fins, que {{nome_paciente}}, portador(a) do CPF {{cpf_paciente}}, encontra-se em acompanhamento psicológico regular neste consultório desde {{data_inicio_tratamento}}, com sessões de frequência {{frequencia_sessoes}}.

O sigilo profissional, conforme determina o Código de Ética Profissional do Psicólogo e a Resolução CFP nº 01/2009, impede a revelação de informações sobre o conteúdo das sessões.

{{cidade}}, {{data_emissao_extenso}}.


_______________________________________
{{nome_psicologo}}
Psicólogo(a) — CRP {{crp}}`,
  },
  {
    nome: "Relatório Psicológico",
    categoria: "relatorio",
    conteudo: `RELATÓRIO PSICOLÓGICO

IDENTIFICAÇÃO
Nome: {{nome_paciente}}
CPF: {{cpf_paciente}}
Data de nascimento: {{data_nascimento}}
Período de atendimento: {{data_inicio_tratamento}} a {{data_emissao}}

DEMANDA E OBJETIVOS
{{descricao_demanda}}

PROCEDIMENTOS UTILIZADOS
{{procedimentos}}

ANÁLISE E CONSIDERAÇÕES
{{analise}}

CONCLUSÃO
{{conclusao}}

Este relatório foi elaborado em conformidade com a Resolução CFP nº 06/2019.

{{cidade}}, {{data_emissao_extenso}}.


_______________________________________
{{nome_psicologo}}
Psicólogo(a) — CRP {{crp}}`,
  },
  {
    nome: "Contrato Terapêutico",
    categoria: "contrato",
    conteudo: `CONTRATO TERAPÊUTICO

Partes:
PSICÓLOGO(A): {{nome_psicologo}}, CRP {{crp}}, doravante denominado(a) PROFISSIONAL.
PACIENTE: {{nome_paciente}}, CPF {{cpf_paciente}}, doravante denominado(a) PACIENTE.

CLÁUSULAS

1. OBJETO
O presente contrato tem por objeto a prestação de serviços de psicoterapia individual, com abordagem {{abordagem}}.

2. DURAÇÃO DAS SESSÕES
Cada sessão terá duração de {{duracao_sessao}} minutos.

3. HORÁRIO E FREQUÊNCIA
As sessões ocorrerão às {{dia_semana}}, às {{hora_sessao}}, com frequência {{frequencia_sessoes}}.

4. HONORÁRIOS
O valor de cada sessão é de R$ {{valor}} ({{valor_extenso}}), a ser pago {{forma_pagamento}}.

5. CANCELAMENTOS
O cancelamento deverá ser comunicado com no mínimo 24 horas de antecedência. Sessões canceladas sem aviso prévio serão cobradas integralmente.

6. SIGILO
O(a) PROFISSIONAL manterá sigilo absoluto sobre as informações compartilhadas nas sessões, em conformidade com o Código de Ética Profissional do Psicólogo.

7. CONSENTIMENTO LIVRE E ESCLARECIDO
O(a) PACIENTE declara ter sido informado(a) sobre os objetivos, métodos e possíveis riscos do processo terapêutico, consentindo livremente com o início do tratamento.

{{cidade}}, {{data_emissao_extenso}}.


_______________________________________          _______________________________________
{{nome_psicologo}}                                    {{nome_paciente}}
Psicólogo(a) — CRP {{crp}}                           Paciente`,
  },
  {
    nome: "Carta de Encaminhamento",
    categoria: "encaminhamento",
    conteudo: `CARTA DE ENCAMINHAMENTO

{{cidade}}, {{data_emissao_extenso}}.

A/Ao {{profissional_destino}}
{{especialidade_destino}}

Prezado(a) colega,

Encaminho para avaliação e acompanhamento o(a) paciente {{nome_paciente}}, {{idade}} anos, CPF {{cpf_paciente}}, que esteve em atendimento psicológico comigo no período de {{data_inicio_tratamento}} a {{data_emissao}}.

MOTIVO DO ENCAMINHAMENTO
{{motivo_encaminhamento}}

HISTÓRICO RELEVANTE
{{historico_relevante}}

Solicito avaliação especializada e comunicação dos achados clínicos para fins de integração do cuidado.

Agradeço a atenção e coloco-me à disposição para esclarecimentos.

Cordialmente,


_______________________________________
{{nome_psicologo}}
Psicólogo(a) — CRP {{crp}}
{{telefone_psicologo}} | {{email_psicologo}}`,
  },
];

export async function criarTemplatesPadrao(
  consultorioId: string,
  supabase: SupabaseClient
): Promise<void> {
  const templates = TEMPLATES.map((t) => ({
    consultorio_id: consultorioId,
    nome: t.nome,
    categoria: t.categoria,
    conteudo: t.conteudo,
    ativo: true,
    padrao_sistema: true,
  }));

  await supabase.from("templates_documentos").insert(templates);
}

export { TEMPLATES };
