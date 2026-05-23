/goal Construa o Eden Mind — um SaaS multi-tenant completo de gestão para psicólogos autônomos e clínicas de saúde mental. Trabalhe de forma autônoma do início ao fim: crie o projeto Next.js, todas as migrations SQL, todos os componentes, todas as páginas, e itere até que `npm run build` execute sem nenhum erro de TypeScript ou ESLint. Não pare para perguntar nada — todas as decisões já estão tomadas neste prompt.

# CONTEXTO

O Eden Mind é parte do ecossistema Eden Technology. É o segundo produto vertical da família, adaptado do Eden Beauty (sistema de gestão para salões) para o nicho de saúde mental. O sistema deve cobrir 100% da operação clínica de um psicólogo: agenda, prontuário digital LGPD-compliant, gestão financeira, portal do paciente e relatórios.

# STACK TÉCNICA (FIXA — NÃO ALTERAR)

```json
{
  "name": "eden-mind",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@supabase/ssr": "^0.10.0",
    "@supabase/supabase-js": "^2.101.1",
    "next": "16.2.2",
    "react": "19.2.4",
    "react-dom": "19.2.4",
    "recharts": "^3.8.1"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "dotenv": "^17.4.2",
    "eslint": "^9",
    "eslint-config-next": "16.2.2",
    "tailwindcss": "^4",
    "tsx": "^4.21.0",
    "typescript": "^5"
  }
}
```

**IMPORTANTE — Next.js 16:**
Este projeto usa Next.js 16, que tem breaking changes em relação a versões anteriores. Antes de escrever qualquer código relacionado ao Next, leia os docs em `node_modules/next/dist/docs/` para garantir uso correto das APIs (App Router, server components assíncronos, `cookies()` async, etc).

# IDENTIDADE VISUAL — EDEN MIND

**Conceito:** Contemporâneo minimalista. Natureza + concreto. Acolhedor, sofisticado, calm. Tons terrosos misturados com cinzas quentes (concreto). Sem nada escuro demais. Inspiração: design biofílico, wabi-sabi, neutros quentes com textura sutil.

**NÃO usar:** verde musgo (cor do Eden Beauty), roxo, gradientes pastéis genéricos, paletas escuras.

**Tipografia:**
- Display/títulos: `DM Serif Display` (Google Fonts) — peso 400
- Corpo: `DM Sans` (Google Fonts) — pesos 300, 400, 500, 600, 700

# ENTREGÁVEIS — ARQUIVOS A CRIAR

Crie EXATAMENTE estes arquivos com EXATAMENTE este conteúdo. Onde o conteúdo está descrito em alto nível, implemente seguindo os padrões do Eden Beauty (descritos adiante).

---

## 1. ARQUIVOS DE CONFIGURAÇÃO

### `package.json`
Use o JSON exato listado acima na seção "Stack Técnica".

### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### `next.config.ts`
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

export default nextConfig;
```

### `postcss.config.mjs`
```javascript
export default {
  plugins: { "@tailwindcss/postcss": {} },
};
```

### `eslint.config.mjs`
```javascript
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
```

### `.env.local.example`
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### `.gitignore`
```
node_modules
.next
.env.local
.env*.local
*.log
.DS_Store
```

---

## 2. BANCO DE DADOS — MIGRATION COMPLETA

### `supabase/migrations/20260521000001_eden_mind_schema.sql`

```sql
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
```

---

## 3. ESTILO GLOBAL — `src/app/globals.css`

```css
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600;700&display=swap');
@import "tailwindcss";

/* ─── Design Tokens — Eden Mind ─────────────────────────── */
:root {
  /* Bases — papel natural, off-white quente */
  --bg:            #F7F5F2;
  --bg-subtle:     #EFECE8;
  --surface:       #FDFCFA;
  --surface-2:     #F2EFE9;
  --border:        #E0DAD2;
  --border-strong: #C4BDB4;

  /* Brand — terracota + bege quente */
  --brand-900:     #2C1A0E;
  --brand-800:     #4A2E1A;
  --brand-700:     #6B4226;
  --brand-600:     #8B5A34;
  --brand-500:     #A67550;
  --brand-400:     #C4956F;
  --brand-300:     #D9B89A;
  --brand-200:     #EDD8C4;
  --brand-100:     #F5EDE4;
  --brand-50:      #FAF5F0;

  /* Concreto — cinzas quentes para neutros */
  --concrete-900:  #2A2724;
  --concrete-700:  #5A5550;
  --concrete-500:  #8A8278;
  --concrete-300:  #BEB8B0;
  --concrete-100:  #E8E4DF;

  /* Texto */
  --text-primary:   #1C1916;
  --text-secondary: #4A4540;
  --text-muted:     #8A8278;
  --text-disabled:  #B8B2AA;
  --text-inverse:   #F7F5F2;

  /* Status */
  --success:    #3D6B44;
  --success-bg: #E8F2EA;
  --warning:    #8B6914;
  --warning-bg: #FBF3DC;
  --danger:     #9B2C2C;
  --danger-bg:  #FDE8E8;
  --info:       #2C5282;
  --info-bg:    #EBF4FF;

  /* Sombras suaves, tom quente */
  --shadow-sm: 0 1px 2px 0 rgb(44 26 14 / 0.04);
  --shadow:    0 1px 3px 0 rgb(44 26 14 / 0.07), 0 1px 2px -1px rgb(44 26 14 / 0.07);
  --shadow-md: 0 4px 6px -1px rgb(44 26 14 / 0.07), 0 2px 4px -2px rgb(44 26 14 / 0.07);
  --shadow-lg: 0 10px 15px -3px rgb(44 26 14 / 0.07), 0 4px 6px -4px rgb(44 26 14 / 0.07);

  /* Raios */
  --radius-sm: 6px;
  --radius:    10px;
  --radius-md: 14px;
  --radius-lg: 20px;

  --sidebar-w: 252px;
}

