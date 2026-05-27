/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import SpecificationView from './components/SpecificationView';
import InteractiveERP from './components/InteractiveERP';
import { FileText, Settings, Award, Layers, ShieldCheck } from 'lucide-react';

export default function App() {
  const [activeMode, setActiveMode] = useState<'specification' | 'interactive'>('interactive');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-300">
      {/* Premium System Corporate Toolbar */}
      <header className="border-b border-slate-900 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Brand/Owner Indicator */}
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 bg-amber-500 rounded-lg flex items-center justify-center shadow-xs">
              <span className="font-sans font-extrabold text-slate-950 text-lg tracking-tighter">LE</span>
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h1 className="text-sm font-bold tracking-tight text-slate-100">Luthers Eventos</h1>
                <span className="text-[10px] bg-amber-500/10 text-amber-500 font-semibold px-2 py-0.5 rounded font-mono">Angola</span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">Sistemas ERP & CRM de Alto Padrão</p>
            </div>
          </div>

          {/* Core System-Level View Selection Toggle */}
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex items-center shadow-inner">
            <button
              onClick={() => setActiveMode('interactive')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                activeMode === 'interactive'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>MVP Interativo Com Simulação</span>
            </button>
            <button
              onClick={() => setActiveMode('specification')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                activeMode === 'specification'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Especificação Funcional Completa (MVP)</span>
            </button>
          </div>

          {/* Quick Technical Indicator */}
          <div className="hidden lg:flex items-center space-x-4 border-l border-slate-800 pl-4">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-sans block">Estado de Políticas</span>
              <span className="text-[10px] font-mono text-emerald-400 font-semibold flex items-center justify-end space-x-1">
                <ShieldCheck className="h-3 w-3 inline" />
                <span>Conforme APD & AGT</span>
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Grid Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Dynamic Concept Intro block */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-100 tracking-tight font-sans">
              {activeMode === 'interactive' 
                ? "Simulador Operacional de Sucessões Luthers ERP" 
                : "Especificações do Arquiteto de Sistemas Sénior"
              }
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-2xl font-sans">
              {activeMode === 'interactive'
                ? "Navegue pelas abas abaixo para simular cadastros de clientes com NIFs nacionais, adjudicar fornecedores de som/buffet, registrar interações, emitir minutas contratuais de casamento e realizar conciliação de faturas kwanza."
                : "Aceda na íntegra ao relatório executivo que estabelece as regras de negócio de Luthers em Angola, mapeando o modelo relacional da base de dados física, especificações de backup, regras tributárias e roadmaps estratégicos pós-MVP."
              }
            </p>
          </div>
          <div className="flex items-center space-x-2 bg-slate-950/80 p-2.5 rounded-xl border border-slate-850">
            <Settings className="h-4 w-4 text-amber-500 animate-spin-slow" />
            <span className="text-3xs font-mono text-slate-400 uppercase tracking-wider">Modo Ativo: {activeMode.toUpperCase()}</span>
          </div>
        </div>

        {/* Dynamic Mode Render screen split */}
        {activeMode === 'specification' ? (
          <SpecificationView />
        ) : (
          <InteractiveERP />
        )}
      </main>

      {/* Corporate Technical Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-12 text-center text-slate-500 text-3xs font-sans space-y-2">
        <p className="flex justify-center items-center space-x-1">
          <Award className="h-3 w-3 text-amber-500" />
          <span>Desenvolvido de acordo com as políticas comerciais e fiscais da República de Angola</span>
        </p>
        <p>
          Luthers Eventos ERP & CRM • Luanda, Angola • Versão MVP v1.0.0 • Suporte Técnico e Privacidade APD (Lei 22/11)
        </p>
      </footer>
    </div>
  );
}
