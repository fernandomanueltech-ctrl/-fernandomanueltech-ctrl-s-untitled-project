/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Supplier, Interaction, Contract, CalendarEvent, Payment } from './types';

export const initialClients: Client[] = [
  {
    id: "cli_1",
    name: "Kieza Luandina dos Santos",
    nif: "005412893LA012",
    email: "kieza.santos@gmail.com",
    phone: "+244 923 456 789",
    address: "Urbanização Nova Vida, Bloco 12",
    province: "Luanda",
    clientType: "Particular",
    status: "Ativo",
    createdAt: "2026-01-15T10:00:00Z",
    contacts: [
      {
        id: "con_1_1",
        name: "Valter dos Santos (Pai da Noiva)",
        role: "Patrocinador Financeiro",
        email: "valter.santos@empresa.ao",
        phone: "+244 912 300 450",
        isMain: true
      }
    ]
  },
  {
    id: "cli_2",
    name: "Talatona Tech Solutions, Lda",
    nif: "005409876LA003",
    email: "eventos@talatonatech.ao",
    phone: "+244 222 780 900",
    address: "Via S8, Condomínio Dolce Vita",
    province: "Luanda",
    clientType: "Empresa",
    status: "Ativo",
    createdAt: "2026-02-10T14:30:00Z",
    contacts: [
      {
        id: "con_2_1",
        name: "Yola Neto",
        role: "Diretora de Marketing",
        email: "yneto@talatonatech.ao",
        phone: "+244 934 112 233",
        isMain: true
      },
      {
        id: "con_2_2",
        name: "Mateus Pedro",
        role: "Assistente Financeiro",
        email: "financeiro@talatonatech.ao",
        phone: "+244 921 445 566",
        isMain: false
      }
    ]
  },
  {
    id: "cli_3",
    name: "Kalandula Agroindústria SA",
    nif: "005443210MA075",
    email: "geral@kalandula.ao",
    phone: "+244 251 220 111",
    address: "Estrada de Cangandala Km 4",
    province: "Malanje",
    clientType: "Empresa",
    status: "Ativo",
    createdAt: "2026-03-01T09:15:00Z",
    contacts: [
      {
        id: "con_3_1",
        name: "António Malanje",
        role: "Diretor de Relações Públicas",
        email: "amalanje@kalandula.ao",
        phone: "+244 945 889 900",
        isMain: true
      }
    ]
  }
];

export const initialSuppliers: Supplier[] = [
  {
    id: "sup_1",
    name: "Decorações Diamante Luanda",
    nif: "005401122LA001",
    category: "Decoração",
    email: "contato@decoradiamante.ao",
    phone: "+244 923 111 222",
    province: "Luanda",
    status: "Ativo",
    rating: 5
  },
  {
    id: "sup_2",
    name: "Buffet Kilamba & Sabores",
    nif: "005429988LA045",
    category: "Catering",
    email: "geral@kilambasabores.ao",
    phone: "+244 912 888 777",
    province: "Luanda",
    status: "Ativo",
    rating: 4
  },
  {
    id: "sup_3",
    name: "Som & Luz Quatro Estações",
    nif: "005405544LA022",
    category: "Som & Luz",
    email: "suporte@quatroestacoes.ao",
    phone: "+244 934 555 444",
    province: "Luanda",
    status: "Ativo",
    rating: 5
  },
  {
    id: "sup_4",
    name: "Segurança de Elite Angola Lda",
    nif: "005411226LA099",
    category: "Segurança",
    email: "seguranca@eliteangola.ao",
    phone: "+244 222 400 300",
    province: "Luanda",
    status: "Ativo",
    rating: 4
  },
  {
    id: "sup_5",
    name: "Estúdio FotoGlow Huambo",
    nif: "005409513HA070",
    category: "Fotografia & Vídeo",
    email: "huambo@fotoglow.ao",
    phone: "+244 923 777 888",
    province: "Huambo",
    status: "Ativo",
    rating: 4
  }
];