*, *::before, *::after { box-sizing: border-box; }
html { height: 100%; }
body {
  height: 100%;
  background-color: var(--bg);
  color: var(--text-primary);
  font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 14px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ─── Tipografia ─────────────────────────────────────────── */
.font-display { font-family: 'DM Serif Display', Georgia, serif; font-weight: 400; }

h1 { font-family: 'DM Serif Display', Georgia, serif; font-size: 1.75rem; font-weight: 400; line-height: 1.2; letter-spacing: -0.01em; color: var(--text-primary); }
h2 { font-size: 1.125rem; font-weight: 600; line-height: 1.4; letter-spacing: -0.005em; }
h3 { font-size: 0.9375rem; font-weight: 600; line-height: 1.4; }
h4 { font-size: 0.875rem; font-weight: 500; line-height: 1.4; }

/* ─── Scrollbar ──────────────────────────────────────────── */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 99px; }
::-webkit-scrollbar-thumb:hover { background: var(--text-muted); }

/* ─── Cards ──────────────────────────────────────────────── */
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

/* ─── Inputs ─────────────────────────────────────────────── */
.input, .textarea, .select {
  width: 100%;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  color: var(--text-primary);
  outline: none;
  font-family: inherit;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.input::placeholder, .textarea::placeholder { color: var(--text-disabled); }
.input:focus, .textarea:focus, .select:focus {
  border-color: var(--brand-500);
  box-shadow: 0 0 0 3px rgb(166 117 80 / 0.15);
}
.textarea { resize: vertical; min-height: 80px; }
.select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238A8278' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  padding-right: 2.25rem;
}

/* ─── Buttons ────────────────────────────────────────────── */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: var(--radius);
  padding: 0.5rem 1rem;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
  text-decoration: none;
  font-family: inherit;
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-primary {
  background: var(--brand-700);
  color: var(--text-inverse);
  border-color: var(--brand-700);
}
.btn-primary:hover:not(:disabled) {
  background: var(--brand-800);
  border-color: var(--brand-800);
}

.btn-secondary {
  background: var(--surface);
  color: var(--text-primary);
  border-color: var(--border);
}
.btn-secondary:hover:not(:disabled) {
  background: var(--bg-subtle);
  border-color: var(--border-strong);
}

