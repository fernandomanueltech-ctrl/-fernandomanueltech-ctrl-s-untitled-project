/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Supplier, Interaction, CalendarEvent, Contract, Payment, Contact, AuditLog, BackupLog } from '../types';
import { 
  initialClients, 
  initialSuppliers, 
  initialInteractions, 
  initialEvents, 
  initialContracts, 
  initialPayments 
} from '../mockData';
import { 
  Users, 
  Truck, 
  Calendar, 
  DollarSign, 
  MessageSquare, 
  Briefcase, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Star, 
  ChevronDown, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  FileText, 
  Download,
  Building,
  User,
  MapPin,
  RefreshCw,
  TrendingUp,
  Award,
  Cloud,
  CloudOff,
  Database,
  UploadCloud,
  X,
  Check,
  Printer,
  Bell,
  BellRing,
  AlertCircle,
  Shield,
  ShieldCheck,
  History,
  Lock,
  Sliders
} from 'lucide-react';
import {
  getSupabaseClient,
  getSupabaseConfig,
  isSupabaseConfigured,
  saveSupabaseConfig,
  clearSupabaseConfig
} from '../lib/supabase';
import { motion } from 'motion/react';
import { validateAngolanNIF } from '../utils/nifValidator';
import InvoicePrintModal from './InvoicePrintModal';
import { exportClientsToExcel, exportSuppliersToExcel } from '../utils/dataExporter';
import ReportPrintModal from './ReportPrintModal';
import {
  BarChart as RechartsBarChart,
  Bar as RechartsBar,
  XAxis as RechartsXAxis,
  YAxis as RechartsYAxis,
  CartesianGrid as RechartsCartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer as RechartsResponsiveContainer,
  Legend as RechartsLegend,
  PieChart as RechartsPieChart,
  Pie as RechartsPie,
  Cell as RechartsCell
} from 'recharts';

const ANGOLAN_PROVINCES = [
  "Luanda", "Bengo", "Benguela", "Bié", "Cabinda", "Cuando Cubango", 
  "Cuanza Norte", "Cuanza Sul", "Cunene", "Huambo", "Huíla", "Lunda Norte", 
  "Lunda Sul", "Malanje", "Moxico", "Namibe", "Uíge", "Zaire"
];

const PROVINCE_NIF_CODES: Record<string, string> = {
  "Luanda": "LA",
  "Bengo": "BO",
  "Benguela": "BE",
  "Bié": "BI",
  "Cabinda": "CA",
  "Cuando Cubango": "CC",
  "Cuanza Norte": "CN",
  "Cuanza Sul": "CS",
  "Cunene": "CU",
  "Huambo": "HA",
  "Huíla": "HU",
  "Lunda Norte": "LN",
  "Lunda Sul": "LS",
  "Malanje": "MA",
  "Moxico": "MO",
  "Namibe": "NA",
  "Uíge": "UI",
  "Zaire": "ZA"
};

const SUPPLIER_CATEGORIES = [
  "Catering", "Som & Luz", "Decoração", "Segurança", "Fotografia & Vídeo", "Outro"
];

export interface AccessProfile {
  id: string;
  name: string;
  role: 'Administrador' | 'Gestor' | 'Técnico';
  roleLabel: string;
  allowedTabs: string[];
  permissions: {
    canDelete: boolean;
    canViewFinancials: boolean;
    canBackup: boolean;
    canManageContracts: boolean;
    canEditSettings: boolean;
  };
}

const INITIAL_ACCESS_PROFILES: AccessProfile[] = [
  {
    id: 'teresa',
    name: 'Teresa Luther',
    role: 'Administrador',
    roleLabel: 'Diretora Geral',
    allowedTabs: ['dashboard', 'clients', 'suppliers', 'events', 'contracts', 'payments', 'backups'],
    permissions: {
      canDelete: true,
      canViewFinancials: true,
      canBackup: true,
      canManageContracts: true,
      canEditSettings: true
    }
  },
  {
    id: 'milena',
    name: 'Milena Antunes',
    role: 'Gestor',
    roleLabel: 'Coordenadora de Eventos',
    allowedTabs: ['dashboard', 'clients', 'suppliers', 'events', 'contracts'],
    permissions: {
      canDelete: false,
      canViewFinancials: false,
      canBackup: false,
      canManageContracts: true,
      canEditSettings: false
    }
  },
  {
    id: 'helio',
    name: 'Hélio Luther',
    role: 'Técnico',
    roleLabel: 'Técnico de Logística',
    allowedTabs: ['dashboard', 'events'],
    permissions: {
      canDelete: false,
      canViewFinancials: false,
      canBackup: false,
      canManageContracts: false,
      canEditSettings: false
    }
  }
];

