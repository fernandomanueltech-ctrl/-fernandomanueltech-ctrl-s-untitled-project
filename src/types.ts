/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Contact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  isMain: boolean;
}

export interface Client {
  id: string;
  name: string;
  nif: string; // Angolan NIF e.g., 54000123456
  email: string;
  phone: string;
  address: string;
  province: string; // e.g. Luanda, Benguela, Cabinda
  clientType: 'Empresa' | 'Particular';
  status: 'Ativo' | 'Inativo';
  createdAt: string;
  contacts: Contact[];
}

export interface Supplier {
  id: string;
  name: string;
  nif: string;
  category: 'Catering' | 'Som & Luz' | 'Decoração' | 'Segurança' | 'Fotografia & Vídeo' | 'Outro';
  email: string;
  phone: string;
  province: string;
  status: 'Ativo' | 'Inativo';
  rating: number; // 1-5 stars
}

export interface Interaction {
  id: string;
  clientId: string;
  clientName: string;
  type: 'E-mail' | 'Reunião Presencial' | 'Chamada' | 'WhatsApp' | 'Visita Técnica';
  subject: string;
  details: string;
  date: string;
  staffName: string;
}

export interface Contract {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  status: 'Rascunho' | 'Pendente Assinatura' | 'Ativo' | 'Cancelado' | 'Concluído';
  value: number; // Value in AOA
  signedAt?: string;
  expiresAt: string;
  documentUrl?: string; // Mock or simulated
}

export interface CalendarEvent {
  id: string;
  clientId: string;
  clientName: string;
  title: string; // Type of event, e.g., "Casamento de Ndalu e Kieza"
  venue: string; // e.g. "Salão de Festas Luthers, Luanda"
  date: string;
  pax: number; // number of guests
  budget: number; // Budget in AOA
  status: 'Agendado' | 'Em Progresso' | 'Realizado' | 'Cancelado';
}

export interface Payment {
  id: string;
  eventId: string;
  eventTitle: string;
  clientId: string;
  clientName: string;
  amount: number; // Amount in AOA
  dueDate: string;
  paymentDate?: string;
  method?: 'Transferência (IBAN)' | 'Multicaixa Express' | 'Depósito Ordinário' | 'Cash';
  receiptNumber?: string; // Comprovativo N.
  status: 'Pago' | 'Pendente' | 'Atrasado';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  entity: string;
  details: string;
  status: 'Sucesso' | 'Fracasso' | 'Alerta';
  ip: string;
}

export interface BackupLog {
  id: string;
  timestamp: string;
  type: 'Manual' | 'Agendado';
  target: 'Local Storage' | 'Supabase' | 'Ambos';
  sizeBytes: number;
  recordCount: number;
  fileName: string;
  status: 'Sucesso' | 'Fracasso';
}

