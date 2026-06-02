-- =====================================================================
-- LUTHERS EVENTOS - ERP & CRM DATABASE MIGRATION SCRIPT
-- Compatible with Supabase PostgreSQL Engine
-- Target Schema: public
-- Includes Table Definitions, Foreign Keys, RLS and Seed Data
-- =====================================================================

-- Enable necessary Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------
-- TABLE: clients
-- Stores Corporate and Particular client records in Angola
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clients (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "nif" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "province" TEXT DEFAULT 'Luanda',
    "clientType" TEXT DEFAULT 'Particular' CHECK ("clientType" IN ('Particular', 'Empresa')),
    "status" TEXT DEFAULT 'Ativo' CHECK ("status" IN ('Ativo', 'Inativo')),
    "createdAt" TIMESTAMPTZ DEFAULT NOW(),
    "contacts" JSONB DEFAULT '[]'::jsonb
);

-- Ensure NIF/Name indexes for quick search
CREATE INDEX IF NOT EXISTS idx_clients_name_nif ON public.clients ("name", "nif");
CREATE INDEX IF NOT EXISTS idx_clients_province ON public.clients ("province");

-- ---------------------------------------------------------------------
-- TABLE: suppliers
-- Stores local certified suppliers chancelled for wedding/catering arrangements
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.suppliers (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "nif" TEXT NOT NULL,
    "category" TEXT DEFAULT 'Outro' CHECK ("category" IN ('Catering', 'Som & Luz', 'Decoração', 'Segurança', 'Fotografia & Vídeo', 'Outro')),
    "email" TEXT,
    "phone" TEXT,
    "province" TEXT DEFAULT 'Luanda',
    "status" TEXT DEFAULT 'Ativo' CHECK ("status" IN ('Ativo', 'Inativo')),
    "rating" INTEGER DEFAULT 5 CHECK ("rating" >= 1 AND "rating" <= 5)
);

CREATE INDEX IF NOT EXISTS idx_suppliers_category ON public.suppliers ("category");
CREATE INDEX IF NOT EXISTS idx_suppliers_province ON public.suppliers ("province");

-- ---------------------------------------------------------------------
-- TABLE: interactions
-- Tracks CRM customer touching points (Phone, WhatsApp, technical layouts, etc.)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.interactions (
    "id" TEXT PRIMARY KEY,
    "clientId" TEXT NOT NULL REFERENCES public.clients("id") ON DELETE CASCADE,
    "clientName" TEXT NOT NULL,
    "type" TEXT DEFAULT 'WhatsApp' CHECK ("type" IN ('E-mail', 'Reunião Presencial', 'Chamada', 'WhatsApp', 'Visita Técnica')),
    "subject" TEXT NOT NULL,
    "details" TEXT,
    "date" TIMESTAMPTZ DEFAULT NOW(),
    "staffName" TEXT
);

CREATE INDEX IF NOT EXISTS idx_interactions_client ON public.interactions ("clientId");

-- ---------------------------------------------------------------------
-- TABLE: events
-- Calendar operational events and wedding structures
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
    "id" TEXT PRIMARY KEY,
    "clientId" TEXT NOT NULL REFERENCES public.clients("id") ON DELETE CASCADE,
    "clientName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "date" TEXT NOT NULL, -- Stored as ISO YYYY-MM-DD text for simple display matching Types.ts
    "pax" INTEGER DEFAULT 100,
    "budget" NUMERIC DEFAULT 0,
    "status" TEXT DEFAULT 'Agendado' CHECK ("status" IN ('Agendado', 'Em Progresso', 'Realizado', 'Cancelado'))
);

CREATE INDEX IF NOT EXISTS idx_events_client ON public.events ("clientId");
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events ("date");

-- ---------------------------------------------------------------------
-- TABLE: contracts
-- Adjudication draft systems, awaiting signature models
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contracts (
    "id" TEXT PRIMARY KEY,
    "clientId" TEXT NOT NULL REFERENCES public.clients("id") ON DELETE CASCADE,
    "clientName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT DEFAULT 'Rascunho' CHECK ("status" IN ('Rascunho', 'Pendente Assinatura', 'Ativo', 'Cancelado', 'Concluído')),
    "value" NUMERIC DEFAULT 0,
    "signedAt" TEXT, -- Stored as text to match ISO timestamps directly
    "expiresAt" TEXT NOT NULL,
    "documentUrl" TEXT
);