.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  border-color: transparent;
}
.btn-ghost:hover:not(:disabled) {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.btn-danger {
  background: var(--danger-bg);
  color: var(--danger);
  border-color: #F5C2C7;
}
.btn-danger:hover:not(:disabled) { background: #F8D5DA; }

/* ─── Badge ──────────────────────────────────────────────── */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.2rem 0.55rem;
  border-radius: 99px;
  border: 1px solid transparent;
}
.badge-green  { background: var(--success-bg); color: var(--success); border-color: #B5D5BA; }
.badge-yellow { background: var(--warning-bg); color: var(--warning); border-color: #E8C97A; }
.badge-red    { background: var(--danger-bg);  color: var(--danger);  border-color: #F5C2C7; }
.badge-blue   { background: var(--info-bg);    color: var(--info);    border-color: #BFD4F0; }
.badge-gray   { background: var(--bg-subtle);  color: var(--text-muted); border-color: var(--border); }
.badge-brand  { background: var(--brand-100);  color: var(--brand-700); border-color: var(--brand-200); }

/* ─── Label ──────────────────────────────────────────────── */
.label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 0.375rem;
}

/* ─── Table ──────────────────────────────────────────────── */
.table { width: 100%; border-collapse: collapse; }
.table th {
  background: var(--bg-subtle);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.625rem 1.25rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
}
.table td {
  padding: 0.875rem 1.25rem;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}
.table tbody tr:last-child td { border-bottom: none; }
.table tbody tr:hover td { background: var(--bg-subtle); }

/* ─── Avatar ─────────────────────────────────────────────── */
.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 600;
  flex-shrink: 0;
}
.avatar-sm { width: 28px; height: 28px; font-size: 0.6875rem; }
.avatar-md { width: 36px; height: 36px; font-size: 0.875rem; }
.avatar-lg { width: 44px; height: 44px; font-size: 1rem; }
.avatar-brand { background: var(--brand-100); color: var(--brand-700); }
.avatar-gray  { background: var(--bg-subtle); color: var(--text-muted); }

/* ─── Divider ────────────────────────────────────────────── */
.divider { border: none; border-top: 1px solid var(--border); margin: 0; }

/* ─── Empty state ────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  color: var(--text-muted);
}
.empty-state-icon { font-size: 2.5rem; margin-bottom: 0.75rem; opacity: 0.5; }
.empty-state-title { font-size: 0.9375rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 0.25rem; }
.empty-state-desc  { font-size: 0.8125rem; }

/* ─── Page header ────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.page-title { color: var(--text-primary); }
.page-subtitle { font-size: 0.875rem; color: var(--text-muted); margin-top: 0.125rem; }

/* ─── Stat card ──────────────────────────────────────────── */
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1.25rem 1.5rem;
}
.stat-label { font-size: 0.8125rem; color: var(--text-muted); margin-bottom: 0.5rem; }
.stat-value { font-family: 'DM Serif Display', Georgia, serif; font-size: 1.875rem; font-weight: 400; letter-spacing: -0.01em; color: var(--text-primary); line-height: 1.1; }
.stat-delta { font-size: 0.8125rem; margin-top: 0.5rem; }
.stat-delta-up   { color: var(--success); }
.stat-delta-down { color: var(--danger); }

/* ─── Sidebar nav item ───────────────────────────────────── */
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(255 255 255 / 0.6);
  text-decoration: none;
  transition: all 0.15s;
  cursor: pointer;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  font-family: inherit;
}
.nav-item:hover { color: rgb(255 255 255 / 0.95); background: rgb(255 255 255 / 0.06); }
.nav-item.active { color: #ffffff; background: rgb(255 255 255 / 0.12); }
.nav-item-icon { width: 18px; height: 18px; flex-shrink: 0; opacity: 0.85; }

/* ─── LGPD lock badge ────────────────────────────────────── */
.lgpd-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--brand-700);
  background: var(--brand-50);
  border: 1px solid var(--brand-200);
  padding: 0.25rem 0.625rem;
  border-radius: 99px;
}
```

---

## 4. LIB — `src/lib/`

### `src/lib/supabase/client.ts`
```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

### `src/lib/supabase/server.ts`
```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}
```

### `src/lib/supabase/consultorio.ts`
```typescript
import { createClient } from "./server";

export async function getConsultorio() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("consultorios")
    .select("*")
    .eq("owner_user_id", user.id)
    .single();
  return data ?? null;
}

export async function getConsultorioId(): Promise<string | null> {
  const c = await getConsultorio();
  if (!c?.id) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    await supabase
      .from("profiles")
      .upsert({ id: user.id, consultorio_id: c.id }, { onConflict: "id" });
  }
  return c.id;
}

export async function getConsultorioBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("consultorios")
    .select("*")
    .eq("slug", slug)
    .single();
  return data ?? null;
}

export function generateSlug(nome: string): string {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 50);
}
```

### `src/lib/format.ts`
```typescript
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCurrency(value: number | null | undefined): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value ?? 0);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export function formatDateLong(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

export function calcularIdade(dataNascimento: string | null | undefined): number | null {
  if (!dataNascimento) return null;
  const nasc = new Date(dataNascimento);
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade;
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name.split(" ").filter(Boolean).slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

export function diasDesde(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const data = new Date(dateStr + "T00:00:00");
  const hoje = new Date();
  return Math.floor((hoje.getTime() - data.getTime()) / 86400000);
}
```

---

## 5. MIDDLEWARE — `src/middleware.ts`

```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PAINEL_PREFIXES = [
  "/dashboard", "/agenda", "/pacientes", "/sessoes",
  "/financeiro", "/relatorios", "/configuracoes",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const isPainel = PAINEL_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (isPainel && !user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (pathname === "/login" && user) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
```

---

## 6. ESTRUTURA DE PASTAS COMPLETA

