/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SpecSection {
  id: string;
  title: string;
  subtitle: string;
  content: string;
}

export const specSections: SpecSection[] = [
  {
    id: "overview",
    title: "1. Visão Geral do Sistema",
    subtitle: "Contextualização e Introdução à Solução Luthers",
    content: `O presente documento define e estrutura a especificação técnica e funcional do novo ecossistema de gestão empresarial **Luthers Eventos ERP & CRM**. Atuando no setor de planeamento, organização e execução de eventos corporativos e sociais de alto padrão em Angola, a Luthers Eventos exige uma solução unificada e robusta para ultrapassar a fragmentação operacional provocada pelo uso excessivo de planilhas eletrónicas e a ausência de histórico de relacionamento centralizado.

Esta solução foi concebida sob rigorosos critérios de engenharia de software e análise de processos de negócios, garantindo total conformidade legal e fiscal com as políticas da **República de Angola**, incluindo o tratamento e proteção de dados de clientes e fornecedores segundo as diretrizes da **APD (Agência de Proteção de Dados - Lei n.º 22/11 de Proteção de Dados Pessoais)** e o registo de obrigações tributárias sob as normas da **AGT (Administração Geral Tributária)**.

### Enquadramento Angolano
*   **Moeda Oficial:** Kwanza Angolano (AOA).
*   **Conformidade Fiscal:** Preparação de base documental para registo de NIF (Número de Identificação Fiscal) corporativo de 10 dígitos e validação de retenção na fonte.
*   **Governança de Dados:** Armazenamento seguro de dados pessoais de cidadãos angolanos em conformidade com as regras da APD.`
  },
  {
    id: "goals",
    title: "2. Objetivos do Software",
    subtitle: "Metas Estratégicas e Indicadores de Sucesso",
    content: `A implementação da plataforma de gestão da Luthers opera com metas claras de eficiência administrativa e automação operacional:

### Objetivos Estratégicos
1.  **Centralização da Informação:** Eliminar 100% das planilhas de controlo descentralizadas de clientes, fornecedores e orçamentos, consolidando os dados num repositório único relacional.
2.  **Rastreabilidade Operacional:** Monitorizar o ciclo de vida completo de cada evento, desde o contacto comercial inicial, passando pela assinatura digital/física do contrato, até ao fecho financeiro final.
3.  **Controlo Financeiro Rigoroso:** Gerir pagamentos fracionados (sinal, parcelas intermédias e liquidação pós-evento), emitindo alertas automatizados de pendências de faturação para mitigar riscos de tesouraria.
4.  **Eficiência nas Aquisições:** Fornecer um catálogo categorizado de fornecedores de eventos (Catering, Decoração, Som, Luz, Segurança), mapeados por província e pontuação de qualidade (Rating).
5.  **Preservação do Histórico:** Preservar o histórico completo de interações para garantir que novos gestores de eventos tenham acesso ao contexto integral do cliente, melhorando substancialmente o nível de serviço percebido.`
  },
  {
    id: "features",
    title: "3. Funcionalidades Principais",
    subtitle: "Módulos de Negócio Mínimos Viáveis (MVP)",
    content: `O MVP do Luthers Eventos ERP & CRM está estruturado em 8 blocos de funcionalidades essenciais:

1.  **Gestão de Clientes:** Registo completo de Clientes Particulares (com B.I.) e Clientes Corporativos (com NIF de 10 dígitos). Armazenamento de morada física, província, estado do cliente (Ativo/Inativo) e limites comerciais.
2.  **Gestão de Fornecedores:** Catálogo estruturado por categoria operacional (Catering, Som & Luz, Decoração, etc.), com informação de contacto, NIF, província e classificação qualitativa (Rating) baseado em entregas anteriores.
3.  **Cadastro de Contactos:** Ramificação de múltiplos contactos corporativos associados a um único cliente (ex: Gestor de Compras, Diretor de Marketing, Assistente Financeiro), eliminando canais únicos de falha de comunicação.
4.  **Histórico de Interações:** Registo temporal de conversas efetuadas através de diferentes canais (E-mail, Reunião Presencial, Chamada, WhatsApp, Visita Técnica), com sumário executivo de deliberações.
5.  **Contratos e Documentos:** Gestão documental segura de propostas e contratos, com controlo de estado (Rascunho, Pendente Assinatura, Ativo, Concluído) e suporte para armazenamento de ficheiros associados (PDF/Imagens).
6.  **Agenda e Eventos:** Painel integrador que mapeia datas de eventos, local (Venue), quantidade de convidados (PAX) e orçamento comercial contratado, prevenindo sobreposição de datas críticas.
7.  **Controle de Pagamentos e Pendências:** Registo de faturas, valores devidos, datas de vencimento, datas de pagamento efetivo e via de pagamento (IBAN, Multicaixa Express, Depósito, Caixa físico). Alertas visuais imediatos para saldos devedores ou faturas em atraso.
8.  **Relatórios Básicos:** Visualizador gráfico com indicadores essenciais de volume comercial contratado, distribuição geográfica de clientes por província corporativa e rácio de recebimentos por atrasos.`
  },
  {
    id: "workflow",
    title: "4. Fluxo Operacional",
    subtitle: "Ciclo de Vida do Processo do Evento",
    content: `O fluxo de dados e operações dentro do Luthers ERP & CRM segue uma lógica sequencial rigorosa, assegurando a integridade da informação:

\`\`\`text
[Prospecção] ➔ Registo do Cliente & Contactos
      ↓
[Interação comercial] ➔ Log de Reunião Técnica
      ↓
[Orçamentação] ➔ Definição do Evento na Agenda (Data e PAX)
      ↓
[Fecho de Negócio] ➔ Geração do Contrato com Fatura Pró-forma
      ↓
[Gestão de Fornecedores] ➔ Vinculação de Parceiros ao Evento
      ↓
[Execução Financeira] ➔ Pagamentos: Entrada + Parcelas Intermédias
      ↓
[Conclusão] ➔ Evento Realizado & Fatura de Quitação final emitida
\`\`\`

### Detalhes das Etapas Operacionais
*   **Fase Comercial:** Ao receber uma solicitação para um novo casamento ou evento corporativo em Luanda, o comercial da Luthers regista o cliente (Particular ou Empresa) e os contactos principais. São registadas reuniões no log de interações.
*   **Fase de Contratação:** É criado um contrato anexando a proposta comercial acordada. É também reservada a data no módulo de eventos para impedir double-booking.
*   **Fase Executiva & Financeira:** O departamento financeiro estipula o calendário de pagamentos (Ex: 50% de sinal para reserva de agenda de fornecedores e 50% até 15 dias antes do evento). Cada recebimento exige a correspondente validação de extrato bancário (IBAN angolano).
*   **Fase de Execução:** Durante os preparativos, vinculam-se fornecedores adjudicados com as respetivas responsabilidades organizacionais.`
  },
  {
    id: "database",
    title: "5. Estrutura da Base de Dados",
    subtitle: "Modelo Relacional de Dados",
    content: `Para suportar as operações, a base de dados relacional deve seguir rigorosamente a seguinte arquitetura do modelo físico:

| Tabela | Campos Principais | Tipo de Dados | Chave / Relacionamentos |
| :--- | :--- | :--- | :--- |
| **tb_clientes** | id_cliente (PK)<br>nome_cliente<br>nif<br>tipo_cliente<br>estado | UUID / VARCHAR<br>VARCHAR(255)<br>VARCHAR(15)<br>ENUM<br>VARCHAR(20) | Chave Primária Única |
| **tb_contactos** | id_contacto (PK)<br>id_cliente (FK)<br>nome_contacto<br>email<br>telefone | UUID<br>UUID<br>VARCHAR(150)<br>VARCHAR(150)<br>VARCHAR(30) | Relacionamento 1:N com tb_clientes (ON DELETE CASCADE) |
| **tb_fornecedores** | id_fornecedor (PK)<br>nome<br>categoria<br>nif<br>provincia<br>rating | UUID<br>VARCHAR(255)<br>VARCHAR(100)<br>VARCHAR(15)<br>VARCHAR(100)<br>INT | Chave Primária Única |
| **tb_interacoes** | id_interacao (PK)<br>id_cliente (FK)<br>tipo<br>assunto<br>detalhes<br>data | UUID<br>UUID<br>VARCHAR(50)<br>VARCHAR(255)<br>TEXT<br>TIMESTAMP | Relacionamento 1:N com tb_clientes |
| **tb_contratos** | id_contrato (PK)<br>id_cliente (FK)<br>titulo<br>valor_total<br>estado | UUID<br>UUID<br>VARCHAR(255)<br>DECIMAL(15,2)<br>VARCHAR(50) | Relacionamento 1:N com tb_clientes |
| **tb_eventos** | id_evento (PK)<br>id_cliente (FK)<br>titulo<br>local<br>data_evento<br>orcamento | UUID<br>UUID<br>VARCHAR(255)<br>VARCHAR(255)<br>DATE<br>DECIMAL(15,2) | Relacionamento 1:N com tb_clientes |
| **tb_pagamentos** | id_pagamento (PK)<br>id_evento (FK)<br>valor<br>data_vencimento<br>estado | UUID<br>UUID<br>DECIMAL(15,2)<br>DATE<br>VARCHAR(30) | Relacionamento 1:N com tb_eventos (ON DELETE RESTRICT) |`
  },
  {
    id: "architecture",
    title: "6. Arquitetura Tecnológica Recomendada",
    subtitle: "Pilha Tecnológica para o Futuro de Luthers",
    content: `A pilha tecnológica sugerida otimiza a escalabilidade, diminui custos de alojamento do ecossistema e garante facilidade de desenvolvimento:

### 🌟 Pilha Técnica Recomendada
1.  **Apresentação (Frontend):** **React (TS)** com **Vite** para interface reativa de alta velocidade, e **Tailwind CSS** para estilização unificada e responsiva (Mobile-First de alta densidade).
2.  **Negócio (Backend API):** **Node.js (Express)** ou **NestJS (TypeScript)** para a criação de rotas API REST seguras com tipagem estrita de payloads e validação de regras de negócio.
3.  **Persistência (Base de Dados):** **PostgreSQL** (para transações financeiras fortes e integridade referencial rígida) ou **Supabase (PostgreSQL Gerido)** para aceleração de prazos comerciais do MVP.
4.  **Autenticação:** **JSON Web Tokens (JWT)** baseados em infraestrutura local ou integração com **Auth0 / Supabase Auth** suportando MFA (Multi-Factor Authentication).
5.  **Alojamento (Infraestrutura):** Instâncias de Cloud Engine locais de África (como parceiros regionais angolanos) ou em datacenters globais regulamentados com replicação de conformidade física.`
  },
  {
    id: "security",
    title: "7. Segurança, Backup e Controlos de Acesso",
    subtitle: "Rigor Defensivo e Salvaguarda Institucional",
    content: `Sendo um ERP que lida com dados financeiros e contratuais críticos de casamentos de personalidades e eventos de marcas multinacionais angolanas, a segurança do sistema não é opcional:

### Requisitos Normativos de Segurança
*   **RGPD / Lei de Proteção de Dados de Angola (APD):** Implementação de mecanismos de anonimização facultativa ou exclusão total de dados de contactos por consentimento ("Direito ao Esquecimento").
*   **Encriptação em Trânsito:** Obrigatoriedade de HTTPS com TLS 1.3 em todas as chamadas API e acessos Web.
*   **Encriptação em Repouso:** Bancos de dados com encriptação AES-256 ativa nas tablespaces.
*   **Definição de Backup Rígido:**
    *   **Backup Incremental:** Realizado a cada 4 horas com retenção de 7 dias úteis.
    *   **Backup Completo (Full Dump):** Diário (às 02:00 da manhã no fuso horário de Luanda, GMT+1) com retenção histórica de 12 meses arquivados em storage fria geo-redundante externa.

### Perfis de Acesso Estipulados
1.  **Administrador Geral:** Visualização global, exportação financeira, alteração de permissões críticas e parametrização fiscal básica.
2.  **Organizador / Gestor de Eventos:** Gestão de clientes, contactos, fornecedores associados, logs de interações e visualização da agenda do evento. Sem acesso de edição a margens de lucro ou eliminação de pagamentos consolidados.
3.  **Financeiro:** Registo de faturas, confirmações de recebimentos bancários, controlo de dívidas e conciliação bancária do sinal e parcelas.`
  },
  {
    id: "uxui",
    title: "8. Recomendações de UX/UI",
    subtitle: "Filosofia de Design Simples e Intuitiva",
    content: `O sistema web deve priorizar a eficiência mecânica e a clareza informacional para os operadores administrativos da Luthers:

*   **Identidade Visual "Aura Slate":** Visual sofisticado composto essencialmente por paleta de azuis-escuros profundos (Slate/Zinc), tons off-white elegantes e micro-interações de destaque em tons de âmbar ou dourado sóbrio (alinhado com o universo de casamentos e gala da Luthers).
*   **Altíssima Densidade de Informação Controlada:** Visualizadores com grandes áreas em branco para mitigar a fadiga ocular em jornadas diárias extensas de preenchimento.
*   **Layout Mobile-First Responsivo:** Capacidade de o realizador do evento consultar a morada de um fornecedor ou o número de telemóvel do pai de uma noiva diretamente no terreno do evento a partir de um smartphone.
*   **Prevenção Primária de Erros:** Campos críticos de valores financeiros (\`valor_total\` dos contratos, \`valor\` de pagamentos) devem possuir formatação em tempo real acompanhados dos correspondentes separadores de milhares e símbolo da moeda nacional (*AOA*).`
  },
  {
    id: "examples",
    title: "9. Exemplos Práticos de Uso em Angola",
    subtitle: "Casos Reais do Quotidiano de Luthers Eventos",
    content: `Mapeamos dois cenários de utilização real da plataforma no mercado de Luanda para ilustrar a robustez do sistema:

### Caso 1: Casamento Real no Salão de Festas Luthers (Luanda)
1.  **Prospeção:** O noivo *Ndalu* solicita um orçamento de gala para 300 PAX. O gestor cria a ficha de cliente de tipo **Particular** com o respetivo B.I. angolano.
2.  **Negociação:** São registadas 3 chamadas e 1 reunião presencial técnica no log de interações. É produzido o contrato no valor total de **18.500.000,00 AOA**.
3.  **Fecho Financeiro:** O financeiro regista o pagamento do sinal de 50% (**9.250.000,00 AOA**) recebido via IBAN e anexa o comprovativo da transferência.
4.  **Coordenação:** O organizador adiciona o evento na Agenda e vincula o fornecedor cadastrado de Catering e o de Decoração do Evento.

### Caso 2: Evento Corporativo da Empresa Tecnológica em Talatona
1.  **Registo:** A multinacional solicita um lançamento de produto no distrito de Talatona. É criada a ficha de tipo **Empresa** com o NIF de 10 dígitos.
2.  **Contrato de Parceria:** Valor estipulado de **25.000.000,00 AOA** com retenção de imposto de nível operacional na fonte (6,5% para prestação de serviços por pessoas coletivas).
3.  **Agenda:** Mapeado no sistema no dia exato de bloqueio de datas corporativas, impedindo que outros comerciais marquem festas privadas no mesmo pavilhão.`
  },
  {
    id: "roadmap",
    title: "10. Roadmap Futuro Pós-MVP",
    subtitle: "Extensão de Funcionalidades Administrativas",
    content: `Após consolidação do MVP, o sistema está desenhado para crescer nas seguintes vertentes funcionais secundárias:

### Próximos Passos
*   **Integração WhatsApp API Nativa:** Despoletar o envio automático para o fornecedor ("Faltam 48h para a entrega das flores de decoração") ou de Lembretes de Vencimento de Parcelas para Clientes diretamente na sua conta de mensageria móvel.
*   **Módulo SACF Integrado:** Motor certificado pela AGT (Administração Geral Tributária) para submissão direta do ficheiro SAF-T de faturas à autoridade fiscal tributária em Angola.
*   **Assinatura Digital Angolana:** Parceria com chaves públicas de validação nacional de contratos digitais de prestação de serviços de casamentos, eliminando os dossiers manuais físicos.`
  }
];
