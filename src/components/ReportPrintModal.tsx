/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Client, Supplier } from '../types';
import { X, Printer, Users, Briefcase, Award, ShieldCheck, MapPin, Hash, Check } from 'lucide-react';

interface ReportPrintModalProps {
  clients: Client[];
  suppliers: Supplier[];
  mode: 'clients' | 'suppliers' | 'consolidated';
  onClose: () => void;
}

export default function ReportPrintModal({ clients, suppliers, mode, onClose }: ReportPrintModalProps) {
  const [reportMode, setReportMode] = useState<'clients' | 'suppliers' | 'consolidated'>(mode);

  const totalClients = clients.length;
  const totalSuppliers = suppliers.length;

  const handlePrint = () => {
    window.print();
  };

  // Province distributions for clients and suppliers
  const getProvinceDistribution = (list: { province: string }[]) => {
    const counts: Record<string, number> = {};
    list.forEach(item => {
      counts[item.province] = (counts[item.province] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  };

  const clientsByProvince = getProvinceDistribution(clients);
  const suppliersByProvince = getProvinceDistribution(suppliers);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs select-none print:bg-white print:p-0 print:static print:overflow-visible print:block">
      {/* Container Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full flex flex-col max-h-[92vh] overflow-hidden shadow-2xl transition-all print:border-none print:shadow-none print:bg-white print:text-black print:max-h-none print:static print:w-full print:block">
        
        {/* Control Panel Header (HIDDEN WHEN PRINTING) */}
        <div className="p-4 bg-slate-950/70 border-b border-slate-800 flex flex-wrap gap-4 items-center justify-between print:hidden">
          <div className="flex items-center space-x-2.5">
            <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500">
              <Printer className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">Centro de Relatórios</h3>
              <p className="text-[10px] text-slate-400">Ver e configurar relatórios corporativos para impressão ou PDF</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Mode Swapper */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 space-x-1">
              <button
                onClick={() => setReportMode('clients')}
                className={`text-[10px] font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  reportMode === 'clients'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                Clientes
              </button>
              <button
                onClick={() => setReportMode('suppliers')}
                className={`text-[10px] font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  reportMode === 'suppliers'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                Fornecedores
              </button>
              <button
                onClick={() => setReportMode('consolidated')}
                className={`text-[10px] font-semibold px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  reportMode === 'consolidated'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                Ficha Consolidada
              </button>
            </div>

            {/* Print Trigger Button */}
            <button
              onClick={handlePrint}
              className="bg-amber-500 hover:bg-amber-600 font-extrabold text-slate-950 text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm hover:shadow-md"
              id="confirm-print-report"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Gerar PDF / Imprimir</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title="Fechar janela"
              id="close-print-report"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Outer content container allowing internal scroll */}
        <div id="report-printable-area" className="flex-1 overflow-y-auto p-8 sm:p-10 bg-slate-950 text-slate-300 print:text-black print:bg-white print:overflow-visible print:p-0 print:block">
          
          {/* Custom style injection purely for browser print layouts to ensure everything else hides perfectly */}
          <style dangerouslySetInnerHTML={{__html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #report-printable-area, #report-printable-area * {
                visibility: visible !important;
              }
              #report-printable-area {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background-color: white !important;
                color: black !important;
                padding: 0 !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
              }
              /* Force dark font for crisp printing */
              .print-text-dark {
                color: #000000 !important;
              }
              .print-border-dark {
                border-color: #cdcdcd !important;
              }
              .print-bg-gray {
                background-color: #f3f4f6 !important;
              }
            }
          `}} />

          {/* MAIN REPORT AREA */}
          <div className="max-w-4xl mx-auto space-y-8 select-text">
            
            {/* CORPORATE HEAD */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-6 print-border-dark">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                  <span className="text-sm font-black tracking-widest text-slate-100 uppercase font-mono print-text-dark">LUTHERS EVENTOS</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed font-sans print-text-dark">
                  Luthers ERP — Sistema Integrado de Gestão Empresarial<br />
                  Sede Comercial: Via AL8, Talatona, Luanda — Angola<br />
                  Fardas e Festividades • NIF: 5402390141
                </p>
              </div>

              <div className="text-right mt-4 sm:mt-0 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-500 font-mono font-bold uppercase print-text-dark print:border print-border-dark">
                  Relatório Executivo
                </span>
                <h2 className="text-xs font-bold text-slate-100 font-mono tracking-wider print-text-dark mt-1">
                  {reportMode === 'clients' && 'LUSTRE DE CLIENTES CADASTRADOS'}
                  {reportMode === 'suppliers' && 'PAINEL DE PARCEIROS & FORNECEDORES'}
                  {reportMode === 'consolidated' && 'RECAPITULATIVO CONSOLIDADO DO ECOSSISTEMA'}
                </h2>
                <p className="text-[9px] text-slate-400 font-mono print-text-dark">
                  Gerado em: {new Date().toISOString().split('T')[0]} • Hora Local: {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>

            {/* CONSISTENT METADATA STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 print-bg-gray print-text-dark print-border-dark">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Total Clientes</span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-2xl font-black text-amber-500 font-mono">{totalClients}</span>
                  <span className="text-4xs text-slate-500 uppercase font-mono font-bold">Inscritos</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 print-bg-gray print-text-dark print-border-dark">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Fornecedores Credenciados</span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-2xl font-black text-sky-400 font-mono">{totalSuppliers}</span>
                  <span className="text-4xs text-slate-500 uppercase font-mono font-bold">Parceiros</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 print-bg-gray print-text-dark print-border-dark">
                <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Abrangência Territorial</span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-2xl font-black text-emerald-400 font-mono">
                    {Array.from(new Set([...clients.map(c => c.province), ...suppliers.map(s => s.province)])).length}
                  </span>
                  <span className="text-4xs text-slate-500 uppercase font-mono font-bold">Províncias</span>
                </div>
              </div>
            </div>

            {/* TAB REPORT CONTENT: CLIENTS */}
            {reportMode === 'clients' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-1.5 text-xs text-slate-100 font-semibold uppercase tracking-wider print-text-dark">
                  <Users className="h-4 w-4 text-amber-500" />
                  <span>Listagem Completa de Clientes</span>
                </div>

                <div className="border border-slate-850 rounded-xl overflow-hidden print-border-dark">
                  <table className="w-full text-left border-collapse text-3xs sm:text-2xs">
                    <thead>
                      <tr className="bg-slate-900 border-b border-slate-850 text-slate-400 font-mono uppercase tracking-wider print-bg-gray print-text-dark print-border-dark">
                        <th className="p-3">Nome / Razão Social</th>
                        <th className="p-3">NIF Angola</th>
                        <th className="p-3">Tipo</th>
                        <th className="p-3">Contacto Principal</th>
                        <th className="p-3">Província</th>
                        <th className="p-3">Endereço</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-slate-300 print-border-dark print-text-dark">
                      {clients.map(client => (
                        <tr key={client.id} className="hover:bg-slate-900/10">
                          <td className="p-3 font-bold text-slate-100 print-text-dark">{client.name}</td>
                          <td className="p-3 font-mono print-text-dark">{client.nif}</td>
                          <td className="p-3 print-text-dark">{client.clientType}</td>
                          <td className="p-3 print-text-dark">{client.email || client.phone || 'Sem Contacto'}</td>
                          <td className="p-3 print-text-dark">{client.province}</td>
                          <td className="p-3 print-text-dark">{client.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Clients Distribution Detail */}
                <div className="p-4 rounded-xl border border-slate-850 bg-slate-900/10 grid grid-cols-1 sm:grid-cols-2 gap-4 print-border-dark print-text-dark">
                  <div>
                    <h4 className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold mb-2">Representatividade Regional dos Clientes</h4>
                    <div className="flex flex-wrap gap-2">
                      {clientsByProvince.slice(0, 5).map(([prov, count]) => (
                        <span key={prov} className="px-2 py-1 rounded bg-slate-900 border border-slate-850 text-[10px] text-slate-300 font-mono print-text-dark print:border">
                          {prov}: <strong className="text-amber-500 print-text-dark">{count}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold mb-2">Composição de Carteira por Perfil Jurídico</h4>
                    <div className="flex gap-4 text-xs font-mono">
                      <p>Empresas: <strong className="text-slate-200 print-text-dark">{clients.filter(c => c.clientType === 'Empresa').length}</strong></p>
                      <p>Pessoas Singulares: <strong className="text-slate-200 print-text-dark">{clients.filter(c => c.clientType === 'Particular').length}</strong></p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB REPORT CONTENT: SUPPLIERS */}
            {reportMode === 'suppliers' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-1.5 text-xs text-slate-100 font-semibold uppercase tracking-wider print-text-dark">
                  <Briefcase className="h-4 w-4 text-sky-400" />
                  <span>Listagem Completa de Fornecedores & Credenciados</span>
                </div>

                <div className="border border-slate-850 rounded-xl overflow-hidden print-border-dark">
                  <table className="w-full text-left border-collapse text-3xs sm:text-2xs">
                    <thead>
                      <tr className="bg-slate-900 border-b border-slate-850 text-slate-400 font-mono uppercase tracking-wider print-bg-gray print-text-dark print-border-dark">
                        <th className="p-3">Designação Social</th>
                        <th className="p-3">NIF Angola</th>
                        <th className="p-3">Categoria</th>
                        <th className="p-3">Contacto Principal</th>
                        <th className="p-3">Província</th>
                        <th className="p-3 text-center">Classificação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-slate-300 print-border-dark print-text-dark">
                      {suppliers.map(supplier => (
                        <tr key={supplier.id} className="hover:bg-slate-900/10">
                          <td className="p-3 font-bold text-slate-100 print-text-dark">{supplier.name}</td>
                          <td className="p-3 font-mono print-text-dark">{supplier.nif}</td>
                          <td className="p-3 print-text-dark">{supplier.category}</td>
                          <td className="p-3 print-text-dark">{supplier.email || supplier.phone || 'Sem Contacto'}</td>
                          <td className="p-3 print-text-dark">{supplier.province}</td>
                          <td className="p-3 text-center font-mono text-amber-500 font-bold print-text-dark">{supplier.rating} ⭐</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Suppliers regional representation */}
                <div className="p-4 rounded-xl border border-slate-850 bg-slate-900/10 print-border-dark print-text-dark">
                  <h4 className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold mb-2">Desdobramento por Especialidade Teatral / Logística</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    {['Catering', 'Som & Luz', 'Decoração', 'Segurança', 'Fotografia & Vídeo'].map(cat => (
                      <div key={cat} className="p-2 rounded bg-slate-900/50 border border-slate-850 print:border">
                        <p className="text-[9px] text-slate-500 uppercase">{cat}</p>
                        <p className="text-sm font-bold text-slate-200 print-text-dark">{suppliers.filter(s => s.category === cat).length} cadastrados</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB REPORT CONTENT: CONSOLIDATED */}
            {reportMode === 'consolidated' && (
              <div className="space-y-6">
                <div className="flex items-center space-x-1.5 text-xs text-slate-100 font-semibold uppercase tracking-wider print-text-dark">
                  <Award className="h-4 w-4 text-emerald-400" />
                  <span>Resumo Alargado de Força Territorial Luthers Angola</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Proporções */}
                  <div className="p-4 rounded-xl border border-slate-850/80 bg-slate-900/20 space-y-3 print-border-dark print-text-dark">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Províncias mais Ativas (Clientes)</span>
                    <ul className="space-y-1 text-xs">
                      {clientsByProvince.slice(0, 4).map(([prov, count]) => (
                        <li key={prov} className="flex justify-between border-b border-slate-850/40 pb-1 font-mono">
                          <span>{prov}</span>
                          <span className="font-bold text-amber-500">{count} Clientes ({Math.round((count/totalClients)*100)}%)</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-850/80 bg-slate-900/20 space-y-3 print-border-dark print-text-dark">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-semibold">Províncias mais Ativas (Fornecedores)</span>
                    <ul className="space-y-1 text-xs">
                      {suppliersByProvince.slice(0, 4).map(([prov, count]) => (
                        <li key={prov} className="flex justify-between border-b border-slate-850/40 pb-1 font-mono">
                          <span>{prov}</span>
                          <span className="font-bold text-sky-400">{count} Parceiros ({Math.round((count/totalSuppliers)*100)}%)</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/10 space-y-3 print-border-dark print-text-dark">
                  <h4 className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Notas Coorporativas Importantes</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed print-text-dark">
                    Este relatório serve para fins de auditoria interna, conciliação e controlo no ecossistema do Luthers ERP. Os dados contidos baseiam-se nos registos cadastrados de forma cifrada em bancos digitais centralizados e foram validados em conformidade fiscal com as normas da AGT para NIFs de contribuintes angolanos nas diferentes províncias.
                  </p>
                </div>
              </div>
            )}

            {/* TAX FOOTER STATEMENT & AGT LEGAL ACCURACY - REQUIRED IN ANGOLA */}
            <div className="border-t border-slate-850 pt-6 text-center text-slate-500 text-[10px] font-sans space-y-1 print-border-dark print-text-dark leading-relaxed">
              <p>&ldquo;Luthers ERP — Software Certificado de Gestão Integrada&rdquo;</p>
              <p className="text-[9px] text-slate-600">
                A informação constante deste relatório reflete com rigor os dados fornecidos voluntariamente pelos outorgantes e parceiros.
              </p>
              <div className="flex justify-center items-center gap-1 text-[8px] uppercase font-bold tracking-wider text-slate-600 font-mono mt-1 pt-1 border-t border-slate-900 border-dashed print-border-dark">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                <span>Documento de Simulação Regulatória • Luthers ERP Angola</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