CREATE INDEX IF NOT EXISTS idx_contracts_client ON public.contracts ("clientId");
CREATE INDEX IF NOT EXISTS idx_contracts_status ON public.contracts ("status");

-- ---------------------------------------------------------------------
-- TABLE: payments
-- Payment tranches and sub-payments tracks
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
    "id" TEXT PRIMARY KEY,
    "eventId" TEXT NOT NULL REFERENCES public.events("id") ON DELETE CASCADE,
    "eventTitle" TEXT NOT NULL,
    "clientId" TEXT NOT NULL REFERENCES public.clients("id") ON DELETE CASCADE,
    "clientName" TEXT NOT NULL,
    "amount" NUMERIC NOT NULL,
    "dueDate" TEXT NOT NULL,
    "paymentDate" TEXT,
    "method" TEXT CHECK ("method" IN ('Transferência (IBAN)', 'Multicaixa Express', 'Depósito Ordinário', 'Cash')),
    "receiptNumber" TEXT,
    "status" TEXT DEFAULT 'Pendente' CHECK ("status" IN ('Pago', 'Pendente', 'Atrasado'))
);

CREATE INDEX IF NOT EXISTS idx_payments_event ON public.payments ("eventId");
CREATE INDEX IF NOT EXISTS idx_payments_client ON public.payments ("clientId");
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments ("status");


-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Enabling RLS and authorizing anonymous API keys for operations
-- =====================================================================

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 1. Clients Policies
CREATE POLICY "Allow anonymous read access on clients" ON public.clients FOR SELECT USING (true);
CREATE POLICY "Allow anonymous write access on clients" ON public.clients FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access on clients" ON public.clients FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access on clients" ON public.clients FOR DELETE USING (true);

-- 2. Suppliers Policies
CREATE POLICY "Allow anonymous read access on suppliers" ON public.suppliers FOR SELECT USING (true);
CREATE POLICY "Allow anonymous write access on suppliers" ON public.suppliers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access on suppliers" ON public.suppliers FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access on suppliers" ON public.suppliers FOR DELETE USING (true);

-- 3. Interactions Policies
CREATE POLICY "Allow anonymous read access on interactions" ON public.interactions FOR SELECT USING (true);
CREATE POLICY "Allow anonymous write access on interactions" ON public.interactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access on interactions" ON public.interactions FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access on interactions" ON public.interactions FOR DELETE USING (true);

-- 4. Events Policies
CREATE POLICY "Allow anonymous read access on events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow anonymous write access on events" ON public.events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access on events" ON public.events FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access on events" ON public.events FOR DELETE USING (true);

-- 5. Contracts Policies
CREATE POLICY "Allow anonymous read access on contracts" ON public.contracts FOR SELECT USING (true);
CREATE POLICY "Allow anonymous write access on contracts" ON public.contracts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access on contracts" ON public.contracts FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access on contracts" ON public.contracts FOR DELETE USING (true);

-- 6. Payments Policies
CREATE POLICY "Allow anonymous read access on payments" ON public.payments FOR SELECT USING (true);
CREATE POLICY "Allow anonymous write access on payments" ON public.payments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access on payments" ON public.payments FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access on payments" ON public.payments FOR DELETE USING (true);


-- =====================================================================
-- INITIAL SEED STATEMENTS
-- Populate with the exact simulation dataset of Luthers Eventos CRM
-- =====================================================================