```
src/
├── app/
│   ├── layout.tsx                              # Root layout
│   ├── page.tsx                                # Landing
│   ├── globals.css                             # (já especificado acima)
│   ├── not-found.tsx
│   ├── login/
│   │   ├── page.tsx
│   │   └── actions.ts
│   ├── cadastro/
│   │   ├── page.tsx
│   │   └── actions.ts
│   ├── setup-consultorio/
│   │   └── page.tsx                            # Onboarding wizard 3 etapas
│   ├── recuperar-senha/
│   │   └── page.tsx
│   ├── (painel)/
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── agenda/page.tsx
│   │   ├── pacientes/
│   │   │   ├── page.tsx                        # Lista
│   │   │   ├── novo/page.tsx                   # Cadastro
│   │   │   └── [id]/
│   │   │       ├── page.tsx                    # Perfil
│   │   │       ├── editar/page.tsx
│   │   │       └── prontuario/
│   │   │           ├── page.tsx                # Lista de registros
│   │   │           └── novo/page.tsx           # Novo registro
│   │   ├── sessoes/
│   │   │   ├── page.tsx                        # Lista com filtros
│   │   │   └── nova/page.tsx
│   │   ├── financeiro/page.tsx
│   │   ├── relatorios/page.tsx
│   │   └── configuracoes/page.tsx
│   └── [slug]/                                 # Portal público do paciente
│       ├── page.tsx                            # Landing do consultório
│       ├── agendar/page.tsx                    # Agendamento público
│       └── minha-conta/page.tsx                # Login do paciente + área
├── components/
│   ├── EdenMindLogo.tsx
│   ├── Sidebar.tsx
│   ├── Topbar.tsx
│   ├── MobileBottomNav.tsx
│   ├── FormCard.tsx
│   ├── ConsultorioSetupGuard.tsx
│   ├── AgendaSemanal.tsx
│   ├── ProntuarioEditor.tsx
│   ├── ProntuarioCard.tsx
│   ├── TCLEModal.tsx
│   ├── PhoneInput.tsx
│   ├── PacienteStatusMenu.tsx
│   ├── SessaoStatusMenu.tsx
│   ├── BloqueioModal.tsx
│   ├── Toaster.tsx
│   ├── SkeletonPage.tsx
│   └── charts/
│       └── DashboardCharts.tsx                 # Recharts wrappers
├── lib/
│   ├── format.ts                               # (já especificado)
│   └── supabase/
│       ├── client.ts
│       ├── server.ts
│       └── consultorio.ts
└── middleware.ts
```

---

## 7. ESPECIFICAÇÕES DE COMPONENTES

### `src/components/Sidebar.tsx`

Cliente. Sidebar fixa à esquerda no desktop (252px), drawer no mobile.

- Background: `var(--brand-800)` (marrom escuro quente)
- Borda direita: `1px solid rgb(255 255 255 / 0.06)`
- Lê dados do consultório via Supabase (nome, logo) para mostrar no topo
- Renderiza groups com items: Sidebar deve ter os grupos exatos abaixo
- Item ativo: detecta via `usePathname()` — `pathname === item.href || pathname.startsWith(item.href + "/")`
- Botão "Sair" no rodapé chama `supabase.auth.signOut()` e redireciona para `/login`
- No mobile: escuta evento `toggle-sidebar` no `window` para abrir/fechar

**Grupos e items (use SVGs inline, strokeWidth 1.75, viewBox 0 0 24 24):**

```typescript
const navGroups = [
  {
    label: null,
    items: [
      { href: "/dashboard", label: "Início", icon: <svg>grid 2x2</svg> },
      { href: "/agenda", label: "Agenda", icon: <svg>calendar</svg> },
    ],
  },
  {
    label: "Clínico",
    items: [
      { href: "/pacientes", label: "Pacientes", icon: <svg>users</svg> },
      { href: "/sessoes", label: "Sessões", icon: <svg>clock-check</svg> },
    ],
  },
  {
    label: "Financeiro",
    items: [
      { href: "/financeiro", label: "Financeiro", icon: <svg>dollar-sign</svg> },
      { href: "/relatorios", label: "Relatórios", icon: <svg>bar-chart</svg> },
    ],
  },
  {
    label: "Sistema",
    items: [
      { href: "/configuracoes", label: "Configurações", icon: <svg>settings-gear</svg> },
    ],
  },
];
```

Logo do topo: se `logo_url` existir, mostrar imagem; senão, mostrar quadrado com `var(--brand-500)` e as iniciais do nome do consultório (max 2 letras).

Subtítulo abaixo do nome: "Consultório" (cinza claro).

### `src/components/MobileBottomNav.tsx`

5 items horizontais visíveis apenas em `lg:hidden`. Fixed bottom, background `var(--surface)`, border-top.

Items:
- Início → `/dashboard`
- Agenda → `/agenda`
- Pacientes → `/pacientes`
- Financeiro → `/financeiro`
- Mais (abre menu com Sessões, Relatórios, Configurações, Sair)

### `src/components/Topbar.tsx`

Topbar dos painéis. Aceita prop `title: string` e opcionalmente `subtitle: string`. Mostra título à esquerda (h1) e à direita um botão de menu hamburguer (apenas mobile) que dispara `window.dispatchEvent(new Event('toggle-sidebar'))`.

Padding: `px-6 py-5`. Border-bottom suave.

### `src/components/FormCard.tsx`

```typescript
"use client";
import { ReactNode } from "react";

export default function FormCard({ title, description, children }: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="card p-6">
      {title && <h2 className="mb-1">{title}</h2>}
      {description && <p className="text-sm text-[var(--text-muted)] mb-4">{description}</p>}
      {children}
    </div>
  );
}
```

