-- ================================================================
-- EDEN MIND — Schema inicial completo
-- ================================================================

-- 1. CONSULTÓRIOS (multi-tenant root)
CREATE TABLE IF NOT EXISTS consultorios (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id           uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  nome_consultorio        text NOT NULL,
  slug                    text UNIQUE,
  crp                     text,
  especialidade           text,
  abordagem               text,
  logo_url                text,
  telefone                text,
  email                   text,
  endereco                text,
  cidade                  text,
  estado                  text,
  horario_abertura        time DEFAULT '08:00',
  horario_fechamento      time DEFAULT '20:00',
  duracao_sessao_min      int DEFAULT 50,
  intervalo_min           int DEFAULT 10,
  valor_sessao_padrao     numeric(10,2) DEFAULT 0,
  atende_online           boolean DEFAULT true,
  atende_presencial       boolean DEFAULT true,
  google_calendar_token   text,
  created_at              timestamptz DEFAULT now()
);

-- 2. PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id              uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  consultorio_id  uuid REFERENCES consultorios(id) ON DELETE SET NULL,
  nome            text,
  role            text DEFAULT 'admin', -- admin | paciente | super_admin
  created_at      timestamptz DEFAULT now()
);

-- 3. PACIENTES
CREATE TABLE IF NOT EXISTS pacientes (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  auth_user_id        uuid REFERENCES auth.users(id),
  nome                text NOT NULL,
  email               text,
  telefone            text,
  data_nascimento     date,
  cpf                 text,
  genero              text,
  endereco            text,
  como_conheceu       text,
  contato_emergencia_nome     text,
  contato_emergencia_telefone text,
  plano               text DEFAULT 'particular', -- particular | convenio | pacote | isento
  convenio_nome       text,
  valor_sessao        numeric(10,2),
  status              text DEFAULT 'ativo', -- ativo | inativo | em_espera | alta
  motivo_busca        text,
  ultima_sessao       date,
  total_sessoes       int DEFAULT 0,
  observacoes         text,
  tcle_assinado       boolean DEFAULT false,
  tcle_assinado_em    timestamptz,
  tcle_ip             text,
  created_at          timestamptz DEFAULT now()
);

-- 4. SESSÕES
CREATE TABLE IF NOT EXISTS sessoes (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  data                date NOT NULL,
  hora                time NOT NULL,
  duracao_min         int DEFAULT 50,
  status              text DEFAULT 'agendada', -- agendada | confirmada | realizada | cancelada | falta
  modalidade          text DEFAULT 'presencial', -- presencial | online
  link_videochamada   text,
  valor               numeric(10,2),
  forma_pagamento     text, -- pix | cartao | transferencia | convenio | pacote | isento
  pago                boolean DEFAULT false,
  data_pagamento      date,
  recorrente          boolean DEFAULT false,
  recorrencia_regra   text, -- semanal | quinzenal | mensal
  recorrencia_grupo   uuid,
  notas_pre           text,
  cancelado_em        timestamptz,
  cancelado_por       text, -- paciente | psicologo
  created_at          timestamptz DEFAULT now()
);

-- 5. PRONTUÁRIOS
CREATE TABLE IF NOT EXISTS prontuarios (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  sessao_id           uuid REFERENCES sessoes(id) ON DELETE SET NULL,
  data_registro       date NOT NULL DEFAULT CURRENT_DATE,
  tipo                text DEFAULT 'evolucao', -- evolucao | anamnese | laudo | documento
  queixa_principal    text,
  conteudo_trabalhado text,
  observacoes_clinicas text,
  plano_terapeutico   text,
  conteudo_livre      text,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now()
);

-- 6. DOCUMENTOS
CREATE TABLE IF NOT EXISTS documentos (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE CASCADE,
  nome                text NOT NULL,
  tipo                text DEFAULT 'documento', -- laudo | exame | tcle | outro
  url                 text,
  tamanho_kb          int,
  created_at          timestamptz DEFAULT now()
);