-- Seed: Clients
INSERT INTO public.clients ("id", "name", "nif", "email", "phone", "address", "province", "clientType", "status", "createdAt", "contacts")
VALUES 
('cli_1', 'Kieza Luandina dos Santos', '5412893412', 'kieza.santos@gmail.com', '+244 923 456 789', 'Urbanização Nova Vida, Bloco 12', 'Luanda', 'Particular', 'Ativo', '2026-01-15 10:00:00+00', '[{"id": "con_1_1", "name": "Valter dos Santos (Pai da Noiva)", "role": "Patrocinador Financeiro", "email": "valter.santos@empresa.ao", "phone": "+244 912 300 450", "isMain": true}]'::jsonb),
('cli_2', 'Talatona Tech Solutions, Lda', '5409876543', 'eventos@talatonatech.ao', '+244 222 780 900', 'Via S8, Condomínio Dolce Vita', 'Luanda', 'Empresa', 'Ativo', '2026-02-10 14:30:00+00', '[{"id": "con_2_1", "name": "Yola Neto", "role": "Diretora de Marketing", "email": "yneto@talatonatech.ao", "phone": "+244 934 112 233", "isMain": true}, {"id": "con_2_2", "name": "Mateus Pedro", "role": "Assistente Financeiro", "email": "financeiro@talatonatech.ao", "phone": "+244 921 445 566", "isMain": false}]'::jsonb),
('cli_3', 'Kalandula Agroindústria SA', '5443210987', 'geral@kalandula.ao', '+244 251 220 111', 'Estrada de Cangandala Km 4', 'Malanje', 'Empresa', 'Ativo', '2026-03-01 09:15:00+00', '[{"id": "con_3_1", "name": "António Malanje", "role": "Diretor de Relações Públicas", "email": "amalanje@kalandula.ao", "phone": "+244 945 889 900", "isMain": true}]'::jsonb)
ON CONFLICT ("id") DO UPDATE SET
    "name" = EXCLUDED."name",
    "nif" = EXCLUDED."nif",
    "email" = EXCLUDED."email",
    "phone" = EXCLUDED."phone",
    "address" = EXCLUDED."address",
    "province" = EXCLUDED."province",
    "clientType" = EXCLUDED."clientType",
    "status" = EXCLUDED."status",
    "contacts" = EXCLUDED."contacts";

-- Seed: Suppliers
INSERT INTO public.suppliers ("id", "name", "nif", "category", "email", "phone", "province", "status", "rating")
VALUES 
('sup_1', 'Decorações Diamante Luanda', '5401122334', 'Decoração', 'contato@decoradiamante.ao', '+244 923 111 222', 'Luanda', 'Ativo', 5),
('sup_2', 'Buffet Kilamba & Sabores', '5429988776', 'Catering', 'geral@kilambasabores.ao', '+244 912 888 777', 'Luanda', 'Ativo', 4),
('sup_3', 'Som & Luz Quatro Estações', '5405544332', 'Som & Luz', 'suporte@quatroestacoes.ao', '+244 934 555 444', 'Luanda', 'Ativo', 5),
('sup_4', 'Segurança de Elite Angola Lda', '5411226655', 'Segurança', 'seguranca@eliteangola.ao', '+244 222 400 300', 'Luanda', 'Ativo', 4),
('sup_5', 'Estúdio FotoGlow Huambo', '5409513570', 'Fotografia & Vídeo', 'huambo@fotoglow.ao', '+244 923 777 888', 'Huambo', 'Ativo', 4)
ON CONFLICT ("id") DO UPDATE SET
    "name" = EXCLUDED."name",
    "nif" = EXCLUDED."nif",
    "category" = EXCLUDED."category",
    "email" = EXCLUDED."email",
    "phone" = EXCLUDED."phone",
    "province" = EXCLUDED."province",
    "status" = EXCLUDED."status",
    "rating" = EXCLUDED."rating";

-- Seed: Interactions
INSERT INTO public.interactions ("id", "clientId", "clientName", "type", "subject", "details", "date", "staffName")
VALUES 
('int_1', 'cli_1', 'Kieza Luandina dos Santos', 'Reunião Presencial', 'Apresentação de Conceito Floral', 'Reunião no escritório de Luanda com a noiva e o pai. Apresentámos opções de orquídeas brancas importadas com rosas nacionais. O pai aprovou o sinal financeiro inicial e concordou com o prazo do contrato.', '2026-05-10 11:00:00+00', 'Teresa Luther (Diretora Geral)'),
('int_2', 'cli_1', 'Kieza Luandina dos Santos', 'WhatsApp', 'Ajuste na quantidade de PAX', 'Noiva solicitou alteração de 280 convidados para 300 convidados devido à inclusão de familiares de Cabinda. Atualizados planos de catering com o buffet Kilamba Sabores.', '2026-05-18 15:30:00+00', 'Milena Antunes (Coordenação)'),
('int_3', 'cli_2', 'Talatona Tech Solutions, Lda', 'E-mail', 'Envio de Proposta Relançamento', 'Enviada proposta técnica e descritivo de som e luz para o auditório Dolce Vita. Aguardando feedback da Diretora Yola Neto.', '2026-05-20 09:00:00+00', 'Hélio Luther (Técnico Executivo)')
ON CONFLICT ("id") DO UPDATE SET
    "clientId" = EXCLUDED."clientId",
    "clientName" = EXCLUDED."clientName",
    "type" = EXCLUDED."type",
    "subject" = EXCLUDED."subject",
    "details" = EXCLUDED."details",
    "date" = EXCLUDED."date",
    "staffName" = EXCLUDED."staffName";