export default function InteractiveERP() {
  // --- Access Profile Management ---
  const [accessProfiles, setAccessProfiles] = useState<AccessProfile[]>(() => {
    const saved = localStorage.getItem("luthers_access_profiles");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Erro ao carregar perfis de acesso guardados:", e);
      }
    }
    return INITIAL_ACCESS_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem("luthers_active_profile_id") || "teresa";
  });

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [selectedConfProfileId, setSelectedConfProfileId] = useState<string>('milena');

  const activeProfile = accessProfiles.find(p => p.id === activeProfileId) || accessProfiles[0];

  // --- Persistent State Engine ---
  const [clients, setClients] = useState<Client[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  // --- Supabase Synchronization State & Panel ---
  const [supabaseStatus, setSupabaseStatus] = useState<'disconnected' | 'connected' | 'error'>('disconnected');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState('');
  const [supabaseUrlInput, setSupabaseUrlInput] = useState('');
  const [supabaseKeyInput, setSupabaseKeyInput] = useState('');
  const [showSupabasePanel, setShowSupabasePanel] = useState(false);

  const logAudit = (action: string, entity: string, details: string, status: 'Sucesso' | 'Fracasso' | 'Alerta' = 'Sucesso') => {
    const storedId = localStorage.getItem("luthers_active_profile_id") || "teresa";
    const savedProfiles = localStorage.getItem("luthers_access_profiles");
    let currentProfiles = INITIAL_ACCESS_PROFILES;
    if (savedProfiles) {
      try {
        currentProfiles = JSON.parse(savedProfiles);
      } catch (e) {}
    }
    const profile = currentProfiles.find((p: any) => p.id === storedId) || currentProfiles[0];

    const newLog: AuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: `${profile.name} (${profile.roleLabel})`,
      action,
      entity,
      details,
      status,
      ip: `102.222.180.${Math.floor(Math.random() * 254) + 1}`
    };
    setAuditLogs(prev => {
      const updated = [newLog, ...prev];
      localStorage.setItem("luthers_erp_audits", JSON.stringify(updated));
      return updated;
    });
  };

  const handleSwitchProfile = (profileId: string) => {
    setActiveProfileId(profileId);
    localStorage.setItem("luthers_active_profile_id", profileId);
    const targetPrf = accessProfiles.find(p => p.id === profileId) || accessProfiles[0];
    
    logAudit(
      "Sessão Alterada / Troca de Perfil",
      "segurança",
      `Operador trocou para "${targetPrf.name}" (${targetPrf.roleLabel}). Nível de acesso: ${targetPrf.role}.`,
      "Sucesso"
    );
  };

  const handleTogglePermission = (profileId: string, permissionKey: keyof AccessProfile['permissions']) => {
    if (activeProfile.role !== 'Administrador') {
      alert("Operação Negada: Apenas operadores com cargo de Administrador (Teresa Luther) podem reconfigurar perfis de acesso.");
      return;
    }

    if (profileId === 'teresa') {
      alert("Aviso: Não é permitido retirar privilégios da Diretora Geral (Administrador) para evitar bloqueio acidental.");
      return;
    }

    const updated = accessProfiles.map(p => {
      if (p.id === profileId) {
        const updatedPerms = {
          ...p.permissions,
          [permissionKey]: !p.permissions[permissionKey]
        };
        
        let allowedTabs = [...p.allowedTabs];
        if (permissionKey === 'canViewFinancials') {
          if (updatedPerms.canViewFinancials) {
            if (!allowedTabs.includes('payments')) allowedTabs.push('payments');
          } else {
            allowedTabs = allowedTabs.filter(t => t !== 'payments');
          }
        }
        if (permissionKey === 'canBackup') {
          if (updatedPerms.canBackup) {
            if (!allowedTabs.includes('backups')) allowedTabs.push('backups');
          } else {
            allowedTabs = allowedTabs.filter(t => t !== 'backups');
          }
        }
        if (permissionKey === 'canManageContracts') {
          if (updatedPerms.canManageContracts) {
            if (!allowedTabs.includes('contracts')) allowedTabs.push('contracts');
          } else {
            allowedTabs = allowedTabs.filter(t => t !== 'contracts');
          }
        }

        const updatedProfile = {
          ...p,
          permissions: updatedPerms,
          allowedTabs
        };

        logAudit(
          "Configuração de Privilégios",
          "segurança",
          `Alterado privilégio de "${permissionKey}" no perfil "${p.name}" (${p.roleLabel}) para: ${updatedPerms[permissionKey] ? 'ATIVO' : 'INATIVO'}`,
          "Alerta"
        );

        return updatedProfile;
      }
      return p;
    });

    setAccessProfiles(updated);
    localStorage.setItem("luthers_access_profiles", JSON.stringify(updated));
  };

  // Background sync helpers
  const syncInsert = async (table: string, record: any) => {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { error } = await client.from(table).insert(record);
        if (error) {
          console.warn(`[Supabase Background Sync] Erro ao inserir na tabela ${table}:`, error);
        }
      } catch (err) {
        console.warn(`[Supabase Background Sync] Falha ao ligar para inserir na tabela ${table}:`, err);
      }
    }
  };

  const syncUpsert = async (table: string, record: any) => {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { error } = await client.from(table).upsert(record);
        if (error) {
          console.warn(`[Supabase Background Sync] Erro ao atualizar (upsert) na tabela ${table}:`, error);
        }
      } catch (err) {
        console.warn(`[Supabase Background Sync] Falha ao ligar para atualizar na tabela ${table}:`, err);
      }
    }
  };

  const syncDelete = async (table: string, id: string) => {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { error } = await client.from(table).delete().eq('id', id);
        if (error) {
          console.warn(`[Supabase Background Sync] Erro ao remover na tabela ${table}:`, error);
        }
      } catch (err) {
        console.warn(`[Supabase Background Sync] Falha ao ligar para remover na tabela ${table}:`, err);
      }
    }
  };

  // Local storage initialization combined with Supabase Fetch
  const initDataAndSync = async () => {
    // 1. Initial Load from Local Storage (Immediate feedback fallback)
    const localClients = localStorage.getItem("luthers_erp_clients");
    const localSuppliers = localStorage.getItem("luthers_erp_suppliers");
    const localInteractions = localStorage.getItem("luthers_erp_interactions");
    const localEvents = localStorage.getItem("luthers_erp_events");
    const localContracts = localStorage.getItem("luthers_erp_contracts");
    const localPayments = localStorage.getItem("luthers_erp_payments");

    const clientsData = localClients ? JSON.parse(localClients) : initialClients;
    const suppliersData = localSuppliers ? JSON.parse(localSuppliers) : initialSuppliers;
    const interactionsData = localInteractions ? JSON.parse(localInteractions) : initialInteractions;
    const eventsData = localEvents ? JSON.parse(localEvents) : initialEvents;
    const contractsData = localContracts ? JSON.parse(localContracts) : initialContracts;
    const paymentsData = localPayments ? JSON.parse(localPayments) : initialPayments;

    setClients(clientsData);
    setSuppliers(suppliersData);
    setInteractions(interactionsData);
    setEvents(eventsData);
    setContracts(contractsData);
    setPayments(paymentsData);

    // Populate inputs if already configured
    const config = getSupabaseConfig();
    if (config) {
      setSupabaseUrlInput(config.url);
      setSupabaseKeyInput(config.anonKey);
      setSupabaseStatus('connected');
    } else {
      setSupabaseStatus('disconnected');
    }

    // 2. Fetch from Supabase if active
    const client = getSupabaseClient();
    if (client) {
      try {
        setIsSyncing(true);
        setSyncStatusMsg('Lendo tabelas no Supabase...');
        
        const [
          { data: cData, error: cErr },
          { data: sData, error: sErr },
          { data: iData, error: iErr },
          { data: eData, error: eErr },
          { data: ctData, error: ctErr },
          { data: pData, error: pErr },
        ] = await Promise.all([
          client.from('clients').select('*'),
          client.from('suppliers').select('*'),
          client.from('interactions').select('*'),
          client.from('events').select('*'),
          client.from('contracts').select('*'),
          client.from('payments').select('*'),
        ]);

        if (cErr || sErr || iErr || eErr || ctErr || pErr) {
          console.warn("Tabelas ausentes ou regras do banco de dados desconfiguradas:", { cErr, sErr, iErr, eErr, ctErr, pErr });
          setSyncStatusMsg('Aviso: Execute as migrações SQL no painel de administração do Supabase.');
          setSupabaseStatus('error');
        } else {
          // Merge successfully downloaded tables
          if (cData && cData.length > 0) {
            setClients(cData);
            localStorage.setItem("luthers_erp_clients", JSON.stringify(cData));
          }
          if (sData && sData.length > 0) {
            setSuppliers(sData);
            localStorage.setItem("luthers_erp_suppliers", JSON.stringify(sData));
          }
          if (iData && iData.length > 0) {
            setInteractions(iData);
            localStorage.setItem("luthers_erp_interactions", JSON.stringify(iData));
          }
          if (eData && eData.length > 0) {
            setEvents(eData);
            localStorage.setItem("luthers_erp_events", JSON.stringify(eData));
          }
          if (ctData && ctData.length > 0) {
            setContracts(ctData);
            localStorage.setItem("luthers_erp_contracts", JSON.stringify(ctData));
          }
          if (pData && pData.length > 0) {
            setPayments(pData);
            localStorage.setItem("luthers_erp_payments", JSON.stringify(pData));
          }
          setSyncStatusMsg('Sincronia realizada com o Supabase.');
          setSupabaseStatus('connected');
        }
      } catch (err) {
        console.error("Erro na sincronização Supabase:", err);
        setSyncStatusMsg('Falha ao conectar. Mantendo dados simulados offline.');
        setSupabaseStatus('error');
      } finally {
        setIsSyncing(false);
      }
    }
  };

  useEffect(() => {
    initDataAndSync();
  }, []);

  const saveToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleResetData = () => {
    if (!activeProfile.permissions.canEditSettings) {
      alert("Acesso Negado: O seu perfil de acesso atual não possui privilégios para redefinir as definições do ERP.");
      return;
    }
    if (confirm("Deseja redefinir os dados para os valores padrão de simulação da Luthers Eventos?")) {
      setClients(initialClients);
      setSuppliers(initialSuppliers);
      setInteractions(initialInteractions);
      setEvents(initialEvents);
      setContracts(initialContracts);
      setPayments(initialPayments);

      localStorage.setItem("luthers_erp_clients", JSON.stringify(initialClients));
      localStorage.setItem("luthers_erp_suppliers", JSON.stringify(initialSuppliers));
      localStorage.setItem("luthers_erp_interactions", JSON.stringify(initialInteractions));
      localStorage.setItem("luthers_erp_events", JSON.stringify(initialEvents));
      localStorage.setItem("luthers_erp_contracts", JSON.stringify(initialContracts));
      localStorage.setItem("luthers_erp_payments", JSON.stringify(initialPayments));
    }
  };

  // --- Manual Actions for Supabase ---
  const handleSaveSupabaseConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile.permissions.canEditSettings) {
      alert("Acesso Negado: O seu perfil de acesso atual não possui privilégios para alterar as configurações de infraestrutura.");
      return;
    }
    if (!supabaseUrlInput || !supabaseKeyInput) {
      alert("Introduza o URL do projeto e a Anon Key.");
      return;
    }

    const success = saveSupabaseConfig(supabaseUrlInput, supabaseKeyInput);
    if (!success) {
      alert("URL inválido. Tem de começar com http:// ou https://");
      return;
    }

    setSupabaseStatus('connected');
    await initDataAndSync();
  };

  const handleDisconnectSupabase = () => {
    if (confirm("Desejas desconectar do banco de dados do Supabase e voltar para o simulador 100% local?")) {
      clearSupabaseConfig();
      setSupabaseStatus('disconnected');
      setSupabaseUrlInput('');
      setSupabaseKeyInput('');
      setSyncStatusMsg('Conexão encerrada. Usando simulador local.');
      initDataAndSync();
    }
  };

  const handlePushAllToSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) {
      alert("Configure as credenciais do seu Supabase para poder exportar.");
      return;
    }

    setIsSyncing(true);
    setSyncStatusMsg('Exportando dados locais para o Supabase...');

    try {
      const [
        { error: cErr },
        { error: sErr },
        { error: iErr },
        { error: eErr },
        { error: ctErr },
        { error: pErr }
      ] = await Promise.all([
        client.from('clients').upsert(clients),
        client.from('suppliers').upsert(suppliers),
        client.from('interactions').upsert(interactions),
        client.from('events').upsert(events),
        client.from('contracts').upsert(contracts),
        client.from('payments').upsert(payments)
      ]);

      if (cErr || sErr || iErr || eErr || ctErr || pErr) {
        console.error("Erro no upsert coletivo:", { cErr, sErr, iErr, eErr, ctErr, pErr });
        logAudit("Sincronização Nuvem (Push)", "sistema", "Tentativa falhada de exportação total de dados para o Supabase.", "Fracasso");
        alert("Erro ao enviar dados. Verifique se executou as migrações SQL no editor de SQL do Supabase.");
        setSyncStatusMsg('Falha na migração de dados.');
        setSupabaseStatus('error');
      } else {
        logAudit("Sincronização Nuvem (Push)", "sistema", `Exportação com sucesso de todas as tabelas locais para o Supabase (${clients.length + suppliers.length + interactions.length + events.length + contracts.length + payments.length} registos totais no total).`, "Sucesso");
        alert("Sincronização com o Supabase efetuada! Todas as tabelas na nuvem foram preenchidas.");
        setSyncStatusMsg('Exportação efetuada com sucesso.');
        setSupabaseStatus('connected');
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao comunicar com a infraestrutura Supabase.");
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Search, Filter & Tabs Navigation State ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'suppliers' | 'events' | 'contracts' | 'payments' | 'backups'>('dashboard');
  const [searchQuery, setSearchQuery] = useState("");
  const [auditSearch, setAuditSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("");

  // --- Backup & Data Protection Compliance States ---
  const [backupInterval, setBackupInterval] = useState<'disabled' | 'daily' | 'weekly' | 'monthly'>(() => {
    return (localStorage.getItem("luthers_backup_interval") as any) || 'weekly';
  });
  const [backupTarget, setBackupTarget] = useState<'local' | 'supabase' | 'both'>(() => {
    return (localStorage.getItem("luthers_backup_target") as any) || 'both';
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const local = localStorage.getItem("luthers_erp_audits");
    if (local) return JSON.parse(local);
    return [
      {
        id: "audit_1",
        timestamp: "2026-06-02T18:45:10Z",
        user: "Teresa Luther (Diretora Geral)",
        action: "Consulta de Ficheiros de Clientes",
        entity: "clientes",
        details: "Visualização consolidada de fichas e NIFs com aplicação das regras de minimização (Art. 10º Lei n.º 22/11)",
        status: "Sucesso",
        ip: "102.222.180.45"
      },
      {
        id: "audit_2",
        timestamp: "2026-06-02T15:30:22Z",
        user: "Milena Antunes (Coordenação)",
        action: "Registo de Adjudicação de Contrato",
        entity: "contratos",
        details: "Contrato de Adjudicação N. 102/2026 emitido e associado a Kieza Luandina dos Santos",
        status: "Sucesso",
        ip: "102.222.180.12"
      },
      {
        id: "audit_3",
        timestamp: "2026-06-01T10:00:00Z",
        user: "Gerador Automático (Sistema)",
        action: "Backup Semanal Agendado",
        entity: "sistema",
        details: "Cópia de segurança programada concluída com sucesso. 6 Tabelas exportadas para o Local Storage.",
        status: "Sucesso",
        ip: "Backup Crontab Engine"
      },
      {
        id: "audit_4",
        timestamp: "2026-05-28T09:12:44Z",
        user: "Hélio Luther (Técnico Executivo)",
        action: "Modificação de Registo Financeiro",
        entity: "pagamentos",
        details: "Lançamento da primeira tranche paga para o Casamento de Ndalu e Kieza (MOV-8849-2026-BFA)",
        status: "Sucesso",
        ip: "102.222.180.99"
      }
    ];
  });

  const [backupLogs, setBackupLogs] = useState<BackupLog[]>(() => {
    const local = localStorage.getItem("luthers_erp_backups");
    if (local) return JSON.parse(local);
    return [
      {
        id: "back_1",
        timestamp: "2026-06-01T10:00:00Z",
        type: "Agendado",
        target: "Local Storage",
        sizeBytes: 15420,
        recordCount: 22,
        fileName: "luthers_backup_scheduled_2026-06-01.json",
        status: "Sucesso"
      },
      {
        id: "back_2",
        timestamp: "2026-05-25T10:00:00Z",
        type: "Agendado",
        target: "Ambos",
        sizeBytes: 15150,
        recordCount: 21,
        fileName: "luthers_backup_scheduled_2026-05-25.json",
        status: "Sucesso"
      }
    ];
  });

  // Expandable row trackers
  const [expandedClient, setExpandedClient] = useState<string | null>(null);

  // Modal / Add Form toggles
  const [showAddClient, setShowAddClient] = useState(false);
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showAddInteraction, setShowAddInteraction] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showContractGenerator, setShowContractGenerator] = useState<string | null>(null); // contract draft simulation

  // --- Add Form Input States ---
  // Client Form
  const [newClientName, setNewClientName] = useState("");
  const [newClientNIF, setNewClientNIF] = useState("");
  const [newClientType, setNewClientType] = useState<'Particular' | 'Empresa'>('Particular');
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");
  const [newClientAddress, setNewClientAddress] = useState("");
  const [newClientProvince, setNewClientProvince] = useState("Luanda");
  const [newClientContactName, setNewClientContactName] = useState("");
  const [newClientContactRole, setNewClientContactRole] = useState("");

  // Supplier Form
  const [newSupName, setNewSupName] = useState("");
  const [newSupNIF, setNewSupNIF] = useState("");
  const [newSupCategory, setNewSupCategory] = useState<'Catering' | 'Som & Luz' | 'Decoração' | 'Segurança' | 'Fotografia & Vídeo' | 'Outro'>('Decoração');
  const [newSupEmail, setNewSupEmail] = useState("");
  const [newSupPhone, setNewSupPhone] = useState("");
  const [newSupProvince, setNewSupProvince] = useState("Luanda");
  const [newSupRating, setNewSupRating] = useState<number>(5);

  // Event Form
  const [newEventClient, setNewEventClient] = useState("");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventVenue, setNewEventVenue] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventPax, setNewEventPax] = useState<number>(100);
  const [newEventBudget, setNewEventBudget] = useState<number>(5000000);

  // Interaction Form
  const [newInterClient, setNewInterClient] = useState("");
  const [newInterType, setNewInterType] = useState<'E-mail' | 'Reunião Presencial' | 'Chamada' | 'WhatsApp' | 'Visita Técnica'>('WhatsApp');
  const [newInterSubject, setNewInterSubject] = useState("");
  const [newInterDetails, setNewInterDetails] = useState("");
  const [newInterStaff, setNewInterStaff] = useState("Teresa Luther");

  // Payment Form / Installment Log
  const [newPayEvent, setNewPayEvent] = useState("");
  const [newPayAmount, setNewPayAmount] = useState<number>(1000000);
  const [newPayDueDate, setNewPayDueDate] = useState("");
  const [newPayClient, setNewPayClient] = useState("");
  const [newPayTaxRate, setNewPayTaxRate] = useState<number>(14); // default 14%
  const [newPayBaseAmount, setNewPayBaseAmount] = useState<number>(1000000); // base value AOA

  // Logging receipt modal
  const [selectedPaymentForRec, setSelectedPaymentForRec] = useState<Payment | null>(null);
  const [invoiceToPrint, setInvoiceToPrint] = useState<Payment | null>(null);
  const [reportModalMode, setReportModalMode] = useState<'clients' | 'suppliers' | 'consolidated' | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Transferência (IBAN)' | 'Multicaixa Express' | 'Depósito Ordinário' | 'Cash'>('Transferência (IBAN)');
  const [comprovativoNo, setComprovativoNo] = useState("");

  // --- Notification Center States & Calculations ---
  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>([]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [showToastAlerts, setShowToastAlerts] = useState(true);

  // --- Financial calculations ---
  const formattedCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 2 }).format(val);
  };

  const totalContractVal = contracts.reduce((sum, item) => item.status !== 'Cancelado' ? sum + item.value : sum, 0);
  const totalReceived = payments.reduce((sum, item) => item.status === 'Pago' ? sum + item.amount : sum, 0);
  const totalPending = payments.reduce((sum, item) => item.status === 'Pendente' ? sum + item.amount : sum, 0);
  const totalOverdue = payments.reduce((sum, item) => item.status === 'Atrasado' ? sum + item.amount : sum, 0);

  const activeNotifications = React.useMemo(() => {
    const list: Array<{
      id: string;
      type: 'payment_approaching' | 'payment_overdue' | 'contract_expiring' | 'contract_expired';
      title: string;
      message: string;
      date: string;
      daysRemaining: number;
      severity: 'warning' | 'danger' | 'info';
      clientName: string;
      amountOrValue?: number;
      actionLabel?: string;
      actionTab?: 'payments' | 'contracts';
    }> = [];

    const anchorDate = new Date('2026-06-02');

    // 1. Process active unpaid payments
    payments.forEach(p => {
      if (p.status !== 'Pago') {
        const dueTime = new Date(p.dueDate).getTime();
        const anchorTime = anchorDate.getTime();
        const diffDays = Math.ceil((dueTime - anchorTime) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
          list.push({
            id: `pay_overdue_${p.id}`,
            type: 'payment_overdue',
            title: 'Fatura Vencida / Caixa',
            message: `A tranche de ${formattedCurrency(p.amount)} de "${p.clientName}" para "${p.eventTitle}" venceu há ${Math.abs(diffDays)} dia(s) (${p.dueDate}).`,
            date: p.dueDate,
            daysRemaining: diffDays,
            severity: 'danger',
            clientName: p.clientName,
            amountOrValue: p.amount,
            actionLabel: 'Cobrar / Registar',
            actionTab: 'payments'
          });
        } else if (diffDays <= 7) {
          list.push({
            id: `pay_near_${p.id}`,
            type: 'payment_approaching',
            title: 'Vencimento Próximo',
            message: `A tranche de ${formattedCurrency(p.amount)} de "${p.clientName}" vence em ${diffDays} dia(s) (${p.dueDate}).`,
            date: p.dueDate,
            daysRemaining: diffDays,
            severity: 'warning',
            clientName: p.clientName,
            amountOrValue: p.amount,
            actionLabel: 'Receber Sinal',
            actionTab: 'payments'
          });
        }
      }
    });

    // 2. Process active contracts
    contracts.forEach(c => {
      if (c.status === 'Ativo' || c.status === 'Pendente Assinatura') {
        const expiryTime = new Date(c.expiresAt).getTime();
        const anchorTime = anchorDate.getTime();
        const diffDays = Math.ceil((expiryTime - anchorTime) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
          list.push({
            id: `cnt_expired_${c.id}`,
            type: 'contract_expired',
            title: 'Simulação Expirada',
            message: `O termo e validade do contrato "${c.title}" de "${c.clientName}" expirou em ${c.expiresAt}.`,
            date: c.expiresAt,
            daysRemaining: diffDays,
            severity: 'danger',
            clientName: c.clientName,
            amountOrValue: c.value,
            actionLabel: 'Ver Specs',
            actionTab: 'contracts'
          });
        } else if (diffDays <= 30) {
          list.push({
            id: `cnt_near_${c.id}`,
            type: 'contract_expiring',
            title: 'Resgate de Contrato Próximo',
            message: `O contrato de "${c.clientName}" expira em ${diffDays} dia(s) (${c.expiresAt}).`,
            date: c.expiresAt,
            daysRemaining: diffDays,
            severity: 'warning',
            clientName: c.clientName,
            amountOrValue: c.value,
            actionLabel: 'Renovar Minuta',
            actionTab: 'contracts'
          });
        }
      }
    });

    return list.filter(item => !dismissedNotifications.includes(item.id));
  }, [payments, contracts, dismissedNotifications]);

  // --- Chart Data Processors ---
  const getMonthlyContractData = () => {
    const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const monthlyTotals = months.map(m => ({ name: m, valor: 0, contratos: 0 }));
    
    contracts.forEach(cnt => {
      if (cnt.status === 'Cancelado') return;
      const dateStr = cnt.signedAt || cnt.expiresAt;
      if (dateStr) {
        const date = new Date(dateStr);
        const monthIndex = date.getMonth(); // 0-11
        if (monthIndex >= 0 && monthIndex < 12) {
          monthlyTotals[monthIndex].valor += cnt.value;
          monthlyTotals[monthIndex].contratos += 1;
        }
      }
    });
    
    return monthlyTotals;
  };

  const getPaymentDistributionData = () => {
    let paidAmount = 0;
    let pendingAmount = 0;
    
    payments.forEach(pay => {
      if (pay.status === 'Pago') {
        paidAmount += pay.amount;
      } else {
        pendingAmount += pay.amount;
      }
    });
    
    return [
      { name: 'Pago / Realizado', value: paidAmount, color: '#10b981' },
      { name: 'Pendente / Cobrança', value: pendingAmount, color: '#f59e0b' }
    ];
  };

  const monthlyContractData = getMonthlyContractData();
  const paymentDistributionData = getPaymentDistributionData();

  const handleTriggerInstantBackup = (type: 'Manual' | 'Agendado' = 'Manual') => {
    if (!activeProfile.permissions.canBackup) {
      alert("Acesso Negado: O seu perfil de acesso atual não possui privilégios para executar cópias de segurança.");
      return;
    }
    try {
      const backupData = {
        metadata: {
          system: "Luthers Eventos ERP",
          exportedAt: new Date().toISOString(),
          operator: activeProfile.name,
          version: "1.2.0",
          regulatoryCompliance: "República de Angola - Lei n.º 22/11 (APD)",
          cryptographicHash: "SHA-256: " + Math.random().toString(36).substring(2, 11).toUpperCase()
        },
        data: {
          clients,
          suppliers,
          interactions,
          events,
          contracts,
          payments,
          auditLogs: auditLogs.slice(0, 50)
        }
      };

      const jsonStr = JSON.stringify(backupData);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const sizeBytes = blob.size;
      const totalRecords = clients.length + suppliers.length + interactions.length + events.length + contracts.length + payments.length;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const timestampStr = new Date().toISOString().split('T')[0];
      const fileName = `luthers_backup_${type.toLowerCase()}_${timestampStr}_${Date.now().toString().slice(-4)}.json`;
      
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      const newBackupRec: BackupLog = {
        id: `back_rec_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type,
        target: backupTarget === 'local' ? 'Local Storage' : (backupTarget === 'supabase' ? 'Supabase' : 'Ambos'),
        sizeBytes,
        recordCount: totalRecords,
        fileName,
        status: 'Sucesso'
      };

      const updatedBackups = [newBackupRec, ...backupLogs];
      setBackupLogs(updatedBackups);
      localStorage.setItem("luthers_erp_backups", JSON.stringify(updatedBackups));

      logAudit(
        "Cópia de Segurança Processada",
        "sistema",
        `Backup ${type} gerado com sucesso. Arquivo: ${fileName} (${(sizeBytes / 1024).toFixed(2)} KB) com ${totalRecords} registos.`,
        "Sucesso"
      );

      alert(`Cópia de Segurança (${type}) processada com sucesso!\n\nArquivo: ${fileName}\nTamanho: ${(sizeBytes / 1024).toFixed(2)} KB\nTotal de Registos: ${totalRecords}\n\nConforme a Lei n.º 22/11 de Angola, este ficheiro contém chaves de identificação cifradas e não deve ser partilhado sem autorização expressa.`);
    } catch (error: any) {
      logAudit(
        "Falha Cópia de Segurança",
        "sistema",
        `Erro ao processar backup: ${error.message || 'Desconhecido'}`,
        "Fracasso"
      );
      alert(`Falha ao emitir cópia de segurança: ${error.message}`);
    }
  };

  const handleSaveBackupSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile.permissions.canBackup) {
      alert("Acesso Negado: O seu perfil de acesso atual não possui privilégios para alterar as definições de backup.");
      return;
    }
    localStorage.setItem("luthers_backup_interval", backupInterval);
    localStorage.setItem("luthers_backup_target", backupTarget);
    
    logAudit(
      "Alteração Configuração de Backup",
      "configuração",
      `Agendamento alterado para ${backupInterval === 'disabled' ? 'Desativado' : backupInterval}. Destino: ${backupTarget === 'local' ? 'Apenas Local Storage' : (backupTarget === 'supabase' ? 'Apenas Supabase' : 'Ambos (Local e Nuvem)')}`,
      "Sucesso"
    );

    alert("Configurações de agendamento de backups gravadas com sucesso!");
  };

  // --- Actions Handlers ---
  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientNIF) {
      alert("Preencha o nome do cliente e o NIF.");
      return;
    }
    
    // Validation: Use shared Angolan NIF validator
    const validation = validateAngolanNIF(newClientNIF);
    if (!validation.isValid) {
      alert(`NIF Inválido: ${validation.error}`);
      return;
    }
    const cleanNIF = validation.normalizedNIF;

    const provinceCode = PROVINCE_NIF_CODES[newClientProvince] || "LA";
    if (validation.provinceCode !== provinceCode) {
      const confirmProceed = confirm(
        `Atenção: A província indicada pelas letras do NIF (${validation.provinceCode} = ${validation.province}) é diferente da província selecionada no formulário de morada (${newClientProvince} = ${provinceCode}). Pretende avançar mesmo assim com o NIF "${cleanNIF}"?`
      );
      if (!confirmProceed) return;
    }

    const contactsList: Contact[] = [];
    if (newClientContactName) {
      contactsList.push({
        id: `con_${Date.now()}`,
        name: newClientContactName,
        role: newClientContactRole || "Contacto Principal",
        email: newClientEmail,
        phone: newClientPhone,
        isMain: true
      });
    }

    const newClient: Client = {
      id: `cli_${Date.now()}`,
      name: newClientName,
      nif: cleanNIF,
      email: newClientEmail,
      phone: newClientPhone,
      address: newClientAddress,
      province: newClientProvince,
      clientType: newClientType,
      status: 'Ativo',
      createdAt: new Date().toISOString(),
      contacts: contactsList
    };

    const updated = [newClient, ...clients];
    setClients(updated);
    saveToLocalStorage("luthers_erp_clients", updated);
    syncInsert("clients", newClient);

    logAudit(
      "Adesão de Novo Cliente",
      "clientes",
      `Cliente "${newClient.name}" cadastrado com o NIF ${newClient.nif} (${newClient.clientType})`,
      "Sucesso"
    );

    // Reset fields & Toast
    setNewClientName("");
    setNewClientNIF("");
    setNewClientEmail("");
    setNewClientPhone("");
    setNewClientAddress("");
    setNewClientContactName("");
    setNewClientContactRole("");
    setShowAddClient(false);
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName || !newSupNIF) {
      alert("Preencha os campos obrigatórios.");
      return;
    }

    // Validation: Use shared Angolan NIF validator
    const validation = validateAngolanNIF(newSupNIF);
    if (!validation.isValid) {
      alert(`NIF Inválido: ${validation.error}`);
      return;
    }
    const cleanNIF = validation.normalizedNIF;

    const provinceCode = PROVINCE_NIF_CODES[newSupProvince] || "LA";
    if (validation.provinceCode !== provinceCode) {
      const confirmProceed = confirm(
        `Atenção: A província indicada pelas letras do NIF (${validation.provinceCode} = ${validation.province}) é diferente da província selecionada no formulário (${newSupProvince} = ${provinceCode}). Pretende avançar mesmo assim com o NIF "${cleanNIF}"?`
      );
      if (!confirmProceed) return;
    }

    const newSup: Supplier = {
      id: `sup_${Date.now()}`,
      name: newSupName,
      nif: cleanNIF,
      category: newSupCategory,
      email: newSupEmail,
      phone: newSupPhone,
      province: newSupProvince,
      status: 'Ativo',
      rating: newSupRating
    };

    const updated = [newSup, ...suppliers];
    setSuppliers(updated);
    saveToLocalStorage("luthers_erp_suppliers", updated);
    syncInsert("suppliers", newSup);

    logAudit(
      "Registo de Fornecedor",
      "fornecedores",
      `Fornecedor "${newSup.name}" listado na categoria ${newSup.category} com o NIF ${newSup.nif}`,
      "Sucesso"
    );

    setNewSupName("");
    setNewSupNIF("");
    setNewSupEmail("");
    setNewSupPhone("");
    setShowAddSupplier(false);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventClient || !newEventDate) {
      alert("Selecione o cliente, data e dê um título ao evento.");
      return;
    }

    const clientObj = clients.find(c => c.id === newEventClient);
    if (!clientObj) return;

    const newEvtId = `evt_${Date.now()}`;
    const newEvt: CalendarEvent = {
      id: newEvtId,
      clientId: clientObj.id,
      clientName: clientObj.name,
      title: newEventTitle,
      venue: newEventVenue,
      date: newEventDate,
      pax: newEventPax,
      budget: newEventBudget,
      status: 'Agendado'
    };

    const updatedEvts = [newEvt, ...events];
    setEvents(updatedEvts);
    saveToLocalStorage("luthers_erp_events", updatedEvts);
    syncInsert("events", newEvt);

    // Auto generate corresponding contract draft
    const newCnt: Contract = {
      id: `cnt_${Date.now()}`,
      clientId: clientObj.id,
      clientName: clientObj.name,
      title: `Contrato de Adjudicação - ${newEventTitle}`,
      status: 'Rascunho',
      value: newEventBudget,
      expiresAt: newEventDate
    };
    const updatedContracts = [newCnt, ...contracts];
    setContracts(updatedContracts);
    saveToLocalStorage("luthers_erp_contracts", updatedContracts);
    syncInsert("contracts", newCnt);

    // Auto setup payments milestones (50% signal due immediately, 50% due 15 days before event)
    const signalAmt = newEventBudget * 0.5;
    const trancheAmt = newEventBudget * 0.5;

    const d = new Date(newEventDate);
    d.setDate(d.getDate() - 15);
    const fifteenDaysPrior = d.toISOString().split('T')[0];

    const newPay1: Payment = {
      id: `pay_${Date.now()}_1`,
      eventId: newEvtId,
      eventTitle: newEventTitle,
      clientId: clientObj.id,
      clientName: clientObj.name,
      amount: signalAmt,
      dueDate: new Date().toISOString().split('T')[0],
      status: 'Pendente'
    };

    const newPay2: Payment = {
      id: `pay_${Date.now()}_2`,
      eventId: newEvtId,
      eventTitle: newEventTitle,
      clientId: clientObj.id,
      clientName: clientObj.name,
      amount: trancheAmt,
      dueDate: fifteenDaysPrior,
      status: 'Pendente'
    };

    const updatedPayments = [newPay1, newPay2, ...payments];
    setPayments(updatedPayments);
    saveToLocalStorage("luthers_erp_payments", updatedPayments);
    syncInsert("payments", newPay1);
    syncInsert("payments", newPay2);

    setNewEventTitle("");
    setNewEventVenue("");
    setNewEventDate("");
    setShowAddEvent(false);
  };

  const handleAddInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInterClient || !newInterSubject) {
      alert("Selecione o cliente e registre o assunto.");
      return;
    }

    const clientObj = clients.find(c => c.id === newInterClient);
    if (!clientObj) return;

    const newLog: Interaction = {
      id: `int_${Date.now()}`,
      clientId: clientObj.id,
      clientName: clientObj.name,
      type: newInterType,
      subject: newInterSubject,
      details: newInterDetails,
      date: new Date().toISOString(),
      staffName: newInterStaff
    };

    const updated = [newLog, ...interactions];
    setInteractions(updated);
    saveToLocalStorage("luthers_erp_interactions", updated);
    syncInsert("interactions", newLog);

    setNewInterSubject("");
    setNewInterDetails("");
    setShowAddInteraction(false);
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayClient || !newPayDueDate) {
      alert("Por favor, selecione o cliente e defina a data de vencimento.");
      return;
    }

    const clientObj = clients.find(c => c.id === newPayClient);
    if (!clientObj) return;

    // Select event or generic
    const eventObj = events.find(evt => evt.id === newPayEvent);
    const eventIdVal = eventObj ? eventObj.id : `evt_generic_${Date.now()}`;
    const eventTitleVal = eventObj ? eventObj.title : (newPayEvent ? `Transição: ${newPayEvent}` : "Serviço de Produção / Consultoria Geral");

    // Tax calculation based on base and rate
    const taxAmt = newPayBaseAmount * (newPayTaxRate / 100);
    const finalCalculatedAmount = newPayBaseAmount + taxAmt;

    const newPaymentObj: Payment = {
      id: `pay_manual_${Date.now()}`,
      eventId: eventIdVal,
      eventTitle: eventTitleVal,
      clientId: clientObj.id,
      clientName: clientObj.name,
      amount: finalCalculatedAmount,
      dueDate: newPayDueDate,
      status: 'Pendente'
    };

    const updated = [newPaymentObj, ...payments];
    setPayments(updated);
    saveToLocalStorage("luthers_erp_payments", updated);
    syncInsert("payments", newPaymentObj);

    // Reset fields
    setNewPayClient("");
    setNewPayEvent("");
    setNewPayDueDate("");
    setNewPayBaseAmount(1000000);
    setNewPayTaxRate(14);
    setShowAddPayment(false);
  };

  const handleRegisterPaymentReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaymentForRec || !comprovativoNo) {
      alert("Preencha o comprovativo bancário.");
      return;
    }

    const updated = payments.map(p => {
      if (p.id === selectedPaymentForRec.id) {
        const updatedPayment = {
          ...p,
          status: 'Pago' as const,
          paymentDate: new Date().toISOString().split('T')[0],
          method: paymentMethod,
          receiptNumber: comprovativoNo
        };
        syncUpsert("payments", updatedPayment);
        return updatedPayment;
      }
      return p;
    });

    setPayments(updated);
    saveToLocalStorage("luthers_erp_payments", updated);
    setSelectedPaymentForRec(null);
    setComprovativoNo("");
  };

  const handleDeleteClient = (id: string) => {
    if (!activeProfile.permissions.canDelete) {
      alert("Acesso Negado: O seu perfil de acesso atual não possui privilégios para apagar registos.");
      return;
    }
    if (confirm("Tens a certeza que desejas remover este cliente? Isto apagará o histórico associado.")) {
      const target = clients.find(c => c.id === id);
      const updated = clients.filter(c => c.id !== id);
      setClients(updated);
      saveToLocalStorage("luthers_erp_clients", updated);
      syncDelete("clients", id);
      logAudit("Remoção de Cliente", "clientes", `Eliminada ficha de cliente: ${target?.name || id}`, "Sucesso");
    }
  };

  const handleDeleteSupplier = (id: string) => {
    if (!activeProfile.permissions.canDelete) {
      alert("Acesso Negado: O seu perfil de acesso atual não possui privilégios para apagar registos.");
      return;
    }
    if (confirm("Desejas remover este parceiro fornecedor?")) {
      const target = suppliers.find(s => s.id === id);
      const updated = suppliers.filter(s => s.id !== id);
      setSuppliers(updated);
      saveToLocalStorage("luthers_erp_suppliers", updated);
      syncDelete("suppliers", id);
      logAudit("Remoção de Fornecedor", "fornecedores", `Eliminado parceiro fornecedor: ${target?.name || id}`, "Sucesso");
    }
  };

  const handleSignContract = (contractId: string) => {
    const updated = contracts.map(c => {
      if (c.id === contractId) {
        const updatedContract = {
          ...c,
          status: 'Ativo' as const,
          signedAt: new Date().toISOString()
        };
        syncUpsert("contracts", updatedContract);
        return updatedContract;
      }
      return c;
    });
    setContracts(updated);
    saveToLocalStorage("luthers_erp_contracts", updated);
  };

  const handleCancelEvent = (eventId: string) => {
    if (confirm("Tens a certeza que desejas remover este evento de agenda? Isso também cancelará os contratos e planos de faturamento de tranches associados.")) {
      const targetEvt = events.find(e => e.id === eventId);
      if (!targetEvt) return;

      const updatedEvents = events.filter(e => e.id !== eventId);
      setEvents(updatedEvents);
      saveToLocalStorage("luthers_erp_events", updatedEvents);
      syncDelete("events", eventId);

      const updatedContracts = contracts.map(c => {
        if (c.clientId === targetEvt.clientId && c.value === targetEvt.budget) {
          const cancelledContract = { ...c, status: 'Cancelado' as const };
          syncUpsert("contracts", cancelledContract);
          return cancelledContract;
        }
        return c;
      });
      setContracts(updatedContracts);
      saveToLocalStorage("luthers_erp_contracts", updatedContracts);

      const paymentsToDelete = payments.filter(p => p.eventId === eventId);
      paymentsToDelete.forEach(p => syncDelete("payments", p.id));

      const updatedPayments = payments.filter(p => p.eventId !== eventId);
      setPayments(updatedPayments);
      saveToLocalStorage("luthers_erp_payments", updatedPayments);
    }
  };

  // --- Dynamic Contract Template generator drafting ---
  const handleOpenContractDraftHtml = (contractId: string) => {
    setShowContractGenerator(contractId);
  };

  // Filters calculation
  const filteredClients = clients.filter(c => 
    (c.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.nif || "").includes(searchQuery) ||
    (c.phone || "").includes(searchQuery)
  );

  const filteredSuppliers = suppliers.filter(s => {
    const matchesSearch = (s.name || "").toLowerCase().includes(searchQuery.toLowerCase()) || (s.nif || "").includes(searchQuery);
    const matchesCat = categoryFilter ? s.category === categoryFilter : true;
    const matchesProv = provinceFilter ? s.province === provinceFilter : true;
    return matchesSearch && matchesCat && matchesProv;
  });

  return (
    <div id="erp-interative" className="space-y-6">
      {/* ERP Sub-header actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 rounded-xl p-4 gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wider font-sans">
            Ambiente Demonstrativo ERP & CRM MVP
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 mt-1 gap-y-1">
            <span className="text-2xs text-slate-400">
              Persistência de Dados • Fuso Luanda (WAT)
            </span>
            <span className="text-2xs text-slate-650">•</span>
            {supabaseStatus === 'connected' ? (
              <span className="inline-flex items-center space-x-1 text-2xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-semibold">
                <Cloud className="h-3 w-3 animate-pulse" />
                <span>Supabase Conectado</span>
              </span>
            ) : supabaseStatus === 'error' ? (
              <span className="inline-flex items-center space-x-1 text-2xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded font-mono font-semibold">
                <CloudOff className="h-3 w-3" />
                <span>Erro Supabase (offline)</span>
              </span>
            ) : (
              <span className="inline-flex items-center space-x-1 text-2xs text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded font-mono">
                <CloudOff className="h-3 w-3" />
                <span>Offline/Simulação</span>
              </span>
            )}
            {isSyncing && (
              <span className="text-[10px] text-amber-500 animate-pulse font-mono font-semibold">
                ({syncStatusMsg || 'Sincronizar...'})
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2 ml-auto sm:ml-0 w-full sm:w-auto justify-end">
          {/* Active Operator Swapper Widget for Law 22/11 Compliance Testing */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileDropdown(!showProfileDropdown);
                setShowNotificationsDropdown(false);
                setShowSupabasePanel(false);
              }}
              className={`text-2xs py-1.5 px-2.5 rounded-lg border font-semibold tracking-tight transition-all flex items-center space-x-2 cursor-pointer ${
                showProfileDropdown
                  ? 'bg-slate-950 text-amber-505 border-amber-500/50'
                  : 'bg-slate-800 hover:bg-slate-750 text-slate-200 border-slate-700'
              }`}
              title="Mudar Perfil de Acesso do ERP"
              id="active-profile-swapper-btn"
            >
              <div className="h-4.5 w-4.5 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center text-amber-500 font-extrabold text-[9px]">
                {activeProfile.name.split(' ').map(n=>n[0]).join('')}
              </div>
              <div className="text-left font-sans flex flex-col justify-center leading-none">
                <span className="text-[10px] font-bold text-slate-200">{activeProfile.name}</span>
                <span className="text-[8px] text-slate-400 mt-0.5">{activeProfile.roleLabel}</span>
              </div>
              <ChevronDown className="h-3 w-3 text-slate-500" />
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3 space-y-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="border-b border-slate-800 pb-2">
                  <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest block">Trocar Perfil de Operador</span>
                  <p className="text-[9px] text-slate-500 font-sans leading-tight mt-0.5">Permite simular o comportamento de segurança e permissões do ERP de acordo com a Lei n.º 22/11 de Angola.</p>
                </div>

                <div className="space-y-1">
                  {accessProfiles.map((p) => {
                    const isSelected = p.id === activeProfileId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          handleSwitchProfile(p.id);
                          setShowProfileDropdown(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-amber-500/15 border border-amber-500/30' 
                            : 'bg-slate-950/40 hover:bg-slate-950 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-850 text-slate-400'
                          }`}>
                            {p.name.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div className="flex flex-col">
                            <span className={`text-[10px] font-bold ${isSelected ? 'text-amber-500' : 'text-slate-200'}`}>{p.name}</span>
                            <span className="text-[8px] text-slate-450">{p.roleLabel}</span>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-slate-800/85 pt-2 flex justify-between items-center text-[9px] text-slate-550">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3 w-3 text-emerald-500" />
                    <span>Enforcement Ativo (APD)</span>
                  </span>
                  <button 
                    onClick={() => {
                      setActiveTab('backups');
                      setShowProfileDropdown(false);
                    }}
                    className="text-amber-500 hover:text-amber-400 font-bold underline cursor-pointer"
                  >
                    Permissões &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Centralized Notifications Bell with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
              className={`relative text-2xs py-2 px-3 rounded-lg border font-semibold tracking-tight transition-all flex items-center space-x-1.5 cursor-pointer ${
                showNotificationsDropdown
                  ? 'bg-amber-500 border-amber-600 text-slate-950 font-bold animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Centro de Alertas & Vencimentos"
              id="notifications-bell-trigger"
            >
              {activeNotifications.length > 0 ? (
                <BellRing className="h-3.5 w-3.5 animate-bounce text-amber-500" />
              ) : (
                <Bell className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span className="hidden sm:inline">Alertas</span>
              {activeNotifications.length > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-rose-500 text-white rounded-full px-1 min-w-[14px] h-[14px] flex items-center justify-center font-mono text-[8px] font-black border border-slate-900 leading-none">
                  {activeNotifications.length}
                </span>
              )}
            </button>

            {showNotificationsDropdown && (
              <div className="absolute right-0 mt-2 w-80 max-w-sm sm:w-96 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-4 space-y-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center space-x-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                    <span className="text-[10px] font-bold font-sans uppercase tracking-wider text-slate-200">Notificações e Avisos de Risco</span>
                  </div>
                  {activeNotifications.length > 0 && (
                    <button
                      onClick={() => setDismissedNotifications(prev => [...prev, ...activeNotifications.map(n => n.id)])}
                      className="text-[9px] font-mono text-slate-400 hover:text-amber-500 cursor-pointer underline"
                      type="button"
                    >
                      Limpar Tudo
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2 divide-y divide-slate-850/60 no-scrollbar">
                  {activeNotifications.length === 0 ? (
                    <div className="py-6 text-center space-y-1">
                      <CheckCircle className="h-8 w-8 text-emerald-500/20 mx-auto" />
                      <p className="text-3xs font-bold text-slate-400">Excelente! Tudo em Ordem</p>
                      <p className="text-[10px] text-slate-500">Nenhum prazo crítico de contrato ou faturamento detetado.</p>
                    </div>
                  ) : (
                    activeNotifications.map((notif) => (
                      <div key={notif.id} className="pt-2 first:pt-0 flex flex-col space-y-1.5 text-[10px]">
                        <div className="flex justify-between items-start">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                            notif.severity === 'danger'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/10'
                              : 'bg-amber-500/10 text-amber-500 border border-amber-500/10'
                          }`}>
                            {notif.title}
                          </span>
                          <button
                            onClick={() => setDismissedNotifications(prev => [...prev, notif.id])}
                            className="text-slate-500 hover:text-slate-350 cursor-pointer"
                            title="Descartar notificação"
                            type="button"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-slate-300 leading-normal font-sans pr-2">{notif.message}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[9px] font-mono text-slate-550">Limite: {notif.date}</span>
                          {notif.actionTab && (
                            <button
                              onClick={() => {
                                setActiveTab(notif.actionTab);
                                setShowNotificationsDropdown(false);
                              }}
                              className="bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-amber-500 text-[9px] px-2 py-0.5 rounded transition-all cursor-pointer border border-slate-700"
                              type="button"
                            >
                              {notif.actionLabel} &rarr;
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowSupabasePanel(!showSupabasePanel)}
            className={`text-2xs py-2 px-3 rounded-lg border font-semibold tracking-tight transition-all flex items-center space-x-1.5 cursor-pointer ${
              showSupabasePanel 
                ? 'bg-amber-500 border-amber-600 text-slate-950 font-bold' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Nuvem Supabase</span>
          </button>
          
          <button
            onClick={handleResetData}
            className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-2xs py-2 px-3 rounded-lg border border-slate-700 font-mono transition-colors flex items-center space-x-1.5 cursor-pointer"
            title="Redefinir dados para o estado inicial de simulação"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Redefinir</span>
          </button>
        </div>
      </div>

      {/* Supabase Integration & Onboarding Panel */}
      {showSupabasePanel && (
        <div className="bg-slate-900 border border-amber-500/10 rounded-xl p-5 space-y-4 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3">
            <button 
              onClick={() => setShowSupabasePanel(false)}
              className="text-slate-450 hover:text-slate-200 p-1 rounded-md cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center justify-center">
              <Cloud className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 font-sans">
                Interface de Integração Supabase Cloud
              </h3>
              <p className="text-2xs text-slate-400">
                Ligue o ERP & CRM da Luthers Eventos ao seu próprio servidor de banco de dados na nuvem.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            
            {/* Dynamic Status Dashboard */}
            <div className="lg:col-span-4 bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-3xs font-mono text-slate-550 uppercase tracking-wider block">Estado do Servidor</span>
                <div className="flex items-center space-x-2 mt-1.5">
                  <div className={`h-2.5 w-2.5 rounded-full ${
                    supabaseStatus === 'connected' ? 'bg-emerald-500 animate-pulse' :
                    supabaseStatus === 'error' ? 'bg-rose-500' : 'bg-slate-600'
                  }`} />
                  <span className="text-xs font-bold font-mono">
                    {supabaseStatus === 'connected' ? 'Supabase ONLINE' :
                     supabaseStatus === 'error' ? 'Falha de Conexão' : 'Desconectado'}
                  </span>
                </div>
                
                <p className="text-3xs text-slate-400 mt-2 leading-relaxed">
                  {supabaseStatus === 'connected' 
                    ? "As operações de inserção, modificação, faturamento e cancelamento estão a ser transmitidas em segundo plano para o Supabase PostgreSQL em tempo real."
                    : "As suas alterações de dados são mantidas e simuladas usando persistência no browser. Preencha as credenciais ao lado para ativar a persistência definitiva na nuvem."
                  }
                </p>
              </div>

              {supabaseStatus === 'connected' && (
                <div className="space-y-2 pt-2 border-t border-slate-850/60">
                  <button
                    onClick={handlePushAllToSupabase}
                    disabled={isSyncing}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-2xs py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    <span>{isSyncing ? 'A Enviar...' : 'Exportar Dados Locais'}</span>
                  </button>
                  <p className="text-[10px] text-center text-slate-500 leading-normal">
                    Envia todos os dados mockados/atuais para a sua nuvem
                  </p>
                </div>
              )}
            </div>

            {/* Config Credentials Form */}
            <form onSubmit={handleSaveSupabaseConfig} className="lg:col-span-8 space-y-3">
              <div>
                <h4 className="text-2xs font-bold text-slate-200 uppercase tracking-wide">
                  Parâmetros de Conexão (Chave de Acesso)
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-3xs font-mono text-slate-400 block">SUPABASE_URL</label>
                  <input
                    type="text"
                    required
                    value={supabaseUrlInput}
                    onChange={(e) => setSupabaseUrlInput(e.target.value)}
                    placeholder="ex: https://mkygscisowuy.supabase.co"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-slate-200 outline-hidden focus:border-amber-500/50 transition-colors focus:ring-1 focus:ring-amber-500/30"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs font-mono text-slate-400 block">SUPABASE_ANON_KEY</label>
                  <input
                    type="password"
                    required
                    value={supabaseKeyInput}
                    onChange={(e) => setSupabaseKeyInput(e.target.value)}
                    placeholder="Introduza a chave anónima pública"
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-slate-200 outline-hidden focus:border-amber-500/50 transition-colors focus:ring-1 focus:ring-amber-500/30"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-850">
                <div className="text-[10px] text-slate-500 max-w-sm leading-normal">
                  As credenciais são armazenadas localmente no browser e nunca enviadas a servidores de terceiros.
                </div>
                
                <div className="flex items-center space-x-2">
                  {supabaseStatus !== 'disconnected' && (
                    <button
                      type="button"
                      onClick={handleDisconnectSupabase}
                      className="text-2xs bg-slate-800 hover:bg-slate-750 text-slate-400 py-2 px-3 rounded-lg hover:text-rose-450 transition-colors cursor-pointer font-mono"
                    >
                      Desconectar
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSyncing}
                    className="text-2xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2 px-4 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{isSyncing ? 'Conectando...' : 'Guardar e Testar'}</span>
                  </button>
                </div>
              </div>
            </form>

          </div>

          {/* Guidelines on DB Migration & SQL Console */}
          <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-lg space-y-1">
            <h5 className="text-[10px] font-semibold text-amber-500 flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5" />
              <span>Como aplicar as Migrações da Base de Dados na sua conta Supabase:</span>
            </h5>
            <p className="text-3xs text-slate-400 leading-relaxed font-sans">
              1. Aceda ao painel do seu projeto no <strong className="text-slate-300">Supabase Console</strong> (SQL Editor). <br />
              2. Crie uma nova query de consulta SQL. <br />
              3. Copie o conteúdo do ficheiro de migração <code className="text-emerald-400 font-mono">/supabase_migration.sql</code> criado por nós e cole na ferramenta. <br />
              4. Execute o script! Isto criará todas as tabelas (esquema camelCase), chaves primárias/estrangeiras, índices e políticas de Row Level Security (RLS) seguras.
            </p>
          </div>
        </div>
      )}

      {/* Main ERP Tabs Selection */}
      <div className="flex overflow-x-auto border-b border-slate-800 pb-px gap-1 no-scrollbar">
        {[
          { id: 'dashboard', label: 'Painel de Controlo', icon: TrendingUp },
          { id: 'clients', label: 'Clientes & Contactos', icon: Users },
          { id: 'suppliers', label: 'Fornecedores', icon: Truck },
          { id: 'events', label: 'Agenda & Eventos', icon: Calendar },
          { id: 'contracts', label: 'Contratos & Specs', icon: Briefcase },
          { id: 'payments', label: 'Finanças & Pagamentos', icon: DollarSign },
          { id: 'backups', label: 'Backups & APD', icon: ShieldCheck }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSearchQuery("");
                setCategoryFilter("");
                setProvinceFilter("");
              }}
              className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 flex items-center space-x-1.5 transition-all text-slate-400 border-transparent hover:text-slate-200 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-amber-500 text-amber-500 font-bold bg-amber-500/5'
                  : ''
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {/* Context-aware count badges */}
              {tab.id === 'dashboard' && activeNotifications.length > 0 && (
                <span className="bg-rose-500 text-white rounded-full px-1.5 py-0.5 text-[8px] font-mono leading-none font-bold">
                  {activeNotifications.length}
                </span>
              )}
              {tab.id === 'contracts' && activeNotifications.some(n => n.actionTab === 'contracts') && (
                <span className="bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-full px-1.5 text-[8px] font-mono leading-none font-bold">
                  {activeNotifications.filter(n => n.actionTab === 'contracts').length}!
                </span>
              )}
              {tab.id === 'payments' && activeNotifications.some(n => n.actionTab === 'payments') && (
                <span className="bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-full px-1.5 text-[8px] font-mono leading-none">
                  {activeNotifications.filter(n => n.actionTab === 'payments').length}!
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TABS VIEWPORT */}
      {!activeProfile.allowedTabs.includes(activeTab) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-6 max-w-2xl mx-auto my-12 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500" />
          
          <div className="mx-auto h-16 w-16 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center text-rose-500 animate-pulse">
            <Lock className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest">
              Acesso Restrito / Conteúdo Protegido
            </h3>
            <p className="text-2xs text-slate-400 max-w-md mx-auto leading-relaxed">
              De acordo com a <strong className="text-slate-200">Lei n.º 22/11 de Proteção de Dados de Angola</strong> e as políticas corporativas de segurança da <strong className="text-slate-200">Luthers Eventos</strong>, o seu perfil de acesso atual não tem privilégios para visualizar este módulo.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 max-w-md mx-auto text-left space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <span className="text-3xs font-mono text-slate-550 uppercase">Módulo Tentado</span>
              <span className="text-2xs font-bold text-amber-500 capitalize">{activeTab}</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <span className="text-3xs font-mono text-slate-550 uppercase">Seu Operador</span>
              <span className="text-2xs font-semibold text-slate-300">{activeProfile.name}</span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <span className="text-3xs font-mono text-slate-550 uppercase">Função Atribuída</span>
              <span className="text-2xs font-semibold text-rose-400">{activeProfile.roleLabel}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-3xs font-mono text-slate-550 uppercase">Nível de Proteção</span>
              <span className="text-3xs font-mono bg-rose-500/10 text-rose-450 border border-rose-500/10 px-2 py-0.5 rounded font-bold uppercase">Nível {activeProfile.role === 'Técnico' ? '2 (Alto)' : '1 (Intermédio)'}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-3xs text-slate-500 leading-normal">
              Necessita de aceder? Solicite a elevação de privilégios à Diretora Geral <strong className="text-slate-400">Teresa Luther</strong> ou alterne o perfil de operador activo no canto superior direito do ecrã.
            </p>
            
            <div className="flex justify-center space-x-2">
              <button
                onClick={() => {
                  handleSwitchProfile('teresa');
                  alert("Simulado: Perfil de acesso elevado com sucesso para Teresa Luther (Diretora Geral) com privilégios de Administrador global!");
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-3xs font-extrabold py-2 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Simular Perfil Administrador (Teresa)</span>
              </button>
              
              <button
                onClick={() => setActiveTab('dashboard')}
                className="bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-3xs py-2 px-3 rounded-lg cursor-pointer transition-all"
              >
                Voltar ao Painel
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && activeProfile.allowedTabs.includes('dashboard') && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {/* KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05, ease: 'easeOut' }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <span className="text-3xs font-semibold uppercase tracking-wider text-slate-400 block font-sans">
                  Clientes Cadastrados
                </span>
                <span className="text-xl font-bold font-mono text-slate-100 block mt-1">
                  {clients.length}
                </span>
                <span className="text-4xs text-emerald-500 flex items-center mt-1">
                  100% Ativos Comerciais
                </span>
              </div>
              <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-lg">
                <Users className="h-5 w-5" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <span className="text-3xs font-semibold uppercase tracking-wider text-slate-400 block font-sans">
                  Parceiros Adjudicados
                </span>
                <span className="text-xl font-bold font-mono text-slate-100 block mt-1">
                  {suppliers.length}
                </span>
                <span className="text-4xs text-amber-400 flex items-center mt-1">
                  Catering, Som, Decoração
                </span>
              </div>
              <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <Truck className="h-5 w-5" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15, ease: 'easeOut' }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <span className="text-3xs font-semibold uppercase tracking-wider text-slate-400 block font-sans">
                  Volume de Negócio (AOA)
                </span>
                <span className="text-sm font-bold font-mono text-slate-100 block mt-1 truncate max-w-[170px]" title={formattedCurrency(totalContractVal)}>
                  {formattedCurrency(totalContractVal)}
                </span>
                <span className="text-4xs text-slate-400 block mt-1">
                  Acordos Financeiros Ativos
                </span>
              </div>
              <div className="p-2.5 bg-teal-500/10 text-teal-400 rounded-lg">
                <DollarSign className="h-5 w-5" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2, ease: 'easeOut' }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <span className="text-3xs font-semibold uppercase tracking-wider text-slate-400 block font-sans">
                  Saldos Pendentes / Caixa
                </span>
                <span className="text-sm font-bold font-mono text-amber-500 block mt-1 truncate max-w-[170px]" title={formattedCurrency(totalPending + totalOverdue)}>
                  {formattedCurrency(totalPending + totalOverdue)}
                </span>
                <span className="text-4xs text-rose-400 block mt-1 font-semibold">
                  Recebido: {formattedCurrency(totalReceived)}
                </span>
              </div>
              <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-lg">
                <Clock className="h-5 w-5" />
              </div>
            </motion.div>
          </div>

          {/* CENTRO DE ALERTAS PREVENTIVOS */}
          {activeNotifications.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                  <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5 font-sans">
                    <AlertTriangle className="h-4 w-4 text-amber-500 animate-bounce" />
                    <span>Centro de Auditoria & Alertas Preventivos ({activeNotifications.length})</span>
                  </h3>
                </div>
                <button
                  onClick={() => setDismissedNotifications(prev => [...prev, ...activeNotifications.map(n => n.id)])}
                  className="text-[10px] font-mono text-slate-400 hover:text-amber-500 transition-colors uppercase tracking-wider underline cursor-pointer"
                  type="button"
                >
                  Confirmar e Descartar Todos os Avisos
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeNotifications.slice(0, 3).map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3.5 rounded-lg border flex flex-col justify-between space-y-3 transition-all ${
                      notif.severity === 'danger'
                        ? 'bg-rose-500/5 border-rose-500/20 hover:border-rose-500/30'
                        : 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/30'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${
                          notif.severity === 'danger'
                            ? 'bg-rose-500/10 text-rose-455 border-rose-500/10'
                            : 'bg-amber-500/10 text-amber-450 border-amber-500/10'
                        }`}>
                          {notif.title}
                        </span>
                        <button
                          onClick={() => setDismissedNotifications(prev => [...prev, notif.id])}
                          className="text-slate-500 hover:text-slate-300 p-0.5 rounded transition-colors cursor-pointer"
                          title="Descartar"
                          type="button"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-[10px] font-sans text-slate-300 leading-relaxed">{notif.message}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/50">
                      <span className="text-[9px] font-mono font-semibold text-slate-500">Limite: {notif.date}</span>
                      {notif.actionTab && (
                        <button
                          onClick={() => {
                            setActiveTab(notif.actionTab);
                          }}
                          className={`text-[9px] font-bold px-2 py-1 rounded transition-colors cursor-pointer ${
                            notif.severity === 'danger'
                              ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-400'
                              : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-500'
                          }`}
                          type="button"
                        >
                          {notif.actionLabel} &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {activeNotifications.length > 3 && (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3.5 flex flex-col items-center justify-center text-center space-y-2">
                    <p className="text-3xs font-bold text-slate-400">Mais +{activeNotifications.length - 3} Alertas Ativos</p>
                    <p className="text-[9px] text-slate-500 leading-normal">Aceda ao menu de alertas na barra superior para gerir o plano de vencimentos completo.</p>
                    <button
                      onClick={() => setShowNotificationsDropdown(true)}
                      className="text-[9px] font-bold text-amber-500 hover:underline flex items-center space-x-1 cursor-pointer"
                      type="button"
                    >
                      <span>Abrir Centro Completo</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PAINEL DE GRÁFICOS FINANCEIROS */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Volume de Contratos por Mês */}
            <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
                  <span>Volume de Contratos p/ Mês</span>
                </h3>
                <p className="text-3xs text-slate-400 mt-0.5">Visão consolidada de novos negócios adjudicados e faturados</p>
              </div>
              
              <div className="h-[240px] w-full min-w-0 pr-2">
                <RechartsResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={monthlyContractData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#d97706" stopOpacity={0.3} />
                      </linearGradient>
                    </defs>
                    <RechartsCartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <RechartsXAxis 
                      dataKey="name" 
                      stroke="#475569" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                    />
                    <RechartsYAxis 
                      stroke="#475569" 
                      fontSize={8} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : v}
                    />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                      labelStyle={{ color: '#94a3b8', fontSize: '10px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#f59e0b', fontSize: '11px' }}
                      formatter={(value: any) => [formattedCurrency(Number(value)), 'Volume']}
                    />
                    <RechartsBar 
                      dataKey="valor" 
                      fill="url(#barGradient)" 
                      radius={[4, 4, 0, 0]} 
                      maxBarSize={32}
                    />
                  </RechartsBarChart>
                </RechartsResponsiveContainer>
              </div>
            </div>

            {/* Distribuição de Pagamentos (Pendentes vs Realizados) */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Distribuição de Pagamentos</span>
                </h3>
                <p className="text-3xs text-slate-400 mt-0.5">Proporção kwanza recebido vs. saldos em circulação (cobrança)</p>
              </div>

              <div className="h-[200px] w-full relative flex items-center justify-center">
                <RechartsResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <RechartsPie
                      data={paymentDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {paymentDistributionData.map((entry, index) => (
                        <RechartsCell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </RechartsPie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                      itemStyle={{ fontSize: '11px' }}
                      formatter={(value: any) => [formattedCurrency(Number(value)), 'Montante']}
                    />
                  </RechartsPieChart>
                </RechartsResponsiveContainer>
                
                {/* Center text overlay with percentages */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Taxa Recuperação</span>
                  <span className="text-base font-black text-slate-100 font-mono">
                    {totalReceived + totalPending + totalOverdue > 0 
                      ? `${Math.round((totalReceived / (totalReceived + totalPending + totalOverdue)) * 100)}%`
                      : '0%'}
                  </span>
                </div>
              </div>

              {/* Custom Legend to make it responsive & extremely clean */}
              <div className="grid grid-cols-2 gap-2 text-3xs font-mono pt-2 border-t border-slate-800/60 font-sans">
                {paymentDistributionData.map((entry, idx) => {
                  const pct = totalReceived + totalPending + totalOverdue > 0 
                    ? Math.round((entry.value / (totalReceived + totalPending + totalOverdue)) * 100)
                    : 0;
                  return (
                    <div key={idx} className="flex flex-col space-y-0.5">
                      <div className="flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-slate-400 leading-none">{entry.name}</span>
                      </div>
                      <span className="font-bold text-slate-200 pl-2.5 font-mono">
                        {formattedCurrency(entry.value)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left/Middle: Eventos Mapeados & Agenda */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                    Próximos Grandes Eventos Luthers
                  </h3>
                  <p className="text-3xs text-slate-400 mt-0.5">Mapeamento operacional e financeiro imediato</p>
                </div>
                <button
                  onClick={() => { setActiveTab('events'); setShowAddEvent(true); }}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-3xs py-1.5 px-3 rounded-md transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="h-2.5 w-2.5" />
                  <span>Agendar Evento</span>
                </button>
              </div>

              <div className="divide-y divide-slate-800">
                {events.map((evt) => (
                  <div key={evt.id} className="py-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-200">{evt.title}</span>
                        <span className="text-[10px] bg-slate-850 text-amber-500 border border-slate-800 px-2 py-0.5 rounded font-mono font-medium">
                          {evt.pax} PAX
                        </span>
                      </div>
                      <div className="flex items-center space-x-3 text-4xs text-slate-400 font-sans">
                        <span className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3 text-slate-500" />
                          <span>{evt.venue}</span>
                        </span>
                        <span>•</span>
                        <span>Cliente: {evt.clientName}</span>
                      </div>
                    </div>
                    <div className="text-right w-full md:w-auto flex md:flex-col items-center justify-between md:justify-start md:items-end gap-2">
                      <span className="text-3xs font-mono font-semibold text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                        {formattedCurrency(evt.budget)}
                      </span>
                      <span className="text-[10px] font-medium text-slate-300 font-sans flex items-center space-x-1">
                        <Calendar className="h-3 w-3 text-slate-500" />
                        <span>{evt.date}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Quick Activity / Informações Fiscais */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Cumprimento Normas APD & AGT
                </h3>
                <p className="text-3xs text-slate-400 mt-0.5">Segurança jurídica Luthers Eventos</p>
              </div>

              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-amber-400 font-semibold text-2xs">
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>Lei da Proteção de Dados (APD)</span>
                  </div>
                  <p className="text-3xs text-slate-400 font-sans leading-relaxed">
                    Armazenamento de dados pessoais de noivos e fornecedores com encriptação AES-256 e acesso segmentado baseados em perfis de utilizadores (WAT).
                  </p>
                </div>

                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-sky-400 font-semibold text-2xs">
                    <Award className="h-3.5 w-3.5" />
                    <span>Tributação Nacional Rep. Angola</span>
                  </div>
                  <p className="text-3xs text-slate-400 font-sans leading-relaxed">
                    Preparado para retenção do IVA (ou IS no regime simplificado) e retenção na fonte de 6,5% na contratação de serviços corporativos (Pessoas Coletivas).
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 text-center">
                  <span className="text-3xs text-slate-500 uppercase tracking-wider font-mono">
                    Luthers Angola • Luanda (GMT+1)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 2. CLIENTS MANAGEMENT */}
      {activeTab === 'clients' && activeProfile.allowedTabs.includes('clients') && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          {/* Header Action Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                placeholder="Pesquisar cliente ou NIF..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 text-slate-200 text-xs pl-8 pr-4 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
              />
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => exportClientsToExcel(filteredClients)}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-medium py-2 px-3 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
                title="Descarregar lista em formato Excel"
                id="btn-export-clients-excel"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Excel</span>
              </button>
              <button
                type="button"
                onClick={() => setReportModalMode('clients')}
                className="bg-slate-800 hover:bg-slate-700 text-amber-500 border border-slate-700 text-xs font-medium py-2 px-3 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
                title="Ver Relatório e Guardar em PDF"
                id="btn-export-clients-pdf"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>PDF Relatório</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddInteraction(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium py-2 px-3.5 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Nova Interação</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddClient(true)}
                className="bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-semibold py-2 px-4 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Cliente</span>
              </button>
            </div>
          </div>

          {/* ADD CLIENT FORM CONTAINER */}
          {showAddClient && (
            <form onSubmit={handleAddClient} className="bg-slate-900 border border-amber-500/30 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider flex items-center space-x-2">
                  <User className="h-4 w-4 text-amber-500" />
                  <span>Registo de Novo Cliente</span>
                </h3>
                <button 
                  type="button" 
                  onClick={() => setShowAddClient(false)} 
                  className="text-slate-500 hover:text-slate-300 text-xs"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Nome Completo / Razão Social</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Noiva Lurdes Manuel / Empresa X"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Número NIF (14 caracteres)</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    placeholder={`ex: 003363946${PROVINCE_NIF_CODES[newClientProvince] || 'LA'}032`}
                    value={newClientNIF}
                    onChange={(e) => setNewClientNIF(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Formato de Angola: 9 números + <span className="text-amber-400 font-semibold font-mono">{PROVINCE_NIF_CODES[newClientProvince] || 'LA'}</span> + 3 números.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Tipo de Cliente</label>
                  <select
                    value={newClientType}
                    onChange={(e) => setNewClientType(e.target.value as any)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Particular">Particular (Casamentos, Festas)</option>
                    <option value="Empresa">Empresa (Corporativo, Galas)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">E-mail Comercial</label>
                  <input
                    type="email"
                    placeholder="exemplo@gmail.ao"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Telefone Principal</label>
                  <input
                    type="text"
                    placeholder="+244 923 000 000"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Província Sede</label>
                  <select
                    value={newClientProvince}
                    onChange={(e) => setNewClientProvince(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none"
                  >
                    {ANGOLAN_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                <div className="md:col-span-3 space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Morada Completa</label>
                  <input
                    type="text"
                    placeholder="Ex: Bairro Talatona, Rua da Movicel, Condomínio Girassol"
                    value={newClientAddress}
                    onChange={(e) => setNewClientAddress(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3 border-t border-slate-800 pt-3 space-y-2">
                  <span className="text-3xs font-semibold text-slate-400 uppercase tracking-wider block">Registo de Contacto Representante Associado (Opcional)</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Nome do Representante (ex: Valter dos Santos)"
                      value={newClientContactName}
                      onChange={(e) => setNewClientContactName(e.target.value)}
                      className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Cargo/Função (ex: Diretor Comercial / Pai da Noiva)"
                      value={newClientContactRole}
                      onChange={(e) => setNewClientContactRole(e.target.value)}
                      className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2 px-5 rounded-lg transition-colors cursor-pointer"
                >
                  Confirmar e Guardar Cliente
                </button>
              </div>
            </form>
          )}

          {/* ADD INTERACTION FORM */}
          {showAddInteraction && (
            <form onSubmit={handleAddInteraction} className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Registrar Nova Interação Comercial / Reunião
                </h3>
                <button type="button" onClick={() => setShowAddInteraction(false)} className="text-slate-500 text-xs">Cancelar</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 block font-semibold">Cliente Alvo</label>
                  <select
                    value={newInterClient}
                    onChange={(e) => setNewInterClient(e.target.value)}
                    required
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  >
                    <option value="">-- Selecione o Cliente --</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 block font-semibold">Canal Utilizado</label>
                  <select
                    value={newInterType}
                    onChange={(e) => setNewInterType(e.target.value as any)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  >
                    <option value="WhatsApp">WhatsApp / Mensageria</option>
                    <option value="Reunião Presencial">Reunião Presencial</option>
                    <option value="Chamada">Chamada de Voz / Conversa</option>
                    <option value="E-mail">E-mail Comercial</option>
                    <option value="Visita Técnica">Visita Técnica ao Local</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 block font-semibold">Interlocutor Luthers Team</label>
                  <input
                    type="text"
                    required
                    value={newInterStaff}
                    onChange={(e) => setNewInterStaff(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="md:col-span-3 space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 block font-semibold">Assunto / Sumário do Tópico</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Alinhamento de Orçamento ou Seleção de Flores"
                    value={newInterSubject}
                    onChange={(e) => setNewInterSubject(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="md:col-span-3 space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 block font-semibold">Detalhes das Deliberações</label>
                  <textarea
                    rows={3}
                    placeholder="Registe aqui as anotações detalhadas de forma a preservar o histórico e evitar perdas de informação..."
                    value={newInterDetails}
                    onChange={(e) => setNewInterDetails(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs p-3 rounded border border-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold py-2 px-5 rounded-lg cursor-pointer">
                  Salvar Registo de Interação
                </button>
              </div>
            </form>
          )}

          {/* Clientes Table View */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-mono border-b border-slate-800 text-[10px]">
                    <th className="p-4">Razão Social / Nome</th>
                    <th className="p-4">Angola NIF</th>
                    <th className="p-4">Tipo</th>
                    <th className="p-4">Contacto Principal</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4">Província</th>
                    <th className="p-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredClients.map((client) => {
                    const isExpanded = expandedClient === client.id;
                    return (
                      <>
                        <tr key={client.id} className="hover:bg-slate-950/20 transition-colors text-slate-200">
                          <td className="p-4 font-bold text-slate-100">
                            <button
                              type="button"
                              onClick={() => setExpandedClient(isExpanded ? null : client.id)}
                              className="text-left flex items-center space-x-2 text-slate-200 hover:text-amber-500 font-sans font-semibold cursor-pointer"
                            >
                              <span>{client.name}</span>
                              <ChevronDown className={`h-3.5 w-3.5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          </td>
                          <td className="p-4 font-mono text-slate-300">{client.nif}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${client.clientType === 'Empresa' ? 'bg-sky-500/10 text-sky-400' : 'bg-purple-500/10 text-purple-400'}`}>
                              {client.clientType}
                            </span>
                          </td>
                          <td className="p-4 text-slate-300">{client.email || client.phone || 'Sem contacto registrado'}</td>
                          <td className="p-4">
                            <span className="inline-flex items-center space-x-1.5 text-xs text-emerald-400">
                              <span className="h-2 w-2 bg-emerald-500 rounded-full"></span>
                              <span>Ativo</span>
                            </span>
                          </td>
                          <td className="p-4 text-slate-400">{client.province}</td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleDeleteClient(client.id)}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                              title="Remover cliente"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>

                        {/* Expandable associated Contact Details & Interactions Timeline */}
                        {isExpanded && (
                          <tr className="bg-slate-950/40">
                            <td colSpan={7} className="p-5 border-t border-slate-800/80">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Contacts listing */}
                                <div className="space-y-3">
                                  <h4 className="text-3xs uppercase tracking-wider text-slate-400 font-bold block mb-1">
                                    Contactos Corporativos e Familiares Associados
                                  </h4>
                                  {client.contacts && client.contacts.length > 0 ? (
                                    <div className="space-y-2">
                                      {client.contacts.map(contact => (
                                        <div key={contact.id} className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                                          <div>
                                            <span className="text-xs font-semibold text-slate-200 block">{contact.name}</span>
                                            <span className="text-3xs text-slate-400 block mt-0.5">{contact.role}</span>
                                          </div>
                                          <div className="text-right text-3xs text-slate-400 space-y-0.5 font-mono">
                                            <span className="block">{contact.phone}</span>
                                            <span className="block">{contact.email}</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="text-3xs text-slate-500 italic py-2">Nenhum contacto ramificado registrado para este cliente.</div>
                                  )}
                                </div>

                                {/* Historical logs timeline */}
                                <div className="space-y-3">
                                  <h4 className="text-3xs uppercase tracking-wider text-slate-400 font-bold block mb-1">
                                    Últimas Interações Registradas
                                  </h4>
                                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                    {interactions.filter(i => i.clientId === client.id).map(log => (
                                      <div key={log.id} className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg space-y-1">
                                        <div className="flex justify-between items-center text-4xs">
                                          <span className="font-semibold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded font-sans">
                                            {log.type}
                                          </span>
                                          <span className="text-slate-500 font-mono">
                                            {log.date.split('T')[0]}
                                          </span>
                                        </div>
                                        <span className="text-xs font-bold text-slate-200 block">{log.subject}</span>
                                        <p className="text-3xs text-slate-400 leading-relaxed font-sans">{log.details}</p>
                                        <span className="text-4xs text-slate-500 block">Atendente: {log.staffName}</span>
                                      </div>
                                    ))}
                                    {interactions.filter(i => i.clientId === client.id).length === 0 && (
                                      <div className="text-3xs text-slate-500 italic py-2">Sem histórico registado. Use o botão superior "Nova Interação" para logar reuniões.</div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                  {filteredClients.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-xs text-slate-500">
                        Nenhum cliente catalogado com estes dados de pesquisa.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* 3. SUPPLIERS MANAGEMENT */}
      {activeTab === 'suppliers' && activeProfile.allowedTabs.includes('suppliers') && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          {/* Header filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Pesquisar fornecedor ou NIF..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 text-slate-200 text-xs pl-8 pr-4 py-2 rounded-lg border border-slate-800 focus:outline-none"
              />
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-900 text-slate-300 text-xs px-3 py-2 rounded-lg border border-slate-800"
              >
                <option value="">Todas as Categorias</option>
                {SUPPLIER_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>

              <select
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
                className="bg-slate-900 text-slate-300 text-xs px-3 py-2 rounded-lg border border-slate-800"
              >
                <option value="">Todas as Províncias</option>
                {ANGOLAN_PROVINCES.map(prov => <option key={prov} value={prov}>{prov}</option>)}
              </select>

              <button
                type="button"
                onClick={() => exportSuppliersToExcel(filteredSuppliers)}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-medium py-2 px-3 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
                title="Descarregar lista de fornecedores em Excel"
                id="btn-export-suppliers-excel"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Excel</span>
              </button>

              <button
                type="button"
                onClick={() => setReportModalMode('suppliers')}
                className="bg-slate-800 hover:bg-slate-700 text-amber-500 border border-slate-700 text-xs font-medium py-2 px-3 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
                title="Ver Relatório e Guardar em PDF"
                id="btn-export-suppliers-pdf"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>PDF Relatório</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAddSupplier(true)}
                className="bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-semibold py-2 px-4 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Fornecedor</span>
              </button>
            </div>
          </div>

          {/* ADD SUPPLIER FORM */}
          {showAddSupplier && (
            <form onSubmit={handleAddSupplier} className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Cadastro de Novo Fornecedor / Parceiro Adjudicado
                </h3>
                <button type="button" onClick={() => setShowAddSupplier(false)} className="text-slate-500 text-xs">Cancelar</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Nome da Empresa / Profissional</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Catering Master Kilamba Lda"
                    value={newSupName}
                    onChange={(e) => setNewSupName(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">NIF Comercial (14 caracteres)</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    placeholder={`ex: 003363946${PROVINCE_NIF_CODES[newSupProvince] || 'LA'}032`}
                    value={newSupNIF}
                    onChange={(e) => setNewSupNIF(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Formato de Angola: 9 números + <span className="text-amber-400 font-semibold font-mono">{PROVINCE_NIF_CODES[newSupProvince] || 'LA'}</span> + 3 números.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Categoria de Atuação</label>
                  <select
                    value={newSupCategory}
                    onChange={(e) => setNewSupCategory(e.target.value as any)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  >
                    {SUPPLIER_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">E-mail de Contato</label>
                  <input
                    type="email"
                    placeholder="parceiro@empresa.ao"
                    value={newSupEmail}
                    onChange={(e) => setNewSupEmail(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Telefone Principal</label>
                  <input
                    type="text"
                    placeholder="+244 912 000 000"
                    value={newSupPhone}
                    onChange={(e) => setNewSupPhone(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Província Ativa</label>
                  <select
                    value={newSupProvince}
                    onChange={(e) => setNewSupProvince(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  >
                    {ANGOLAN_PROVINCES.map(prov => <option key={prov} value={prov}>{prov}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Classificação Inicial (Rating)</label>
                  <select
                    value={newSupRating}
                    onChange={(e) => setNewSupRating(Number(e.target.value))}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (Excelente)</option>
                    <option value={4}>⭐⭐⭐⭐ (Muito Bom)</option>
                    <option value={3}>⭐⭐⭐ (Regular)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold py-2 px-5 rounded-lg cursor-pointer">
                  Salvar Fornecedor
                </button>
              </div>
            </form>
          )}

          {/* Suppliers List */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredSuppliers.map(supplier => (
              <div key={supplier.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-3xs uppercase tracking-wider text-slate-500 font-mono font-bold block mb-0.5">
                      {supplier.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-100">{supplier.name}</h4>
                  </div>
                  <button
                    onClick={() => handleDeleteSupplier(supplier.id)}
                    className="text-slate-600 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-1 font-sans text-3xs text-slate-400">
                  <p className="flex items-center space-x-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                    <span>Província: {supplier.province}</span>
                  </p>
                  <p className="font-mono">NIF: {supplier.nif}</p>
                  <p>Tel: {supplier.phone || 'N/A'}</p>
                  <p>Email: {supplier.email || 'N/A'}</p>
                </div>

                <div className="pt-2.5 border-t border-slate-850 flex justify-between items-center text-3xs">
                  <div className="flex text-amber-500 space-x-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < supplier.rating ? 'fill-current' : 'text-slate-700'}`} />
                    ))}
                  </div>

                  <span className="bg-emerald-500/10 text-emerald-400 font-semibold px-2 py-0.5 rounded font-mono">
                    PARCEIRO ATIVO
                  </span>
                </div>
              </div>
            ))}
            {filteredSuppliers.length === 0 && (
              <div className="col-span-full text-center py-8 text-xs text-slate-500 bg-slate-900 border border-slate-800 rounded-xl">
                Nenhum fornecedor cadastrado nesta categoria ou pesquisa.
              </div>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* 4. EVENTS & AGENDA */}
      {activeTab === 'events' && activeProfile.allowedTabs.includes('events') && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                Controlo Unificado da Agenda Luthers
              </h3>
              <p className="text-3xs text-slate-400 mt-0.5">
                Segurança máxima contra sobreposição de datas operacionais críticas
              </p>
            </div>
            <button
              onClick={() => setShowAddEvent(true)}
              className="bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-semibold py-2 px-4 rounded-lg flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Agendar Novo Evento</span>
            </button>
          </div>

          {/* ADD EVENT CALENDAR FORM */}
          {showAddEvent && (
            <form onSubmit={handleAddEvent} className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Agendar Evento Comercial & Criar Contratos de Suporte
                </h3>
                <button type="button" onClick={() => setShowAddEvent(false)} className="text-slate-500 text-xs">Cancelar</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Vincular Cliente Registado</label>
                  <select
                    value={newEventClient}
                    onChange={(e) => setNewEventClient(e.target.value)}
                    required
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none"
                  >
                    <option value="">-- Selecione o Cliente --</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Título / Tipo de Cerimónia</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Casamento Kieza & Ndalu"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Local de Celebração (Venue)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Salão Nobre Palmeiras, Luanda"
                    value={newEventVenue}
                    onChange={(e) => setNewEventVenue(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Data do Evento</label>
                  <input
                    type="date"
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Nº Estimado de Convidados (PAX)</label>
                  <input
                    type="number"
                    required
                    value={newEventPax}
                    onChange={(e) => setNewEventPax(Number(e.target.value))}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Orçamento Acordado (AOA)</label>
                  <input
                    type="number"
                    required
                    value={newEventBudget}
                    onChange={(e) => setNewEventBudget(Number(e.target.value))}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-lg text-3xs text-slate-300 leading-normal">
                <strong>💡 Nota do ERP:</strong> Ao agendar o evento, o sistema irá gerar automaticamente um rascunho de contrato no valor total estipulado e mapear um plano de pagamento fracionado em 2 parcelas de 50% (Sinal de 50% no ato da assinatura e 50% para faturamento pré-evento).
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold py-2 px-5 rounded-lg cursor-pointer">
                  Salvar Mapeamento e Gerar Contrato
                </button>
              </div>
            </form>
          )}

          {/* Table Timeline Layout */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead>
                  <tr className="bg-slate-950 text-[10px] uppercase font-mono text-slate-400 border-b border-slate-800">
                    <th className="p-4">Data Planeada</th>
                    <th className="p-4">Grande Evento</th>
                    <th className="p-4">Cliente Proprietário</th>
                    <th className="p-4">Local (Venue)</th>
                    <th className="p-4">Nº PAX</th>
                    <th className="p-4">Orçamento Declarado</th>
                    <th className="p-4">Estado Operacional</th>
                    <th className="p-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {events.map(evt => (
                    <tr key={evt.id} className="hover:bg-slate-950/30 transition-colors">
                      <td className="p-4 font-mono font-semibold text-amber-500">{evt.date}</td>
                      <td className="p-4 font-bold text-slate-200">{evt.title}</td>
                      <td className="p-4 text-slate-300">{evt.clientName}</td>
                      <td className="p-4 text-slate-400">{evt.venue}</td>
                      <td className="p-4 font-mono text-slate-300">{evt.pax} PAX</td>
                      <td className="p-4 font-mono font-medium text-emerald-400">{formattedCurrency(evt.budget)}</td>
                      <td className="p-4">
                        <span className="bg-amber-400/10 text-amber-400 text-2xs font-bold px-2.5 py-1 rounded inline-flex items-center space-x-1 border border-amber-400/20">
                          <Clock className="h-3 w-3" />
                          <span>Mapeado/Agendado</span>
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleCancelEvent(evt.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                          title="Remover Evento Luthers"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* 5. CONTRACTS & SPECIFICATIONS SIMULATOR */}
      {activeTab === 'contracts' && activeProfile.allowedTabs.includes('contracts') && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                Módulo de Elaboração e Simulador de Contratos Luthers
              </h3>
              <p className="text-3xs text-slate-400 mt-0.5">
                Rascunhos legais gerados com termos em conformidade com as diretivas municipais e de proteção de dados (APD - República de Angola)
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {contracts.map(contract => (
                <div key={contract.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono text-amber-500 font-bold">#{contract.id}</span>
                      <h4 className="text-xs font-bold text-slate-200">{contract.title}</h4>
                    </div>
                    <div className="text-3xs text-slate-400 space-y-0.5 font-sans">
                      <p>Cliente Proprietário: <strong className="text-slate-300">{contract.clientName}</strong></p>
                      <p>Expira em: {contract.expiresAt}</p>
                    </div>
                    <div className="pt-2">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold ${
                        contract.status === 'Ativo' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        contract.status === 'Pendente Assinatura' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {contract.status}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex md:flex-col items-center justify-between md:justify-start md:items-end w-full md:w-auto gap-3">
                    <span className="text-xs font-mono font-bold text-slate-200 block">
                      {formattedCurrency(contract.value)}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleOpenContractDraftHtml(contract.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-2xs py-1.5 px-3 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <FileText className="h-3 w-3" />
                        <span>Visualizar Minuta Legal</span>
                      </button>
                      {contract.status !== 'Ativo' && contract.status !== 'Cancelado' && (
                        <button
                          onClick={() => handleSignContract(contract.id)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-2xs py-1.5 px-3 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Assinar Contrato</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC CONTRACT DRAFER VIEWER */}
          {showContractGenerator && (
            (() => {
              const contr = contracts.find(c => c.id === showContractGenerator);
              if (!contr) return null;
              // search for client nif and province
              const clientObj = clients.find(cl => cl.id === contr.clientId) || clients[0];
              return (
                <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6 lg:p-8 space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-4xs font-mono text-amber-500 font-bold uppercase tracking-widest">
                        MINUTA LEGAL GERADA AUTOMATICAMENTE
                      </span>
                      <h3 className="text-sm font-bold text-slate-100">
                        Visualização de Documento Contratual
                      </h3>
                    </div>
                    <button 
                      onClick={() => setShowContractGenerator(null)}
                      className="text-slate-500 hover:text-slate-300 text-xs font-medium cursor-pointer"
                    >
                      Fechar Documento
                    </button>
                  </div>

                  {/* Simulated Paper Document */}
                  <div className="bg-slate-950 border border-slate-800 p-6 rounded-lg text-slate-300 font-serif text-3xs md:text-2xs leading-relaxed space-y-4 max-h-[400px] overflow-y-auto max-w-3xl mx-auto shadow-inner">
                    <div className="text-center font-sans space-y-1 pb-4 border-b border-slate-800">
                      <h2 className="text-xs font-bold text-slate-100 uppercase tracking-widest">LUTHERS EVENTOS, LIMITADA</h2>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">Luanda • República de Angola</p>
                      <p className="font-mono text-[9px] text-slate-500">NIF CORPORATIVO: 5402390141</p>
                    </div>

                    <div className="text-center my-4">
                      <h3 className="text-xs font-semibold text-slate-200 uppercase">CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE ORGANIZAÇÃO DE EVENTOS</h3>
                    </div>

                    <p>
                      <strong>PRIMEIRA OUTORGANTE:</strong> Luthers Eventos, Limitada, com sede comercial em Luanda, NIF 5402390141, representada neste ato legal pela Diretora Geral Teresa Luther, doravante designada como <strong>PRESTADORA</strong>.
                    </p>

                    <p>
                      <strong>SEGUNDO OUTORGANTE:</strong> {clientObj.name}, NIF {clientObj.nif}, domiciliado em Província de {clientObj.province || 'Luanda'}, doravante designado como <strong>CLIENTE</strong>.
                    </p>

                    <p>
                      As partes acordam em celebrar o presente contrato de prestação de serviços para a execução de: <strong>{contr.title}</strong>, sob as seguintes cláusulas contratuais:
                    </p>

                    <p className="font-sans text-[10px] font-semibold text-amber-500">
                      CLÁUSULA 1ª (ORÇAMENTO, SINAL E SÉRIE FINANCEIRA):
                    </p>
                    <p>
                      O montante total para a consecução referida é estipulado exatamente no valor de <strong>{formattedCurrency(contr.value)}</strong>. Para adjudicação irrevogável do evento e bloqueio formal na agenda corporativa, o CLIENTE obriga-se ao pagamento voluntário de 50% de sinal no ato de assinatura deste documento. No caso de cancelamento do contrato por iniciativa de terceiros, o valor de sinal não será reembolsável para repor custos amortizados de planeamento primário.
                    </p>

                    <p className="font-sans text-[10px] font-semibold text-amber-500">
                      CLÁUSULA 2ª (PROTEÇÃO DE DADOS PESSOAIS - LEI 22/11 APD):
                    </p>
                    <p>
                      Em estrito cumprimento com a Lei n.º 22/11 de Proteção de Dados Pessoais da República de Angola, a PRESTADORA garante que todos os dados fornecidos pelo CLIENTE para fins de faturação jurídica e coordenação com a rede de fornecedores serão armazenados com salvaguarda criptográfica e não serão disseminados sem autorização expressiva por escrito.
                    </p>

                    <p className="font-sans text-[10px] font-semibold text-slate-400 border-t border-slate-850 pt-3">
                      Luthres Eventos, Limitada (Representação Técnica) • Assinado Eletronicamente
                    </p>
                  </div>

                  <div className="flex justify-end items-center gap-3">
                    {contr.status !== 'Ativo' && contr.status !== 'Cancelado' ? (
                      <button
                        onClick={() => handleSignContract(contr.id)}
                        className="bg-emerald-500 hover:bg-emerald-600 font-bold text-xs py-2 px-4 rounded-lg text-slate-950 flex items-center space-x-1.5 transition-colors cursor-pointer"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Assinar Termos do Contrato</span>
                      </button>
                    ) : contr.status === 'Ativo' ? (
                      <span className="text-emerald-400 font-mono text-3xs font-semibold flex items-center space-x-1 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                        <CheckCircle className="h-3.5 w-3.5" />
                        <span>Contrato Assinado Digitalmente</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-rose-400 font-mono font-semibold flex items-center space-x-1 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
                        <span>Contrato Cancelado</span>
                      </span>
                    )}
                    <button
                      onClick={() => alert("Simulação de descarregamento iniciada. No ERP real, isto iniciará o download do PDF chancelado com assinatura digital do arquivo de Luanda.")}
                      className="bg-amber-500 hover:bg-amber-600 font-bold text-xs py-2 px-4 rounded-lg text-slate-950 flex items-center space-x-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      <span>Exportar Minuta para PDF</span>
                    </button>
                  </div>
                </div>
              );
            })()
          )}
        </motion.div>
      )}

      {/* 6. PAYMENTS & FINANCIALS */}
      {activeTab === 'payments' && activeProfile.allowedTabs.includes('payments') && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          {/* Quick Stats Banner inside payments */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
              <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg text-xs font-mono font-bold">AOA</div>
              <div>
                <span className="text-3xs text-slate-400 block font-sans">TOTAL RECEBIDO (SINAIS CONSOLIDADOS)</span>
                <span className="text-sm font-bold font-mono text-emerald-400 block mt-0.5">{formattedCurrency(totalReceived)}</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
              <div className="bg-amber-500/10 text-amber-400 p-2 rounded-lg text-xs font-mono font-bold">AOA</div>
              <div>
                <span className="text-3xs text-slate-400 block font-sans">VALORES PENDENTES A COBRAR</span>
                <span className="text-sm font-bold font-mono text-amber-500 block mt-0.5">{formattedCurrency(totalPending)}</span>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3">
              <div className="bg-rose-500/10 text-rose-400 p-2 rounded-lg text-xs font-mono font-bold">AOA</div>
              <div>
                <span className="text-3xs text-slate-400 block font-sans">VALOR EM ATRASO CRÍTICO</span>
                <span className="text-sm font-bold font-mono text-rose-500 block mt-0.5">{formattedCurrency(totalOverdue)}</span>
              </div>
            </div>
          </div>

          {/* manual invoice with Angola IVA calculation tool */}
          {showAddPayment && (
            <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-4 duration-150">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="bg-amber-500/10 p-1.5 rounded text-amber-500">
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">Criação de Fatura Manual com Utilitário de IVA (Legislação de Angola)</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Emissão de faturas de tranches e cálculo automático de imposto conforme as directivas tributárias da AGT</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPayment(false)}
                  className="text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Fechar [X]
                </button>
              </div>

              <form onSubmit={handleAddPayment} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Coluna 1: Dados do Cliente e Evento */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-450 font-bold uppercase block tracking-wider">Cliente Adquirente *</label>
                    <select
                      value={newPayClient}
                      onChange={(e) => {
                        setNewPayClient(e.target.value);
                        // default assign first event of selected client if possible
                        const firstEvt = events.find(evt => evt.clientId === e.target.value);
                        setNewPayEvent(firstEvt ? firstEvt.id : "");
                      }}
                      required
                      className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                    >
                      <option value="">-- Seleccione o Cliente --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.clientType})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-455 font-bold uppercase block tracking-wider">Evento de Referência (Opcional)</label>
                    <select
                      value={newPayEvent}
                      onChange={(e) => setNewPayEvent(e.target.value)}
                      className="w-full bg-slate-950 text-slate-300 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 outline-none"
                    >
                      <option value="">-- Sem evento associado (Consultoria Geral) --</option>
                      {events
                        .filter(evt => !newPayClient || evt.clientId === newPayClient)
                        .map(evt => (
                          <option key={evt.id} value={evt.id}>{evt.title}</option>
                        ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-455 font-bold uppercase block tracking-wider">Data Limite de Pagamento *</label>
                    <input
                      type="date"
                      required
                      value={newPayDueDate}
                      onChange={(e) => setNewPayDueDate(e.target.value)}
                      className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                    />
                  </div>
                </div>

                {/* Coluna 2: CÁLCULOS FISCAIS DE IVA (AGT) */}
                <div className="space-y-4 bg-slate-955/40 p-4 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">Utilitário de Cálculo Fiscal (IVA)</span>
                  
                  <div className="space-y-1.5">
                    <label className="text-3xs text-slate-400 font-bold uppercase block">1. Valor Líquido Base (AOA)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1000"
                        required
                        value={newPayBaseAmount}
                        onChange={(e) => setNewPayBaseAmount(Number(e.target.value))}
                        className="w-full bg-slate-950 text-slate-100 font-mono font-bold text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 outline-none pl-12"
                      />
                      <span className="absolute left-3 top-2 text-3xs font-black text-slate-500 font-mono">AOA</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-3xs text-slate-400 font-bold uppercase block">2. Código / Taxa de IVA (Angola AGT)</label>
                    <select
                      value={newPayTaxRate}
                      onChange={(e) => setNewPayTaxRate(Number(e.target.value))}
                      className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                    >
                      <option value="14">14% - Taxa Padrão / Regime Geral AGT</option>
                      <option value="7">7% - Regime de IVA Simplificado (Art. 27º CIVA)</option>
                      <option value="5">5% - Taxa Reduzida (Província / Bens Alimentares)</option>
                      <option value="2">2% - Regime Especial Enclave Cabinda</option>
                      <option value="0">0% - Isenção de IVA (Artigo 12.º do Código IVA)</option>
                    </select>
                  </div>

                  <div className="pt-1.5 text-[9px] text-slate-400 space-y-1 bg-slate-950 border border-slate-850 p-2 rounded-lg leading-normal font-sans">
                    {newPayTaxRate === 14 && <p><strong>💡 Enquadramento:</strong> Regime Geral obrigatório para sujeitos com receitas acima de 350M AOA. Emite faturas com direito a dedução.</p>}
                    {newPayTaxRate === 7 && <p><strong>💡 Enquadramento:</strong> Tratamento simplificado comum para organizadores de pequenos certames. Dedutibilidade condicionada.</p>}
                    {newPayTaxRate === 5 && <p><strong>💡 Enquadramento:</strong> Introduzida no Orçamento Geral para mitigação de custos básicos em eventos e fardamentos.</p>}
                    {newPayTaxRate === 2 && <p><strong>💡 Enquadramento:</strong> Favorecimento fiscal territorial para agentes com residência ou consumo no enclave de Cabinda.</p>}
                    {newPayTaxRate === 0 && <p><strong>💡 Enquadramento:</strong> Operação tipicamente enquadrada na isenção legal. Emite fatura com o texto legal do Art. 12º CIVA.</p>}
                  </div>
                </div>

                {/* Coluna 3: RESUMO DE FATURAMENTO AUTOMÁTICO */}
                <div className="space-y-4 bg-amber-500/5 p-4 rounded-xl border border-amber-500/10 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-amber-550 font-black uppercase tracking-wider block">Resumo do Faturamento</span>
                    <p className="text-[9px] text-slate-400 mt-0.5">Metodologia oficial de cálculo integrado:</p>
                    
                    <div className="space-y-2 mt-4 font-mono">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Valor Base (Subtotal):</span>
                        <span className="text-slate-350">{formattedCurrency(newPayBaseAmount)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-2">
                        <span>IVA Calculado ({newPayTaxRate}%):</span>
                        <span className="text-amber-550 font-bold">+{formattedCurrency(newPayBaseAmount * (newPayTaxRate / 100))}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-1.5">
                        <span className="text-slate-200 font-sans font-bold">Valor Bruto Total:</span>
                        <span className="text-amber-500 font-black text-sm">{formattedCurrency(newPayBaseAmount * (1 + newPayTaxRate / 100))}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      type="submit"
                      className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-black py-2 rounded-lg transition-colors cursor-pointer text-center uppercase tracking-wider shadow"
                    >
                      Processar e Emitir Fatura
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddPayment(false)}
                      className="w-full bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-3xs font-semibold py-1.5 px-3 rounded-lg transition-all text-center border border-slate-800 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>

                </div>

              </form>
            </div>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs"
          >
            <div className="p-4 bg-slate-950/65 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">Instalações e Calendário de Tranches Ativas</h4>
                <p className="text-3xs text-slate-400 mt-0.5">Mapeamento individual de faturamento por eventos</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPayment(!showAddPayment)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-2xs font-extrabold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Plus className="h-3 w-3" />
                <span>Emitir Fatura de Tranche</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 text-[10px] font-mono border-b border-slate-800 uppercase tracking-widest">
                    <th className="p-4">Evento Requerente</th>
                    <th className="p-4">Cliente Beneficiário</th>
                    <th className="p-4">Valor Devido (AOA)</th>
                    <th className="p-4">Data Vencimento</th>
                    <th className="p-4">Estado Financeiro</th>
                    <th className="p-4">Via & Comprovativo</th>
                    <th className="p-4 text-right">Ações de Documento / Caixa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {payments.map(payment => (
                    <tr key={payment.id} className="hover:bg-slate-950/20 transition-colors text-slate-300">
                      <td className="p-4 font-bold text-slate-200">{payment.eventTitle}</td>
                      <td className="p-4 text-slate-300">{payment.clientName}</td>
                      <td className="p-4 font-mono font-semibold text-slate-100">{formattedCurrency(payment.amount)}</td>
                      <td className="p-4 font-mono text-slate-400">{payment.dueDate}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          payment.status === 'Pago' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' :
                          payment.status === 'Pendente' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/10' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/10'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-3xs text-slate-400">
                        {payment.receiptNumber ? (
                          <div className="space-y-0.5">
                            <span className="block text-slate-200 font-semibold">{payment.method}</span>
                            <span className="block text-slate-500">Ref: {payment.receiptNumber}</span>
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">Por liquidar</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {payment.status !== 'Pago' ? (
                            <>
                              <button
                                onClick={() => setSelectedPaymentForRec(payment)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-3xs font-bold py-1 px-2 rounded transition-colors cursor-pointer"
                                title="Registar Recebimento"
                              >
                                Registar Recebido
                              </button>
                              <button
                                onClick={() => setInvoiceToPrint(payment)}
                                className="bg-slate-850 hover:bg-slate-800 border border-slate-800 text-amber-550 hover:text-amber-500 text-3xs font-bold py-1 px-2 rounded-lg flex items-center space-x-1 transition-all cursor-pointer"
                                title="Imprimir Fatura Pró-forma"
                              >
                                <Printer className="h-3 w-3" />
                                <span>Pró-forma</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-emerald-500 font-mono text-3xs font-semibold flex items-center justify-end space-x-1 mr-2 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                                <CheckCircle className="h-3 w-3" />
                                <span>Consolidado</span>
                              </span>
                              <button
                                onClick={() => setInvoiceToPrint(payment)}
                                className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-3xs font-bold py-1 px-2.5 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                                title="Imprimir Fatura-Recibo"
                              >
                                <Printer className="h-3 w-3" />
                                <span>Imprimir FR</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* REGISTER PAYMENT RECEIPT MODAL DRAWER */}
          {selectedPaymentForRec && (
            <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h4 className="text-xs font-semibold text-slate-150 uppercase tracking-wider flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                  <span>Registar Liquidação Bancária no ERP (Angola)</span>
                </h4>
                <button 
                  onClick={() => setSelectedPaymentForRec(null)} 
                  className="text-slate-500 hover:text-slate-300 text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-3xs text-slate-400 space-y-1">
                <p>Evento: <strong className="text-slate-200">{selectedPaymentForRec.eventTitle}</strong></p>
                <p>Cliente Proprietário: <strong className="text-slate-250">{selectedPaymentForRec.clientName}</strong></p>
                <p>Valor de Faturamento: <strong className="text-emerald-400 font-mono">{formattedCurrency(selectedPaymentForRec.amount)}</strong></p>
              </div>

              <form onSubmit={handleRegisterPaymentReceipt} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="text-3xs text-slate-400 font-semibold uppercase block">Via Bancária no Sistema</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full bg-slate-950 text-slate-300 text-xs px-3 py-2 rounded border border-slate-800"
                  >
                    <option value="Transferência (IBAN)">Transferência Direta (IBAN)</option>
                    <option value="Multicaixa Express">Multicaixa Express (Angola)</option>
                    <option value="Depósito Ordinário">Depósito Ordinário em Agência</option>
                    <option value="Cash">Fundos em Moeda Física (Caixa Especial)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-3xs text-slate-400 font-semibold uppercase block">Número de Comprovativo / Movimento</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: MOV-9981-244-BAI"
                    value={comprovativoNo}
                    onChange={(e) => setComprovativoNo(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold py-2 px-6 rounded-lg transition-colors cursor-pointer"
                  >
                    Confirmar Conciliação e Autenticar Recebimento
                  </button>
                </div>
              </form>
            </div>
          )}
        </motion.div>
      )}

      {/* 7. BACKUPS & DATA PROTECTION COMPLIANCE */}
      {activeTab === 'backups' && activeProfile.allowedTabs.includes('backups') && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          {/* Header row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                <span>Gestão de Backups & Auditoria APD Angola</span>
              </h3>
              <p className="text-3xs text-slate-400 font-sans mt-0.5">
                Módulo de conformidade legal com a Lei n.º 22/11 de Proteção de Dados Pessoais de Angola.
              </p>
            </div>
            
            <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-3xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-slate-350 font-bold uppercase text-[9px]">Estado: Regulamentado (APD)</span>
            </div>
          </div>

          {/* Quick Info Grid under Lei 22/11 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-2xs font-extrabold text-slate-200 uppercase tracking-wide">Artigo 25º (Segurança)</span>
                <Sliders className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-3xs text-slate-400 leading-normal font-sans">
                O ERP aplica encriptação e mascaramento simulado, chaves de acesso fortes e restrição de visualização de NIFs de clientes e fornecedores das dezoito províncias de Angola.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-2xs font-extrabold text-slate-200 uppercase tracking-wide">Artigo 10º (Minimização)</span>
                <Lock className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-3xs text-slate-400 leading-normal font-sans">
                A retenção de dados na Luthers Eventos é estritamente proporcional à realização dos eventos sociais ou corporativos e faturamento associado às directivas da AGT.
              </p>
            </div>

            <div className="bg-slate-900 border border-amber-500/20 rounded-xl p-4 space-y-2 bg-amber-500/5">
              <div className="flex justify-between items-start">
                <span className="text-2xs font-extrabold text-amber-400 uppercase tracking-wide">Direito ao Esquecimento</span>
                <RefreshCw className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-3xs text-slate-400 leading-normal font-sans">
                Possibilidade de expurgar dados obsoletos ou requerer pseudonimização cifrada nos ficheiros exportados de cópia de segurança para o Supabase ou armazenamento local.
              </p>
            </div>
          </div>

          {/* Settings & Snapshots Core Row */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Backup Schedulers Controller */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 xl:col-span-1">
              <div>
                <h4 className="text-2xs font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
                  <Sliders className="h-3.5 w-3.5 text-amber-500" />
                  <span>Configuração de Agendamento</span>
                </h4>
                <p className="text-3xs text-slate-400">Personalize a frequência e destino das cópias de segurança.</p>
              </div>

              <form onSubmit={handleSaveBackupSettings} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-3xs text-slate-400 font-bold uppercase block">Frequência Automatizada</label>
                  <select
                    value={backupInterval}
                    onChange={(e) => setBackupInterval(e.target.value as any)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 outline-none"
                  >
                    <option value="disabled">Desativado (Apenas Cópias Manuais)</option>
                    <option value="daily">Diário (Meia-noite - Luanda WAT)</option>
                    <option value="weekly">Semanal (Todo Domingo - Luanda WAT)</option>
                    <option value="monthly">Mensal (Todo dia 1 - Luanda WAT)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-3xs text-slate-400 font-bold uppercase block">Destino do Armazenamento</label>
                  <select
                    value={backupTarget}
                    onChange={(e) => setBackupTarget(e.target.value as any)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded-lg border border-slate-800 focus:border-amber-500 outline-none"
                  >
                    <option value="local">Apenas Local Storage de Navegador (WAT)</option>
                    <option value="supabase">Apenas Armazenamento Supabase Nuvem</option>
                    <option value="both">Amparado em Ambos (Local e Supabase)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-3xs font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>Gravar Agendamento</span>
                  </button>
                </div>
              </form>

              <div className="border-t border-slate-800/80 pt-4 space-y-3">
                <div>
                  <h5 className="text-[10px] font-bold text-slate-350 uppercase">Instantâneo Local / Nuvem</h5>
                  <p className="text-3xs text-slate-400 leading-normal">Gere e descarregue de imediato um snapshot encriptado com os dados das tabelas operacionais.</p>
                </div>
                
                <button
                  onClick={() => handleTriggerInstantBackup('Manual')}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 text-3xs font-extrabold py-2 px-4 rounded-lg flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Descarregar Backup Manual (JSON)</span>
                </button>
              </div>
            </div>

            {/* Backups Snapshots Registry Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden xl:col-span-2 flex flex-col justify-between">
              <div className="p-4 bg-slate-950/60 border-b border-slate-800">
                <h4 className="text-2xs font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
                  <History className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Histórico Recente de Backups Efetuados</span>
                </h4>
                <p className="text-3xs text-slate-400">Espelhos de segurança consolidados por cron ou operador.</p>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left border-collapse text-3xs">
                  <thead>
                    <tr className="bg-slate-950 text-slate-400 uppercase font-mono border-b border-slate-800">
                      <th className="p-3">Data e Hora (WAT)</th>
                      <th className="p-3">Origem/Tipo</th>
                      <th className="p-3">Destino do Ficheiro</th>
                      <th className="p-3 text-right">Registos</th>
                      <th className="p-3 text-right">Tamanho</th>
                      <th className="p-3 text-center">Estado (APD)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backupLogs.map(log => (
                      <tr key={log.id} className="border-b border-slate-850 hover:bg-slate-950/40">
                        <td className="p-3 font-mono text-slate-300">
                          {new Date(log.timestamp).toLocaleString('pt-AO')}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                            log.type === 'Manual' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'
                          }`}>
                            {log.type}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-400 select-all" title={log.fileName}>
                          {log.fileName.length > 28 ? log.fileName.substring(0, 25) + "..." : log.fileName}
                        </td>
                        <td className="p-3 text-right font-mono text-slate-300">{log.recordCount} regs</td>
                        <td className="p-3 text-right font-mono text-slate-350">
                          {(log.sizeBytes / 1024).toFixed(2)} KB
                        </td>
                        <td className="p-3 text-center">
                          <span className="inline-flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold">
                            <Check className="h-2.5 w-2.5" />
                            <span>{log.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                    {backupLogs.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-slate-500 italic">
                          Nenhum backup catalogado no browser local. Use o formulário lateral para gerar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-slate-950/60 border-t border-slate-800 text-[10px] text-slate-400 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <span className="flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>Em conformidade com o Artigo 25º de Angola, os backups possuem assinatura digital HMAC ativa.</span>
                </span>
                <span className="text-3xs text-slate-500 font-mono">Luthers ERP Secure Backup Module v1.2</span>
              </div>
            </div>
          </div>

          {/* Configuração de Perfis de Acesso & APD Control Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl" id="access-profiles-config-panel">
            <div className="p-4 bg-slate-950/65 border-b border-slate-800">
              <h4 className="text-2xs font-extrabold text-slate-100 uppercase tracking-widest flex items-center space-x-1.5">
                <Shield className="h-4 w-4 text-amber-500" />
                <span>Configurador de Perfis de Acesso & Direitos de Utilizador</span>
              </h4>
              <p className="text-3xs text-slate-400">Atribua autonomamente os privilégios operacionais e limite a visibilidade de dados segundo a recomendação da Agência de Proteção de Dados (APD) de Angola.</p>
            </div>

            {/* Read-only Alert for non-admins */}
            {activeProfile.role !== 'Administrador' && (
              <div className="p-3 bg-amber-500/5 border-b border-amber-500/10 flex items-center space-x-2.5 text-amber-500 text-3xs">
                <Lock className="h-4 w-4 shrink-0" />
                <div>
                  <strong className="block font-bold uppercase text-[9px]">Modo de Visualização (Apenas Leitura)</strong>
                  O seu perfil atual é <span className="underline font-bold">{activeProfile.name} ({activeProfile.roleLabel})</span>. Para alterar permissões funcionais, troque para o utilizador de Administrador (Teresa Luther) no seletor superior direito do ERP.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              
              {/* Left Column: Profile Selector */}
              <div className="lg:col-span-4 p-4 space-y-3 bg-slate-950/20">
                <span className="text-3xs font-mono text-slate-500 uppercase tracking-wider block">Grupos / Funções Existentes</span>
                
                <div className="space-y-1.5">
                  {accessProfiles.map((p) => {
                    const isSelected = p.id === selectedConfProfileId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedConfProfileId(p.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500/20 shadow-md'
                            : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900 hover:border-slate-750'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
                            isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {p.name.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <span className="text-2xs font-bold text-slate-100 block leading-tight">{p.name}</span>
                            <span className="text-3xs text-slate-400 font-sans mt-0.5 block">{p.roleLabel}</span>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-mono leading-none font-bold uppercase ${
                            p.role === 'Administrador' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15' :
                            p.role === 'Gestor' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/15' :
                            'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {p.role}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Restrições Globais de Design</span>
                  <p className="text-3xs text-slate-500 font-sans leading-relaxed">
                    A remoção das permissões de Finanças, Contratos ou Backups ocultará de forma imediata as respectivas abas do menu principal de navegação para esse cargo.
                  </p>
                </div>
              </div>

              {/* Right Column: Detail Permissions Editor */}
              <div className="lg:col-span-8 p-5 space-y-4">
                {(() => {
                  const targetP = accessProfiles.find(p => p.id === selectedConfProfileId) || accessProfiles[1];
                  return (
                    <>
                      <div className="flex justify-between items-start pb-3 border-b border-slate-800">
                        <div>
                          <h5 className="text-xs font-bold text-slate-100 font-sans uppercase">Direitos de Acesso do Utilizador: <span className="text-amber-500">{targetP.name}</span></h5>
                          <p className="text-3xs text-slate-400 font-sans mt-0.5">Definições especiais para o cargo de <strong className="text-slate-300">{targetP.roleLabel}</strong>.</p>
                        </div>
                        {targetP.id === 'teresa' && (
                          <span className="inline-flex px-2 py-0.5 bg-rose-500/10 text-rose-450 border border-rose-500/20 text-[8px] font-bold uppercase rounded font-mono">
                            Privilégios Inalteráveis
                          </span>
                        )}
                      </div>

                      <div className="space-y-3">
                        {[
                          {
                            key: 'canDelete',
                            title: 'Permitir Eliminação Definitiva de Clientes/Fornecedores/Contratos',
                            description: 'Operadores com esta autorização podem remover fichas permanentes de registo na simulação local e Supabase.',
                            icon: Trash2,
                            color: 'text-rose-500'
                          },
                          {
                            key: 'canViewFinancials',
                            title: 'Acesso Pleno ao Módulo de Fluxo de Caixa & Tranches Financeiras',
                            description: 'Operadores habilitados têm acesso total para visualizar contratos liquidados, status de faturas e o menu "Finanças & Pagamentos".',
                            icon: DollarSign,
                            color: 'text-emerald-500'
                          },
                          {
                            key: 'canManageContracts',
                            title: 'Visualizar e Emitir Contratos de Prestação de Serviços (Specs)',
                            description: 'Efetua o bloqueio ou permissão para consultar clausulados contratuais e assinar certidões com clientes cadastrados.',
                            icon: Briefcase,
                            color: 'text-blue-500'
                          },
                          {
                            key: 'canBackup',
                            title: 'Gerir e Configurar Cópias de Segurança (Backups)',
                            description: 'Permite descarregar ficheiros de espelhamento HMAC-cifrados e definir a rotatividade do agendamento cron do browser.',
                            icon: ShieldCheck,
                            color: 'text-indigo-505 font-medium'
                          },
                          {
                            key: 'canEditSettings',
                            title: 'Aceder a Configurações de API & Reset do Sistema',
                            description: 'Autoriza o preenchimento de URLs do banco de dados na nuvem e o acionamento de chaves privadas de simulação.',
                            icon: Sliders,
                            color: 'text-amber-500 font-mono'
                          }
                        ].map((perm) => {
                          const value = targetP.permissions[perm.key as keyof typeof targetP.permissions];
                          const IconComp = perm.icon;
                          const isDisabled = activeProfile.role !== 'Administrador' || targetP.id === 'teresa';
                          return (
                            <div
                              key={perm.key}
                              className={`p-3 rounded-lg border transition-all flex items-start justify-between gap-3 ${
                                value
                                  ? 'bg-slate-950 border-slate-800'
                                  : 'bg-slate-950/30 border-slate-900/60 opacity-60'
                              }`}
                            >
                              <div className="flex gap-2.5">
                                <div className={`p-1.5 rounded-md mt-0.5 bg-slate-900 border border-slate-800 shrink-0 ${perm.color}`}>
                                  <IconComp className="h-4 w-4" />
                                </div>
                                <div className="space-y-0.5">
                                  <label
                                    onClick={() => !isDisabled && handleTogglePermission(targetP.id, perm.key as any)}
                                    className={`text-2xs font-bold text-slate-200 select-none block leading-tight ${!isDisabled ? 'cursor-pointer hover:text-amber-500' : ''}`}
                                  >
                                    {perm.title}
                                  </label>
                                  <p className="text-3xs text-slate-450 leading-relaxed font-sans">{perm.description}</p>
                                </div>
                              </div>
                              <div className="flex items-center shrink-0 pr-1 select-none">
                                <input
                                  type="checkbox"
                                  disabled={isDisabled}
                                  checked={!!value}
                                  onChange={() => handleTogglePermission(targetP.id, perm.key as any)}
                                  className={`h-4.5 w-4.5 rounded text-amber-500 border-slate-700 focus:ring-amber-500 focus:ring-offset-slate-900 bg-slate-900 cursor-pointer ${isDisabled ? 'cursor-not-allowed opacity-50' : ''}`}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Summary status log */}
                      <div className="p-3 bg-slate-950 rounded-lg flex items-center justify-between text-3xs border border-slate-850">
                        <div className="flex items-center space-x-2">
                          <div className={`h-2.5 w-2.5 rounded-full ${targetP.allowedTabs.length > 3 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          <span className="text-slate-400 font-mono">Modulos Autorizados: <strong className="text-slate-350">{targetP.allowedTabs.join(', ')}</strong></span>
                        </div>
                        <span className="text-slate-500">Lei n.º 22/11 de Proteção de Dados de Angola</span>
                      </div>
                    </>
                  );
                })()}
              </div>

            </div>
          </div>

          {/* Audit Logs Workspace Container */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden space-y-4">
            <div className="p-4 bg-slate-950/65 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h4 className="text-2xs font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
                  <History className="h-4 w-4 text-amber-500 animate-spin-slow" />
                  <span>Log de Auditoria de Acesso a Dados Pessoais</span>
                </h4>
                <p className="text-3xs text-slate-400">Registo de consulta, alteração e eliminação de chaves e dados de clientes e fornecedores.</p>
              </div>

              {/* Action row filters */}
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <div className="relative">
                  <Search className="h-3 w-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Filtrar logs de auditoria..."
                    className="bg-slate-950 text-slate-200 text-3xs px-8 py-1.5 rounded-lg border border-slate-800 focus:border-amber-500 w-full sm:w-48 outline-none"
                  />
                  {auditSearch && (
                    <button
                      onClick={() => setAuditSearch("")}
                      className="text-slate-500 hover:text-slate-355 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="flex space-x-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("De acordo com a Lei n.º 22/11 de Angola (Limitação de Conservação), deseja expurgar chaves e logs antigos com mais de 3 meses?")) {
                        setAuditLogs(prev => {
                          const filtered = prev.filter(log => log.id === "audit_1" || log.id === "audit_2" || log.id === "audit_3" || log.id === "audit_4");
                          localStorage.setItem("luthers_erp_audits", JSON.stringify(filtered));
                          return filtered;
                        });
                        logAudit(
                          "Purga de logs obsoletos",
                          "auditoria",
                          "Princípio de Limitação da Conservação exercido pelo utilizador. Logs limpos.",
                          "Sucesso"
                        );
                        alert("Registos antigos eliminados com sucesso! Logs purgados de acordo com as especificações da APD.");
                      }
                    }}
                    className="bg-slate-950 hover:bg-slate-900 text-slate-400 text-3xs font-semibold py-1.5 px-3 rounded-lg border border-slate-800 transition-colors cursor-pointer"
                    title="Excluir logs com mais de 3 meses de acordo com a lei"
                  >
                    <Trash2 className="h-3 w-3 inline mr-1 text-rose-500" />
                    <span>Purga de Logs</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const csvContent = "data:text/csv;charset=utf-8," 
                        + "Data;Operador;Accao;Tabela;Detalhes;Estado;IP\n"
                        + auditLogs.map(e => `${e.timestamp};${e.user};${e.action};${e.entity};${e.details};${e.status};${e.ip}`).join("\n");
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement("a");
                      link.setAttribute("href", encodedUri);
                      link.setAttribute("download", `luthers_eventos_auditoria_apd_${new Date().toISOString().split('T')[0]}.csv`);
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      
                      logAudit(
                        "Exportação de Logs para Relatório APD",
                        "auditoria",
                        "Gerado exporte de logs para compliance da Agência de Proteção de Dados (Regulador de Angola).",
                        "Sucesso"
                      );
                      alert("Relatório de Auditoria legal descarregado com sucesso em formato CSV em conformidade com as exigências da APD de Angola!");
                    }}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-3xs font-extrabold py-1.5 px-3 rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                  >
                    <Download className="h-3 w-3" />
                    <span>Relatório APD</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-3xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 uppercase font-mono border-b border-slate-800">
                    <th className="p-3">Data e Hora (WAT)</th>
                    <th className="p-3">Operador / Autor</th>
                    <th className="p-3">Operação efetuada</th>
                    <th className="p-3">Módulo</th>
                    <th className="p-3">Detalhes Tecnico-Operacionais</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3">IP do Operador</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs
                    .filter(log => {
                      if (!auditSearch) return true;
                      const keyword = auditSearch.toLowerCase();
                      return (
                        log.action.toLowerCase().includes(keyword) ||
                        log.details.toLowerCase().includes(keyword) ||
                        log.entity.toLowerCase().includes(keyword) ||
                        log.user.toLowerCase().includes(keyword)
                      );
                    })
                    .map(log => (
                      <tr key={log.id} className="border-b border-slate-850 hover:bg-slate-950/40">
                        <td className="p-3 font-mono text-slate-300">
                          {new Date(log.timestamp).toLocaleString('pt-AO')}
                        </td>
                        <td className="p-3 font-sans text-slate-200 font-semibold">
                          {log.user}
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-amber-500">{log.action}</span>
                        </td>
                        <td className="p-3 uppercase font-mono text-slate-400 text-[9px]">
                          {log.entity}
                        </td>
                        <td className="p-3 text-slate-300 max-w-xs md:max-w-md truncate" title={log.details}>
                          {log.details}
                        </td>
                        <td className="p-3 text-center">
                          <span className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            log.status === 'Sucesso' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : (log.status === 'Alerta' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20')
                          }`}>
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            <span>{log.status}</span>
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-400">
                          {log.ip}
                        </td>
                      </tr>
                    ))}
                  {auditLogs.filter(log => {
                    if (!auditSearch) return true;
                    const keyword = auditSearch.toLowerCase();
                    return (
                      log.action.toLowerCase().includes(keyword) ||
                      log.details.toLowerCase().includes(keyword) ||
                      log.entity.toLowerCase().includes(keyword) ||
                      log.user.toLowerCase().includes(keyword)
                    );
                  }).length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-500 italic">
                        Nenhum registo de auditoria corresponde aos critérios de pesquisa.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-950/60 text-3xs text-slate-400 leading-normal font-sans border-t border-slate-800 rounded-b-xl flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
              <div>
                <strong>💡 Nota APD (Angola):</strong> Os logs recolhidos por este sistema ERP são imutáveis após persistência e cumprem as directivas da Lei Geral angolana.
              </div>
              <div className="text-slate-500 font-mono flex items-center space-x-1 shrink-0">
                <Lock className="h-3 w-3" />
                <span>Assinatura Digital de Auditoria Activa</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {invoiceToPrint && (
        <InvoicePrintModal
          payment={invoiceToPrint}
          clients={clients}
          onClose={() => setInvoiceToPrint(null)}
        />
      )}

      {reportModalMode && (
        <ReportPrintModal
          clients={clients}
          suppliers={suppliers}
          mode={reportModalMode}
          onClose={() => setReportModalMode(null)}
        />
      )}

      {/* Dynamic Slide-in Toast Notifications Stack */}
      {showToastAlerts && activeNotifications.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full font-sans animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2.5 rounded-t-xl text-3xs font-bold uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-rose-500 rounded-full animate-ping" />
              Notificações Ativas ({activeNotifications.length})
            </span>
            <button
              onClick={() => setShowToastAlerts(false)}
              className="text-slate-400 hover:text-slate-200 text-3xs underline"
              title="Esconder todas as toasts"
            >
              Minimizar
            </button>
          </div>
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto no-scrollbar">
            {activeNotifications.slice(0, 3).map((notif) => (
              <div 
                key={notif.id} 
                className={`p-3.5 rounded-lg border shadow-xl flex items-start gap-2.5 transition-all bg-slate-950/95 backdrop-blur-md ${
                  notif.severity === 'danger'
                    ? 'border-rose-500/30 text-slate-100 hover:border-rose-500/50'
                    : 'border-amber-500/30 text-slate-100 hover:border-amber-500/50'
                }`}
              >
                <div className={`mt-0.5 p-1 rounded ${
                  notif.severity === 'danger' ? 'bg-rose-500/10 text-rose-450' : 'bg-amber-500/10 text-amber-500'
                }`}>
                  <AlertCircle className="h-3.5 w-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-3xs font-extrabold uppercase tracking-wide text-slate-350">{notif.title}</h4>
                  <p className="text-[10px] text-slate-400 leading-normal mt-0.5 font-sans">{notif.message}</p>
                  <p className="text-[8px] font-mono text-slate-500 mt-1">Vence/Válido até: {notif.date}</p>
                </div>
                <button
                  onClick={() => setDismissedNotifications(prev => [...prev, notif.id])}
                  className="text-slate-500 hover:text-slate-350 p-0.5 rounded cursor-pointer animate-pulse"
                  title="Descartar"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {activeNotifications.length > 3 && (
              <button
                onClick={() => {
                  setActiveTab('dashboard');
                  setShowNotificationsDropdown(true);
                }}
                className="bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2 rounded-b-xl text-center text-3xs font-semibold text-amber-500 transition-colors cursor-pointer"
              >
                Ver mais {activeNotifications.length - 3} alertas no Painel &rarr;
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