-- 7. TRANSAÇÕES FINANCEIRAS
CREATE TABLE IF NOT EXISTS transacoes (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  sessao_id           uuid REFERENCES sessoes(id) ON DELETE SET NULL,
  paciente_id         uuid REFERENCES pacientes(id) ON DELETE SET NULL,
  tipo                text NOT NULL, -- receita | despesa
  descricao           text,
  valor               numeric(10,2) NOT NULL,
  data                date NOT NULL DEFAULT CURRENT_DATE,
  forma_pagamento     text,
  categoria           text, -- aluguel | supervisao | materiais | sessao | outro
  created_at          timestamptz DEFAULT now()
);

-- 8. BLOQUEIOS DE AGENDA
CREATE TABLE IF NOT EXISTS bloqueios (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultorio_id      uuid REFERENCES consultorios(id) ON DELETE CASCADE,
  data                date NOT NULL,
  hora_inicio         time NOT NULL,
  hora_fim            time NOT NULL,
  motivo              text,
  created_at          timestamptz DEFAULT now()
);

-- ================================================================
-- FUNÇÃO AUXILIAR — multi-tenant
-- ================================================================
CREATE OR REPLACE FUNCTION get_my_consultorio_id()
RETURNS uuid LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT consultorio_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- ================================================================
-- RLS — Row Level Security
-- ================================================================
ALTER TABLE consultorios ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessoes      ENABLE ROW LEVEL SECURITY;
ALTER TABLE prontuarios  ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos   ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacoes   ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueios    ENABLE ROW LEVEL SECURITY;

-- Consultorios
DROP POLICY IF EXISTS "consultorios_own" ON consultorios;
CREATE POLICY "consultorios_own" ON consultorios
  FOR ALL USING (owner_user_id = auth.uid());

DROP POLICY IF EXISTS "consultorios_public_by_slug" ON consultorios;
CREATE POLICY "consultorios_public_by_slug" ON consultorios
  FOR SELECT USING (slug IS NOT NULL);

-- Profiles
DROP POLICY IF EXISTS "profiles_self" ON profiles;
CREATE POLICY "profiles_self" ON profiles
  FOR ALL USING (id = auth.uid());

-- Pacientes
DROP POLICY IF EXISTS "pacientes_select" ON pacientes;
DROP POLICY IF EXISTS "pacientes_insert" ON pacientes;
DROP POLICY IF EXISTS "pacientes_update" ON pacientes;
DROP POLICY IF EXISTS "pacientes_delete" ON pacientes;
DROP POLICY IF EXISTS "pacientes_self_read" ON pacientes;
CREATE POLICY "pacientes_select" ON pacientes FOR SELECT USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "pacientes_insert" ON pacientes FOR INSERT WITH CHECK (consultorio_id = get_my_consultorio_id());
CREATE POLICY "pacientes_update" ON pacientes FOR UPDATE USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "pacientes_delete" ON pacientes FOR DELETE USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "pacientes_self_read" ON pacientes FOR SELECT USING (auth_user_id = auth.uid());

-- Sessoes
DROP POLICY IF EXISTS "sessoes_select" ON sessoes;
DROP POLICY IF EXISTS "sessoes_insert" ON sessoes;
DROP POLICY IF EXISTS "sessoes_update" ON sessoes;
DROP POLICY IF EXISTS "sessoes_delete" ON sessoes;
DROP POLICY IF EXISTS "sessoes_self_read" ON sessoes;
CREATE POLICY "sessoes_select" ON sessoes FOR SELECT USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "sessoes_insert" ON sessoes FOR INSERT WITH CHECK (consultorio_id = get_my_consultorio_id());
CREATE POLICY "sessoes_update" ON sessoes FOR UPDATE USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "sessoes_delete" ON sessoes FOR DELETE USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "sessoes_self_read" ON sessoes FOR SELECT USING (
  paciente_id IN (SELECT id FROM pacientes WHERE auth_user_id = auth.uid())
);

