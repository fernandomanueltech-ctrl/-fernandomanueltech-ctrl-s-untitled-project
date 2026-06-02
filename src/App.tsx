/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import SpecificationView from './components/SpecificationView';
import InteractiveERP from './components/InteractiveERP';
import SupabaseAuthGate from './components/SupabaseAuthGate';
import { FileText, Settings, Award, Layers, ShieldCheck, LogOut, Sun, Moon } from 'lucide-react';
import { getSupabaseClient } from './lib/supabase';

interface AuthUser {
  email: string;
  isDemo: boolean;
  user?: any;
}

export default function App() {
  const [activeMode, setActiveMode] = useState<'specification' | 'interactive'>('interactive');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('luthers_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    return 'dark'; // Deep Black/Dark mode by default
  });

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('luthers_theme', theme);
  }, [theme]);

  const handleLogout = async () => {
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch (err) {
        console.warn("Erro ao fazer logout no Supabase:", err);
      }
    }
    localStorage.removeItem("luthers_demo_user");
    setUser(null);
  };

  // Login Wall before accessing the application contents
  if (!user) {
    return (
      <SupabaseAuthGate 
        onAuthSuccess={(userData) => setUser(userData)} 
        onLogout={() => setUser(null)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-300 animate-fadeIn">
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
              <span>Especificação Funcional Completa</span>
            </button>
          </div>

          {/* User Session & Logout */}
          <div className="flex items-center space-x-4 border-l border-slate-850 pl-4 w-full md:w-auto justify-end">
            <div className="text-right">
              <span className="text-[9px] font-mono text-slate-500 uppercase block">Operador de Vendas</span>
              <span className="text-xs font-semibold text-slate-250 block max-w-[160px] truncate" title={user.email}>
                {user.email}
              </span>
              <span className={`text-[9px] font-bold font-mono ${user.isDemo ? 'text-amber-550' : 'text-emerald-450'}`}>
                {user.isDemo ? '• Offline / Simulação' : '• Nuvem Supabase'}
              </span>
            </div>

            {/* Light/Black mode selector */}
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="bg-slate-900 hover:bg-slate-805 border border-slate-800 text-slate-350 hover:text-amber-500 p-2 rounded-lg transition-all cursor-pointer flex items-center justify-center shadow-xs"
              title={theme === 'light' ? "Mudar para Modo Black" : "Mudar para Modo Light"}
              aria-label="Alternar Tema"
              id="theme-toggler-header"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
            </button>

            <button
              onClick={handleLogout}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-rose-400 hover:text-rose-300 p-2 rounded-lg transition-colors cursor-pointer"
              title="Terminar Sessão"
              id="logout-button-header"
            >
              <LogOut className="h-4 w-4" />
            </button>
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