### `src/components/EdenMindLogo.tsx`

```typescript
export default function EdenMindLogo({ size = 32, color = "var(--brand-700)" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      {/* Círculo orgânico com folha estilizada — representa mente + natureza */}
      <circle cx="20" cy="20" r="18" stroke={color} strokeWidth="1.5" fill="none" />
      <path d="M14 22 Q20 12 26 22 Q20 28 14 22 Z" fill={color} opacity="0.85" />
      <circle cx="20" cy="22" r="1.5" fill={color} />
    </svg>
  );
}
```

### `src/components/ConsultorioSetupGuard.tsx`

Server component que verifica se usuário logado tem consultório configurado. Se não tiver E não estiver em `/setup-consultorio`, redireciona para lá.

### `src/components/TCLEModal.tsx`

Modal de aceite do TCLE (Termo de Consentimento Livre e Esclarecido). Cliente component. Props: `pacienteId`, `pacienteNome`, `onClose`, `onAccept`.

Conteúdo do termo: texto padrão LGPD para psicólogos (200-300 palavras explicando coleta, uso, sigilo profissional, direito ao esquecimento). Botão "Aceitar e assinar" que faz PATCH em `pacientes` setando `tcle_assinado=true`, `tcle_assinado_em=now()`, `tcle_ip` (capturar via `fetch('https://api.ipify.org?format=json')`).

### `src/components/ProntuarioEditor.tsx`

Cliente. Editor de registro de prontuário. Props: `pacienteId`, `sessaoId?`, `tipo` ('evolucao' | 'anamnese' | 'laudo').

Para `tipo === 'evolucao'`: mostra 4 textareas guiadas:
- Queixa principal da sessão
- Conteúdo trabalhado
- Observações clínicas
- Plano terapêutico / próximos passos

Para outros tipos: textarea única `conteudo_livre`.

Header do componente mostra `.lgpd-badge` com texto "🔒 Dados protegidos — LGPD".

Botão "Salvar registro" persiste no Supabase.

### `src/components/ProntuarioCard.tsx`

Card que renderiza UM registro de prontuário (formato leitura). Mostra data, tipo (badge), e seções correspondentes ao tipo. Botão "Editar" abre o `ProntuarioEditor`.

### `src/components/AgendaSemanal.tsx`

Cliente. Visualização semanal da agenda. Props: `sessoes` (array), `consultorio` (com horário de abertura/fechamento, duração).

Grid de 7 colunas (Seg-Dom) com slots verticais de hora em hora do horário de abertura ao fechamento. Cada sessão renderiza como card colorido no slot correspondente:
- agendada: `var(--info-bg)` borda `var(--info)`
- confirmada: `var(--success-bg)` borda `var(--success)`
- realizada: `var(--bg-subtle)` borda `var(--concrete-500)`
- cancelada: `var(--danger-bg)` borda `var(--danger)`
- falta: `var(--warning-bg)` borda `var(--warning)`

Cada card mostra: hora, nome do paciente, modalidade (ícone), valor.

Click no card abre menu de ações (status, ver detalhes, link videochamada).

Click em slot vazio abre `/sessoes/nova?data=...&hora=...`.

Header acima do grid: botões "‹ Semana anterior" "Hoje" "Próxima semana ›" e indicador da semana atual.

### `src/components/PhoneInput.tsx`

Cliente. Input controlado que formata telefone brasileiro automaticamente usando `formatPhone` de `lib/format.ts`.

### `src/components/Toaster.tsx`

Lê query param `?toast=msg&type=success|error` e mostra notificação toast por 3s. Position fixed bottom-right.

### `src/components/SessaoStatusMenu.tsx`

Dropdown para mudar status da sessão. Items: Agendada, Confirmada, Realizada, Cancelada, Falta. Server action atualiza o status.

### `src/components/PacienteStatusMenu.tsx`

Idêntico ao acima mas para status do paciente: Ativo, Inativo, Em espera, Alta.

### `src/components/BloqueioModal.tsx`

Modal para criar bloqueio de agenda. Campos: data, hora_inicio, hora_fim, motivo.

### `src/components/SkeletonPage.tsx`

Loading skeleton genérico para páginas inteiras.

### `src/components/charts/DashboardCharts.tsx`

Cliente. Exporta:
- `<RevenueChart data={...} />` — bar chart com receita por dia da semana atual usando Recharts
- `<StatusPieChart data={...} />` — pie chart de distribuição de status das sessões do mês
- `<OcupacaoChart data={...} />` — bar horizontal de ocupação da agenda por dia da semana

Todos usando paleta brand: cores `var(--brand-500)`, `var(--brand-300)`, `var(--concrete-500)`, `var(--success)`, `var(--warning)`.

---

## 8. ESPECIFICAÇÕES DE PÁGINAS

### `src/app/layout.tsx` (root)