-- Prontuarios (acesso restrito ao psicologo - LGPD)
DROP POLICY IF EXISTS "prontuarios_select" ON prontuarios;
DROP POLICY IF EXISTS "prontuarios_insert" ON prontuarios;
DROP POLICY IF EXISTS "prontuarios_update" ON prontuarios;
DROP POLICY IF EXISTS "prontuarios_delete" ON prontuarios;
CREATE POLICY "prontuarios_select" ON prontuarios FOR SELECT USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "prontuarios_insert" ON prontuarios FOR INSERT WITH CHECK (consultorio_id = get_my_consultorio_id());
CREATE POLICY "prontuarios_update" ON prontuarios FOR UPDATE USING (consultorio_id = get_my_consultorio_id());
CREATE POLICY "prontuarios_delete" ON prontuarios FOR DELETE USING (consultorio_id = get_my_consultorio_id());

-- Documentos
DROP POLICY IF EXISTS "documentos_all" ON documentos;
CREATE POLICY "documentos_all" ON documentos FOR ALL USING (consultorio_id = get_my_consultorio_id());

-- Transacoes
DROP POLICY IF EXISTS "transacoes_all" ON transacoes;
CREATE POLICY "transacoes_all" ON transacoes FOR ALL USING (consultorio_id = get_my_consultorio_id());

-- Bloqueios
DROP POLICY IF EXISTS "bloqueios_all" ON bloqueios;
CREATE POLICY "bloqueios_all" ON bloqueios FOR ALL USING (consultorio_id = get_my_consultorio_id());

-- ================================================================
-- TRIGGER — atualizar paciente.ultima_sessao automaticamente
-- ================================================================
CREATE OR REPLACE FUNCTION update_paciente_ultima_sessao()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'realizada' THEN
    UPDATE pacientes
    SET ultima_sessao = NEW.data,
        total_sessoes = total_sessoes + 1
    WHERE id = NEW.paciente_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_ultima_sessao ON sessoes;
CREATE TRIGGER trg_update_ultima_sessao
AFTER UPDATE OF status ON sessoes
FOR EACH ROW
WHEN (NEW.status = 'realizada' AND OLD.status <> 'realizada')
EXECUTE FUNCTION update_paciente_ultima_sessao();

-- ================================================================
-- HORÁRIOS DISPONÍVEIS — função RPC
-- ================================================================
CREATE OR REPLACE FUNCTION get_horarios_disponiveis(
  p_consultorio_id uuid,
  p_data date
)
RETURNS TABLE(hora time) LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_abertura time;
  v_fechamento time;
  v_duracao int;
  v_intervalo int;
  v_slot time;
BEGIN
  SELECT horario_abertura, horario_fechamento, duracao_sessao_min, intervalo_min
    INTO v_abertura, v_fechamento, v_duracao, v_intervalo
  FROM consultorios WHERE id = p_consultorio_id;

  IF v_abertura IS NULL THEN RETURN; END IF;

  v_slot := v_abertura;
  WHILE v_slot + (v_duracao || ' minutes')::interval <= v_fechamento LOOP
    IF NOT EXISTS (
      SELECT 1 FROM sessoes s
      WHERE s.consultorio_id = p_consultorio_id
        AND s.data = p_data
        AND s.status IN ('agendada', 'confirmada', 'realizada')
        AND s.hora = v_slot
    ) AND NOT EXISTS (
      SELECT 1 FROM bloqueios b
      WHERE b.consultorio_id = p_consultorio_id
        AND b.data = p_data
        AND v_slot >= b.hora_inicio AND v_slot < b.hora_fim
    ) THEN
      hora := v_slot;
      RETURN NEXT;
    END IF;
    v_slot := v_slot + ((v_duracao + v_intervalo) || ' minutes')::interval;
  END LOOP;
END;
$$;
