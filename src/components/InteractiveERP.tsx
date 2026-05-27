/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Supplier, Interaction, CalendarEvent, Contract, Payment, Contact } from '../types';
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
  Award
} from 'lucide-react';

const ANGOLAN_PROVINCES = [
  "Luanda", "Bengo", "Benguela", "Bié", "Cabinda", "Cuando Cubango", 
  "Cuanza Norte", "Cuanza Sul", "Cunene", "Huambo", "Huíla", "Lunda Norte", 
  "Lunda Sul", "Malanje", "Moxico", "Namibe", "Uíge", "Zaire"
];

const SUPPLIER_CATEGORIES = [
  "Catering", "Som & Luz", "Decoração", "Segurança", "Fotografia & Vídeo", "Outro"
];

export default function InteractiveERP() {
  // --- Persistent State Engine ---
  const [clients, setClients] = useState<Client[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  // Local storage initialization
  useEffect(() => {
    const localClients = localStorage.getItem("luthers_erp_clients");
    const localSuppliers = localStorage.getItem("luthers_erp_suppliers");
    const localInteractions = localStorage.getItem("luthers_erp_interactions");
    const localEvents = localStorage.getItem("luthers_erp_events");
    const localContracts = localStorage.getItem("luthers_erp_contracts");
    const localPayments = localStorage.getItem("luthers_erp_payments");

    setClients(localClients ? JSON.parse(localClients) : initialClients);
    setSuppliers(localSuppliers ? JSON.parse(localSuppliers) : initialSuppliers);
    setInteractions(localInteractions ? JSON.parse(localInteractions) : initialInteractions);
    setEvents(localEvents ? JSON.parse(localEvents) : initialEvents);
    setContracts(localContracts ? JSON.parse(localContracts) : initialContracts);
    setPayments(localPayments ? JSON.parse(localPayments) : initialPayments);
  }, []);

  const saveToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleResetData = () => {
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

  // --- Search, Filter & Tabs Navigation State ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'suppliers' | 'events' | 'contracts' | 'payments'>('dashboard');
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("");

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

  // Logging receipt modal
  const [selectedPaymentForRec, setSelectedPaymentForRec] = useState<Payment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Transferência (IBAN)' | 'Multicaixa Express' | 'Depósito Ordinário' | 'Cash'>('Transferência (IBAN)');
  const [comprovativoNo, setComprovativoNo] = useState("");

  // --- Financial calculations ---
  const formattedCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 2 }).format(val);
  };

  const totalContractVal = contracts.reduce((sum, item) => item.status !== 'Cancelado' ? sum + item.value : sum, 0);
  const totalReceived = payments.reduce((sum, item) => item.status === 'Pago' ? sum + item.amount : sum, 0);
  const totalPending = payments.reduce((sum, item) => item.status === 'Pendente' ? sum + item.amount : sum, 0);
  const totalOverdue = payments.reduce((sum, item) => item.status === 'Atrasado' ? sum + item.amount : sum, 0);

  // --- Actions Handlers ---
  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientNIF) {
      alert("Preencha o nome do cliente e o NIF.");
      return;
    }
    // Validation: Angolan NIF is usually 10 digits
    if (newClientNIF.replace(/\D/g, "").length !== 10) {
      alert("O NIF em Angola deve possuir exatamente 10 algarismos.");
      return;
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
      nif: newClientNIF,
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

    const newSup: Supplier = {
      id: `sup_${Date.now()}`,
      name: newSupName,
      nif: newSupNIF,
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

    setNewInterSubject("");
    setNewInterDetails("");
    setShowAddInteraction(false);
  };

  const handleRegisterPaymentReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaymentForRec || !comprovativoNo) {
      alert("Preencha o comprovativo bancário.");
      return;
    }

    const updated = payments.map(p => {
      if (p.id === selectedPaymentForRec.id) {
        return {
          ...p,
          status: 'Pago' as const,
          paymentDate: new Date().toISOString().split('T')[0],
          method: paymentMethod,
          receiptNumber: comprovativoNo
        };
      }
      return p;
    });

    setPayments(updated);
    saveToLocalStorage("luthers_erp_payments", updated);
    setSelectedPaymentForRec(null);
    setComprovativoNo("");
  };

  const handleDeleteClient = (id: string) => {
    if (confirm("Tens a certeza que desejas remover este cliente? Isto apagará o histórico associado.")) {
      const updated = clients.filter(c => c.id !== id);
      setClients(updated);
      saveToLocalStorage("luthers_erp_clients", updated);
    }
  };

  const handleDeleteSupplier = (id: string) => {
    if (confirm("Desejas remover este parceiro fornecedor?")) {
      const updated = suppliers.filter(s => s.id !== id);
      setSuppliers(updated);
      saveToLocalStorage("luthers_erp_suppliers", updated);
    }
  };

  const handleSignContract = (contractId: string) => {
    const updated = contracts.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          status: 'Ativo' as const,
          signedAt: new Date().toISOString()
        };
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

      const updatedContracts = contracts.map(c => {
        if (c.clientId === targetEvt.clientId && c.value === targetEvt.budget) {
          return { ...c, status: 'Cancelado' as const };
        }
        return c;
      });
      setContracts(updatedContracts);
      saveToLocalStorage("luthers_erp_contracts", updatedContracts);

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
          <p className="text-2xs text-slate-400 mt-1">
            Persistência em tempo real via Armazenamento Local • Fuso Horário de Luanda (WAT)
          </p>
        </div>
        <button
          onClick={handleResetData}
          className="bg-slate-800 hover:bg-slate-700 active:bg-slate-700 text-slate-300 text-2xs py-2 px-3 rounded-lg border border-slate-700 font-mono transition-colors flex items-center space-x-1.5 cursor-pointer ml-auto sm:ml-0"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Redefinir Dados Demo</span>
        </button>
      </div>

      {/* Main ERP Tabs Selection */}
      <div className="flex overflow-x-auto border-b border-slate-800 pb-px gap-1 no-scrollbar">
        {[
          { id: 'dashboard', label: 'Painel de Controlo', icon: TrendingUp },
          { id: 'clients', label: 'Clientes & Contactos', icon: Users },
          { id: 'suppliers', label: 'Fornecedores', icon: Truck },
          { id: 'events', label: 'Agenda & Eventos', icon: Calendar },
          { id: 'contracts', label: 'Contratos & Specs', icon: Briefcase },
          { id: 'payments', label: 'Finanças & Pagamentos', icon: DollarSign }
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
            </button>
          );
        })}
      </div>

      {/* TABS VIEWPORT */}
      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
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
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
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
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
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
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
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
        </div>
      )}

      {/* 2. CLIENTS MANAGEMENT */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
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

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                onClick={() => setShowAddInteraction(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium py-2 px-3.5 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Nova Interação</span>
              </button>
              <button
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
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">Número NIF (10 algarismos)</label>
                  <input
                    type="text"
                    required
                    placeholder="NIF Angola (ex: 5410928374)"
                    value={newClientNIF}
                    onChange={(e) => setNewClientNIF(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800 focus:outline-none focus:border-amber-500"
                  />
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
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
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
          </div>
        </div>
      )}

      {/* 3. SUPPLIERS MANAGEMENT */}
      {activeTab === 'suppliers' && (
        <div className="space-y-6">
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
                  <label className="text-3xs uppercase tracking-wider text-slate-400 font-semibold block">NIF Comercial</label>
                  <input
                    type="text"
                    required
                    placeholder="NIF Angola (10 dígitos)"
                    value={newSupNIF}
                    onChange={(e) => setNewSupNIF(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs px-3 py-2 rounded border border-slate-800"
                  />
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          </div>
        </div>
      )}

      {/* 4. EVENTS & AGENDA */}
      {activeTab === 'events' && (
        <div className="space-y-6">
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

              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg text-3xs text-amber-400 leading-normal">
                <strong>💡 Nota do Programador Luthers CRM:</strong> Ao agendar o evento, o sistema irá gerar automaticamente um rascunho de contrato no valor total estipulado AND mapear um plano de pagamento fracionado em 2 parcelas de 50% (Sinal Comercial a pronto pagamento e 50% para faturamento pré-evento).
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold py-2 px-5 rounded-lg cursor-pointer">
                  Salvar Mapeamento e Gerar Contrato
                </button>
              </div>
            </form>
          )}

          {/* Table Timeline Layout */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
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
          </div>
        </div>
      )}

      {/* 5. CONTRACTS & SPECIFICATIONS SIMULATOR */}
      {activeTab === 'contracts' && (
        <div className="space-y-6">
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
        </div>
      )}

      {/* 6. PAYMENTS & FINANCIALS */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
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

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-950/65 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">Instalações e Calendário de Tranches Ativas</h4>
                <p className="text-3xs text-slate-400 mt-0.5">Mapeamento individual de faturamento por eventos</p>
              </div>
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
                    <th className="p-4 text-right">Ação Recebimento</th>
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
                        {payment.status !== 'Pago' ? (
                          <button
                            onClick={() => setSelectedPaymentForRec(payment)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-3xs font-bold py-1 px-2.5 rounded transition-colors cursor-pointer"
                          >
                            Registar Recebido
                          </button>
                        ) : (
                          <span className="text-emerald-500 font-mono text-3xs font-semibold flex items-center justify-end space-x-1">
                            <CheckCircle className="h-3 w-3" />
                            <span>Consolidado</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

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
        </div>
      )}
    </div>
  );
}