```typescript
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eden Mind — Gestão para Psicólogos",
  description: "Sistema completo de gestão para psicólogos autônomos e clínicas de saúde mental.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

### `src/app/page.tsx` (landing pública mínima)

Hero simples com nome, tagline ("Gestão completa para quem cuida da mente"), 2 botões: "Entrar" (→/login) e "Criar conta" (→/cadastro). Background `var(--bg)`, container centralizado, tipografia DM Serif Display no título principal (size 3rem+).

### `src/app/(painel)/layout.tsx`

```typescript
import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import Toaster from "@/components/Toaster";
import MobileBottomNav from "@/components/MobileBottomNav";
import ConsultorioSetupGuard from "@/components/ConsultorioSetupGuard";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "var(--bg)" }}>
      <ConsultorioSetupGuard />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-auto pb-16 lg:pb-0">
        {children}
      </div>
      <MobileBottomNav />
      <Suspense>
        <Toaster />
      </Suspense>
    </div>
  );
}
```

### `/login/page.tsx` e `/login/actions.ts`

Server action `signIn(formData)` recebe email/senha, chama `supabase.auth.signInWithPassword`. Em sucesso, redireciona para `?redirect` ou `/dashboard`. Em erro, redireciona para `/login?error=...`.

Página: card centralizado com EdenMindLogo, h1 "Entrar", form com email e senha, botão primary "Entrar", link "Esqueci minha senha" e link "Criar conta".

### `/cadastro/page.tsx` e `/cadastro/actions.ts`

Action `signUp(formData)` chama `supabase.auth.signUp` com `data: { nome }` em options. Após signup, cria entrada em `profiles` com `role='admin'`. Redireciona para `/setup-consultorio`.

Página: form com nome, email, senha, confirmar senha.

### `/setup-consultorio/page.tsx`

Wizard de 3 etapas com state local (`useState`):

**Etapa 1:** Nome do consultório, CRP, especialidade, abordagem.
**Etapa 2:** Horário de abertura, fechamento, duração da sessão (30/40/50/60min), intervalo entre sessões.
**Etapa 3:** Valor padrão da sessão, slug do portal (gerado automaticamente do nome, editável), modalidades aceitas (presencial/online checkboxes).

Ao final, server action cria o consultório no Supabase com `owner_user_id = user.id`, atualiza `profiles.consultorio_id` e redireciona para `/dashboard`.

Header em cada etapa: progresso visual ("1 de 3", "2 de 3"...) usando barra ou pontos.

### `/(painel)/dashboard/page.tsx`

Server component. Query Supabase em paralelo (`Promise.all`):

1. Próximas 5 sessões de hoje
2. Sessões da semana
3. Transações do mês (receitas e despesas)
4. Pacientes ativos (count)
5. Pacientes em risco de abandono (status = ativo AND última_sessao < hoje - 21 dias OR ultima_sessao IS NULL AND created_at < hoje - 21 dias)
6. Taxa de comparecimento do mês (realizadas / (realizadas + cancelada + falta))

Renderiza:
- `<Topbar title="Olá, {nome}" subtitle="Visão geral do seu consultório" />`
- Grid 4 cards (stat-card):
  - Sessões hoje (número grande + "ver agenda")
  - Receita do mês (formatCurrency)
  - Pacientes ativos
  - Taxa de comparecimento (%)
- Grid 2 colunas:
  - Card "Próximas sessões" — lista com cliente, hora, modalidade
  - Card "Em risco de abandono" — lista com nome, dias sem sessão, botão "Reativar"
- Grid 2 colunas:
  - RevenueChart (receita da semana)
  - StatusPieChart (distribuição status do mês)

Estado vazio: se 0 pacientes E 0 sessões, mostrar card de boas-vindas com "Comece adicionando seu primeiro paciente".

### `/(painel)/agenda/page.tsx`

Server component. Recebe query params `?semana=YYYY-MM-DD` (default = semana atual).

Query: todas as sessões da semana + bloqueios + dados do consultório (horário).

Renderiza:
- Topbar "Agenda" com subtitle da semana
- Botões "Bloquear horário" e "Nova sessão"
- `<AgendaSemanal sessoes={...} bloqueios={...} consultorio={...} semana={...} />`

### `/(painel)/pacientes/page.tsx`

Lista paginada de pacientes. Filtros: busca por nome, status, plano.

Tabela com colunas: Avatar+Nome, Telefone, Status (badge), Total sessões, Última sessão, Ações (link para perfil).

Server component fetches pacientes. Componente cliente isolado para input de busca (URL param `?q=`).

Header: "Pacientes" + botão "Novo paciente" → `/pacientes/novo`.

### `/(painel)/pacientes/novo/page.tsx`

Form completo de cadastro:
- Nome (obrigatório), email, telefone (PhoneInput), data nascimento, CPF, gênero
- Endereço, como conheceu
- Contato de emergência: nome + telefone
- Plano (select), convênio (mostra se plano=convenio), valor sessão
- Status inicial: ativo
- Motivo da busca (textarea)
- Botão "Cadastrar e abrir perfil"

Server action cria paciente vinculado ao `consultorio_id` e redireciona para `/pacientes/{id}`.

### `/(painel)/pacientes/[id]/page.tsx`

Perfil completo do paciente. Layout 2 colunas:

**Coluna esquerda (sidebar do paciente):**
- Avatar grande + nome
- Idade (calcular) + status (badge editável via menu)
- TCLE: se assinado mostra "✓ TCLE assinado em DD/MM/YYYY"; se não, botão "Assinar TCLE digitalmente" abre modal
- Telefone, email, plano (linha por linha)
- Contato de emergência
- Botões: "Editar dados", "Nova sessão", "Acessar prontuário"

**Coluna direita (conteúdo principal):**
- Tabs: Visão Geral | Sessões | Financeiro
- Visão Geral: total de sessões, última sessão, valor médio pago, motivo da busca, observações
- Sessões: tabela com histórico (data, hora, status, valor, pago)
- Financeiro: total pago, pendente, lista de transações

### `/(painel)/pacientes/[id]/prontuario/page.tsx`

Página dedicada ao prontuário. Topbar "Prontuário — {nome}".

Header com lgpd-badge prominente.

Lista de registros ordenada por `data_registro DESC`. Cada registro renderiza como `<ProntuarioCard>` (acordeão expandível mostrando todas as seções).

Botões no topo: "Novo registro de evolução" (tipo=evolucao), "Anamnese inicial" (tipo=anamnese, só habilitado se não houver anamnese), "Adicionar laudo" (tipo=laudo).

### `/(painel)/pacientes/[id]/prontuario/novo/page.tsx`

Editor de novo registro. Aceita query param `?tipo=evolucao|anamnese|laudo&sessao_id=...`. Renderiza `<ProntuarioEditor>`.

### `/(painel)/sessoes/page.tsx`

Lista de TODAS as sessões. Filtros: período, status, modalidade, paciente. Tabela com data, hora, paciente, modalidade, status, valor, pago. Click na linha vai para perfil do paciente.

Botão "Nova sessão" → `/sessoes/nova`.

### `/(painel)/sessoes/nova/page.tsx`

Form de criar sessão. Campos:
- Paciente (autocomplete buscando em `pacientes`)
- Data, hora (mostrar dropdown de horários disponíveis chamando função RPC `get_horarios_disponiveis`)
- Duração (default vem do consultório)
- Modalidade (presencial/online)
- Se online: gerar link de videochamada (campo url editável, com botão "Gerar link Meet" que insere placeholder)
- Valor (default vem do paciente.valor_sessao ou consultorio.valor_sessao_padrao)
- Recorrente (checkbox): se marcado, mostra "Repetir" (semanal/quinzenal/mensal) e "Até" (data limite, max 6 meses)
- Notas pré-sessão (textarea)
- Botão "Agendar"

Se recorrente, cria N sessões com mesmo `recorrencia_grupo` (uuid).

### `/(painel)/financeiro/page.tsx`

Server component. Query: transações do mês, sessões realizadas não pagas.

Renderiza:
- Cards: Receita bruta, Despesas, Lucro líquido (mês atual)
- DRE simplificada (tabela)
- Sessões com pagamento pendente (com botão "Marcar como pago")
- Lista de transações com filtros (tipo, período, categoria)
- Botões: "Nova receita", "Nova despesa" (abrem modais ou paginas separadas)

### `/(painel)/relatorios/page.tsx`

Relatórios visuais:
- Taxa de faltas por mês (últimos 6 meses) — line chart
- Receita por mês (últimos 6 meses) — bar chart
- Top 10 pacientes por número de sessões — lista
- Ocupação da agenda por dia da semana — bar horizontal
- Funil: novos pacientes do mês → fizeram primeira sessão → fizeram 3+ sessões
- Pacientes em risco de abandono — tabela com dias sem sessão

### `/(painel)/configuracoes/page.tsx`

Tabs: Consultório | Horários | Financeiro | Portal | Notificações

Cada tab é um form que persiste no `consultorios`. Use FormCard para agrupar campos.

**Consultório:** nome, CRP, especialidade, abordagem, telefone, email, endereço, cidade, estado, upload de logo.
**Horários:** abertura, fechamento, duração da sessão, intervalo, dias da semana (placeholder).
**Financeiro:** valor padrão da sessão.
**Portal:** slug (com link clicável para `/{slug}`), aceita presencial/online (checkboxes).
**Notificações:** placeholder com textos explicando integração N8N futura.

### `/(painel)/pacientes/[id]/editar/page.tsx`

Mesmo form de `pacientes/novo` mas preenchido com dados existentes. Server action faz UPDATE.

### `/[slug]/page.tsx` (portal público)

Landing pública do consultório. Mostra:
- Nome do consultório, especialidade, abordagem
- Foto/logo se houver
- Botão grande "Agendar consulta" → `/{slug}/agendar`
- Botão secundário "Minha conta" → `/{slug}/minha-conta`

Se slug não existir: 404.

### `/[slug]/agendar/page.tsx`

Fluxo de agendamento público em etapas:
1. Selecionar modalidade (presencial / online)
2. Selecionar data (calendário visual, próximos 30 dias)
3. Selecionar horário (lista de horários disponíveis usando RPC)
4. Preencher dados: nome, email, telefone (PhoneInput)
5. Confirmar — cria paciente (se não existir pelo telefone) e sessão com status=agendada

Após confirmação: tela de sucesso com resumo e instruções.

### `/[slug]/minha-conta/page.tsx`

Login do paciente (se não logado) + área do paciente (se logado). Mostra próximas sessões, histórico, link "Assinar TCLE" se pendente. Implementação simples — campo email + magic link via Supabase auth.

---

## 9. PADRÕES DE CÓDIGO — SEGUIR EM TUDO

### Server Components (default)
- Use `async function` para componentes de página
- Faça queries com `Promise.all` para paralelizar
- Importe `createClient` de `@/lib/supabase/server`
- Use `await createClient()` (é async no Next 16)

### Client Components
- Marque com `"use client"` no topo
- Importe `createClient` de `@/lib/supabase/client`
- Use `useState`, `useEffect`, `useRouter` do `next/navigation`

### Server Actions
- Arquivos `actions.ts` no mesmo diretório da página
- Marque cada export com `"use server"`
- Após mutações que alteram dados visíveis, use `revalidatePath` de `next/cache`
- Para feedback, redirecione com query params: `redirect("/origem?toast=Sucesso&type=success")`

### Tipagem
- Crie tipos inline com `type` para queries do Supabase
- Não invente tabelas/colunas — use exatamente as definidas no schema

### Erros
- Em forms, sempre trate erro com try/catch
- Mostre mensagens de erro amigáveis em pt-BR

### Acessibilidade
- Todo input tem `<label>` associado
- Botões de ícone têm `aria-label`
- Modais respeitam ESC para fechar

---

## 10. ROTEIRO DE EXECUÇÃO

Execute nesta ordem. Não pule etapas.

1. `mkdir eden-mind && cd eden-mind`
2. Crie `package.json` com o conteúdo exato fornecido
3. Crie `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, `.env.local.example`
4. `npm install`
5. Leia `node_modules/next/dist/docs/` para confirmar APIs do Next 16
6. Crie `supabase/migrations/20260521000001_eden_mind_schema.sql` com o SQL exato
7. Crie `src/app/globals.css` com o CSS exato
8. Crie `src/lib/format.ts`, `src/lib/supabase/{client,server,consultorio}.ts`
9. Crie `src/middleware.ts`
10. Crie todos os componentes em `src/components/`
11. Crie todas as páginas seguindo a estrutura de pastas
12. Crie `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`
13. Rode `npm run build` e corrija TODOS os erros TypeScript e ESLint até build limpo
14. Rode `npm run lint` e corrija warnings restantes
15. Confirme que todo arquivo TypeScript tem tipos corretos e que não há `any` desnecessário