export const initialInteractions: Interaction[] = [
  {
    id: "int_1",
    clientId: "cli_1",
    clientName: "Kieza Luandina dos Santos",
    type: "Reunião Presencial",
    subject: "Apresentação de Conceito Floral",
    details: "Reunião no escritório de Luanda com a noiva e o pai. Apresentámos opções de orquídeas brancas importadas com rosas nacionais. O pai aprovou o sinal financeiro inicial e concordou com o prazo do contrato.",
    date: "2026-05-10T11:00:00Z",
    staffName: "Teresa Luther (Diretora Geral)"
  },
  {
    id: "int_2",
    clientId: "cli_1",
    clientName: "Kieza Luandina dos Santos",
    type: "WhatsApp",
    subject: "Ajuste na quantidade de PAX",
    details: "Noiva solicitou alteração de 280 convidados para 300 convidados devido à inclusão de familiares de Cabinda. Atualizados planos de catering com o buffet Kilamba Sabores.",
    date: "2026-05-18T15:30:00Z",
    staffName: "Milena Antunes (Coordenação)"
  },
  {
    id: "int_3",
    clientId: "cli_2",
    clientName: "Talatona Tech Solutions, Lda",
    type: "E-mail",
    subject: "Envio de Proposta Relançamento",
    details: "Enviada proposta técnica e descritivo de som e luz para o auditório Dolce Vita. Aguardando feedback da Diretora Yola Neto.",
    date: "2026-05-20T09:00:00Z",
    staffName: "Hélio Luther (Técnico Executivo)"
  }
];

export const initialEvents: CalendarEvent[] = [
  {
    id: "evt_1",
    clientId: "cli_1",
    clientName: "Kieza Luandina dos Santos",
    title: "Casamento de Ndalu e Kieza",
    venue: "Salão Nobre Palmeiras, Luanda",
    date: "2026-06-20",
    pax: 300,
    budget: 18500000, // 18.5M AOA
    status: "Agendado"
  },
  {
    id: "evt_2",
    clientId: "cli_2",
    clientName: "Talatona Tech Solutions, Lda",
    title: "Conferência Tech Angola Annual Lançamento",
    venue: "Main Stage Condomínio Dolce Vita, Luanda",
    date: "2026-07-15",
    pax: 150,
    budget: 25000000, // 25M AOA
    status: "Agendado"
  },
  {
    id: "evt_3",
    clientId: "cli_3",
    clientName: "Kalandula Agroindústria SA",
    title: "Gala de Premiação Anual Malanje",
    venue: "Hotel Malanje Imperial, Malanje",
    date: "2026-08-22",
    pax: 200,
    budget: 12000000, // 12M AOA
    status: "Agendado"
  }
];

export const initialContracts: Contract[] = [
  {
    id: "cnt_1",
    clientId: "cli_1",
    clientName: "Kieza Luandina dos Santos",
    title: "Contrato de Adjudicação N. 102/2026 - Gala Matrimonial",
    status: "Ativo",
    value: 18500000,
    signedAt: "2026-05-12T14:00:00Z",
    expiresAt: "2026-06-25",
    documentUrl: "/docs/contrato_kieza_luthers.pdf"
  },
  {
    id: "cnt_2",
    clientId: "cli_2",
    clientName: "Talatona Tech Solutions, Lda",
    title: "Acordo de Produção Corporativa Lançamento 2026",
    status: "Pendente Assinatura",
    value: 25000000,
    expiresAt: "2026-07-20",
    documentUrl: "/docs/acordo_talatonatech_luthers.pdf"
  },
  {
    id: "cnt_3",
    clientId: "cli_3",
    clientName: "Kalandula Agroindústria SA",
    title: "Contrato de Produção Logística Malanje - Gala",
    status: "Rascunho",
    value: 12000000,
    expiresAt: "2026-08-30"
  }
];

export const initialPayments: Payment[] = [
  {
    id: "pay_1",
    eventId: "evt_1",
    eventTitle: "Casamento de Ndalu e Kieza",
    clientId: "cli_1",
    clientName: "Kiezna Luandina dos Santos",
    amount: 9250000, // 50% signal
    dueDate: "2026-05-15",
    paymentDate: "2026-05-14",
    method: "Transferência (IBAN)",
    receiptNumber: "MOV-8849-2026-BFA",
    status: "Pago"
  },
  {
    id: "pay_2",
    eventId: "evt_1",
    eventTitle: "Casamento de Ndalu e Kieza",
    clientId: "cli_1",
    clientName: "Kiezna Luandina dos Santos",
    amount: 9250000, // Remaining 50%
    dueDate: "2026-06-05",
    status: "Pendente"
  },
  {
    id: "pay_3",
    eventId: "evt_2",
    eventTitle: "Conferência Tech Angola Annual Lançamento",
    clientId: "cli_2",
    clientName: "Talatona Tech Solutions, Lda",
    amount: 12500000, // first tranche including 6.5% withholding potential
    dueDate: "2026-06-01",
    status: "Pendente"
  }
];