-- Seed: Events
INSERT INTO public.events ("id", "clientId", "clientName", "title", "venue", "date", "pax", "budget", "status")
VALUES 
('evt_1', 'cli_1', 'Kieza Luandina dos Santos', 'Casamento de Ndalu e Kieza', 'Salão Nobre Palmeiras, Luanda', '2026-06-20', 300, 18500000, 'Agendado'),
('evt_2', 'cli_2', 'Talatona Tech Solutions, Lda', 'Conferência Tech Angola Annual Lançamento', 'Main Stage Condomínio Dolce Vita, Luanda', '2026-07-15', 150, 25000000, 'Agendado'),
('evt_3', 'cli_3', 'Kalandula Agroindústria SA', 'Gala de Premiação Anual Malanje', 'Hotel Malanje Imperial, Malanje', '2026-08-22', 200, 12000000, 'Agendado')
ON CONFLICT ("id") DO UPDATE SET
    "clientId" = EXCLUDED."clientId",
    "clientName" = EXCLUDED."clientName",
    "title" = EXCLUDED."title",
    "venue" = EXCLUDED."venue",
    "date" = EXCLUDED."date",
    "pax" = EXCLUDED."pax",
    "budget" = EXCLUDED."budget",
    "status" = EXCLUDED."status";

-- Seed: Contracts
INSERT INTO public.contracts ("id", "clientId", "clientName", "title", "status", "value", "signedAt", "expiresAt", "documentUrl")
VALUES 
('cnt_1', 'cli_1', 'Kieza Luandina dos Santos', 'Contrato de Adjudicação N. 102/2026 - Gala Matrimonial', 'Ativo', 18500000, '2026-05-12T14:00:00Z', '2026-06-25', '/docs/contrato_kieza_luthers.pdf'),
('cnt_2', 'cli_2', 'Talatona Tech Solutions, Lda', 'Acordo de Produção Corporativa Lançamento 2026', 'Pendente Assinatura', 25000000, NULL, '2026-07-20', '/docs/acordo_talatonatech_luthers.pdf'),
('cnt_3', 'cli_3', 'Kalandula Agroindústria SA', 'Contrato de Produção Logística Malanje - Gala', 'Rascunho', 12000000, NULL, '2026-08-30', NULL)
ON CONFLICT ("id") DO UPDATE SET
    "clientId" = EXCLUDED."clientId",
    "clientName" = EXCLUDED."clientName",
    "title" = EXCLUDED."title",
    "status" = EXCLUDED."status",
    "value" = EXCLUDED."value",
    "signedAt" = EXCLUDED."signedAt",
    "expiresAt" = EXCLUDED."expiresAt",
    "documentUrl" = EXCLUDED."documentUrl";

-- Seed: Payments
INSERT INTO public.payments ("id", "eventId", "eventTitle", "clientId", "clientName", "amount", "dueDate", "paymentDate", "method", "receiptNumber", "status")
VALUES 
('pay_1', 'evt_1', 'Casamento de Ndalu e Kieza', 'cli_1', 'Kieza Luandina dos Santos', 9250000, '2026-05-15', '2026-05-14T12:00:00Z', 'Transferência (IBAN)', 'MOV-8849-2026-BFA', 'Pago'),
('pay_2', 'evt_1', 'Casamento de Ndalu e Kieza', 'cli_1', 'Kieza Luandina dos Santos', 9250000, '2026-06-05', NULL, NULL, NULL, 'Pendente'),
('pay_3', 'evt_2', 'Conferência Tech Angola Annual Lançamento', 'cli_2', 'Talatona Tech Solutions, Lda', 12500000, '2026-06-01', NULL, NULL, NULL, 'Pendente')
ON CONFLICT ("id") DO UPDATE SET
    "eventId" = EXCLUDED."eventId",
    "eventTitle" = EXCLUDED."eventTitle",
    "clientId" = EXCLUDED."clientId",
    "clientName" = EXCLUDED."clientName",
    "amount" = EXCLUDED."amount",
    "dueDate" = EXCLUDED."dueDate",
    "paymentDate" = EXCLUDED."paymentDate",
    "method" = EXCLUDED."method",
    "receiptNumber" = EXCLUDED."receiptNumber",
    "status" = EXCLUDED."status";