---

## 11. CRITÉRIOS DE ACEITAÇÃO

O projeto está completo quando TODOS os itens abaixo estiverem verdadeiros:

- [ ] `npm install` executa sem erros
- [ ] `npm run build` completa SEM nenhum erro TypeScript
- [ ] `npm run lint` retorna 0 erros
- [ ] Existem 8 tabelas no SQL: consultorios, profiles, pacientes, sessoes, prontuarios, documentos, transacoes, bloqueios
- [ ] RLS está habilitado em TODAS as tabelas
- [ ] Função `get_my_consultorio_id()` e `get_horarios_disponiveis()` existem
- [ ] Trigger `trg_update_ultima_sessao` existe
- [ ] Middleware protege rotas `/dashboard`, `/agenda`, `/pacientes`, `/sessoes`, `/financeiro`, `/relatorios`, `/configuracoes`
- [ ] Existem todas as páginas listadas na estrutura
- [ ] Sidebar tem os 4 grupos exatos: [sem grupo], Clínico, Financeiro, Sistema
- [ ] Paleta de cores usada é a terracota/concreto especificada (NÃO o verde do Eden Beauty)
- [ ] Fonts DM Serif Display e DM Sans estão importadas
- [ ] TCLEModal coleta IP e timestamp ao assinar
- [ ] ProntuarioEditor tem campos guiados para evolução clínica
- [ ] Dashboard mostra "pacientes em risco de abandono" (sem sessão há 21+ dias)
- [ ] Portal público `/[slug]` permite agendamento sem login
- [ ] Wizard `/setup-consultorio` tem 3 etapas
- [ ] Todos os formulários têm validação básica e mensagens de erro em pt-BR

---

Comece agora. Quando terminar, faça um resumo do que foi entregue e dos próximos passos manuais (criar projeto Supabase, configurar `.env.local`, rodar migration).
