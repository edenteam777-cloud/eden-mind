-- ================================================================
-- EDEN MIND v2 — Documentos, Anamneses, Tarefas, Supervisão
-- ================================================================

-- TEMPLATES DE DOCUMENTOS
CREATE TABLE IF NOT EXISTS templates_documentos (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  nome                text NOT NULL,
  categoria           text NOT NULL,
  conteudo            text NOT NULL,
  ativo               boolean DEFAULT true,
  padrao_sistema      boolean DEFAULT false,
  created_at          timestamptz DEFAULT now()
);

-- DOCUMENTOS GERADOS
CREATE TABLE IF NOT EXISTS documentos_gerados (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  sessao_id           uuid REFERENCES sessoes(id) ON DELETE SET NULL,
  template_id         uuid REFERENCES templates_documentos(id) ON DELETE SET NULL,
  numero              text,
  categoria           text NOT NULL,
  titulo              text NOT NULL,
  conteudo_renderizado text NOT NULL,
  data_emissao        date NOT NULL DEFAULT CURRENT_DATE,
  enviado_paciente    boolean DEFAULT false,
  enviado_em          timestamptz,
  pdf_url             text,
  created_at          timestamptz DEFAULT now()
);

-- ANAMNESES
CREATE TABLE IF NOT EXISTS anamneses (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  data_aplicacao      date NOT NULL DEFAULT CURRENT_DATE,
  tipo                text DEFAULT 'adulto',
  status              text DEFAULT 'rascunho',
  link_paciente       text UNIQUE,
  queixa_principal    text,
  motivo_busca        text,
  historico_medico    text,
  medicacoes_atuais   text,
  alergias            text,
  uso_substancias     text,
  historico_psiquiatrico text,
  internacoes         text,
  composicao_familiar text,
  relacao_familiar    text,
  historico_familiar_saude_mental text,
  ocupacao            text,
  rotina              text,
  rede_apoio          text,
  humor_geral         text,
  sono                text,
  apetite             text,
  ideacao_suicida     text,
  religiao_espiritualidade text,
  valores             text,
  expectativas        text,
  ja_fez_terapia      boolean,
  experiencia_anterior text,
  observacoes_psicologo text,
  preenchida_em       timestamptz,
  created_at          timestamptz DEFAULT now()
);

-- QUESTIONÁRIOS / ESCALAS PSICOMÉTRICAS
CREATE TABLE IF NOT EXISTS questionarios (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  tipo                text NOT NULL,
  nome                text NOT NULL,
  data_aplicacao      date NOT NULL DEFAULT CURRENT_DATE,
  respostas           jsonb NOT NULL DEFAULT '{}'::jsonb,
  pontuacao_total     int,
  interpretacao       text,
  observacoes         text,
  created_at          timestamptz DEFAULT now()
);

-- TAREFAS TERAPÊUTICAS
CREATE TABLE IF NOT EXISTS tarefas_terapeuticas (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  sessao_id           uuid REFERENCES sessoes(id) ON DELETE SET NULL,
  titulo              text NOT NULL,
  descricao           text,
  tipo                text DEFAULT 'exercicio',
  prazo               date,
  concluida           boolean DEFAULT false,
  concluida_em        timestamptz,
  feedback_paciente   text,
  created_at          timestamptz DEFAULT now()
);

-- MOOD TRACKING
CREATE TABLE IF NOT EXISTS mood_tracking (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  data                date NOT NULL DEFAULT CURRENT_DATE,
  humor               int NOT NULL,
  ansiedade           int,
  sono_qualidade      int,
  energia             int,
  nota                text,
  created_at          timestamptz DEFAULT now()
);

-- ENCAMINHAMENTOS
CREATE TABLE IF NOT EXISTS encaminhamentos (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  profissional_destino text NOT NULL,
  especialidade_destino text,
  motivo              text,
  conteudo_carta      text NOT NULL,
  data_emissao        date NOT NULL DEFAULT CURRENT_DATE,
  pdf_url             text,
  created_at          timestamptz DEFAULT now()
);

-- SUPERVISÃO DE CASOS
CREATE TABLE IF NOT EXISTS supervisoes (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  supervisor_nome     text,
  supervisor_email    text,
  data_supervisao     date,
  pontos_supervisao   text,
  hipoteses           text,
  intervencoes_sugeridas text,
  created_at          timestamptz DEFAULT now()
);

-- ================================================================
-- RLS
-- ================================================================
ALTER TABLE templates_documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos_gerados   ENABLE ROW LEVEL SECURITY;
ALTER TABLE anamneses            ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionarios        ENABLE ROW LEVEL SECURITY;
ALTER TABLE tarefas_terapeuticas ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_tracking        ENABLE ROW LEVEL SECURITY;
ALTER TABLE encaminhamentos      ENABLE ROW LEVEL SECURITY;
ALTER TABLE supervisoes          ENABLE ROW LEVEL SECURITY;

CREATE POLICY "templates_all" ON templates_documentos FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "docgerados_all" ON documentos_gerados FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "anamneses_all" ON anamneses FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "anamneses_token" ON anamneses FOR SELECT USING (link_paciente IS NOT NULL);
CREATE POLICY "anamneses_token_update" ON anamneses FOR UPDATE USING (link_paciente IS NOT NULL);
CREATE POLICY "quest_all" ON questionarios FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "tarefas_all" ON tarefas_terapeuticas FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "mood_all" ON mood_tracking FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "mood_self" ON mood_tracking FOR ALL USING (
  paciente_id IN (SELECT id FROM pacientes WHERE auth_user_id = auth.uid())
);
CREATE POLICY "enc_all" ON encaminhamentos FOR ALL USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "sup_all" ON supervisoes FOR ALL USING (consultorio_id = get_my_consultorio_id());
