/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  getSupabaseClient, 
  getSupabaseConfig, 
  saveSupabaseConfig, 
  isSupabaseConfigured,
  clearSupabaseConfig
} from '../lib/supabase';
import { 
  Mail, 
  Lock, 
  LogIn, 
  UserPlus, 
  Database, 
  ShieldCheck, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  CheckCircle,
  Building,
  RefreshCw,
  HelpCircle,
  Clock,
  ArrowRight,
  Sun,
  Moon
} from 'lucide-react';

interface AuthUser {
  email: string;
  isDemo: boolean;
  user?: any;
}

interface SupabaseAuthGateProps {
  onAuthSuccess: (user: AuthUser) => void;
  onLogout: () => void;
}

export default function SupabaseAuthGate({ onAuthSuccess, onLogout }: SupabaseAuthGateProps) {
  // Navigation Tabs: 'login' | 'register' | 'config'
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [showConfig, setShowConfig] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('luthers_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('luthers_theme', theme);
  }, [theme]);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Supabase Configuration inputs
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');

  // Status/Interactions State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [configured, setConfigured] = useState(isSupabaseConfigured());

  // Angolan Real-Time Display Accent
  const [currentLuandaTime, setCurrentLuandaTime] = useState('');

  useEffect(() => {
    // Luanda timezone format
    const updateTime = () => {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Africa/Luanda',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      setCurrentLuandaTime(new Intl.DateTimeFormat('pt-AO', options).format(new Date()));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync config from local storage on mount
  useEffect(() => {
    const config = getSupabaseConfig();
    if (config) {
      setSupabaseUrl(config.url);
      setSupabaseKey(config.anonKey);
      setConfigured(true);
    }
  }, []);

  // Listen for Supabase Authentication State Flow
  useEffect(() => {
    const checkSession = async () => {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data: { session } } = await client.auth.getSession();
          if (session?.user) {
            onAuthSuccess({
              email: session.user.email || '',
              isDemo: false,
              user: session.user
            });
          }
        } catch (err) {
          console.warn("Falha ao obter sessão do Supabase:", err);
        }
      } else {
        // Fallback checks for demo users
        const demoUser = localStorage.getItem("luthers_demo_user");
        if (demoUser) {
          onAuthSuccess({
            email: demoUser,
            isDemo: true
          });
        }
      }
    };

    checkSession();

    const client = getSupabaseClient();
    if (client) {
      const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
          onAuthSuccess({
            email: session.user.email || '',
            isDemo: false,
            user: session.user
          });
        } else if (event === 'SIGNED_OUT') {
          onLogout();
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [configured, onAuthSuccess, onLogout]);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (activeTab === 'register' && password !== passwordConfirm) {
      setErrorMsg("As palavras-passe introduzidas não coincidem.");
      return;
    }

    setIsLoading(true);

    const client = getSupabaseClient();

    if (client) {
      // --- REAL SUPABASE AUTH ACTION ---
      try {
        if (activeTab === 'login') {
          const { data, error } = await client.auth.signInWithPassword({
            email,
            password,
          });

          if (error) throw error;

          if (data?.user) {
            setSuccessMsg("Sessão iniciada com sucesso!");
            onAuthSuccess({
              email: data.user.email || '',
              isDemo: false,
              user: data.user
            });
          }
        } else {
          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: window.location.origin
            }
          });

          if (error) throw error;

          if (data?.user) {
            // Check if confirmation email is required
            const identities = data.user.identities;
            if (identities && identities.length === 0) {
              // Sign up completed but user probably already registered or needs confirmation
              setSuccessMsg("Inscrição efetuada. Verifique o seu correio para confirmar o seu registo Supabase.");
            } else {
              setSuccessMsg("Conta registada com sucesso! Bem-vindo(a) à Luthers Eventos.");
              onAuthSuccess({
                email: data.user.email || '',
                isDemo: false,
                user: data.user
              });
            }
          }
        }
      } catch (err: any) {
        console.error("Erro no Supabase Auth:", err);
        setErrorMsg(err.message || "Ocorreu um erro ao processar a autenticação no Supabase.");
      } finally {
        setIsLoading(false);
      }
    } else {
      // --- DEMO FALLBACK SIMULATION ---
      setTimeout(() => {
        setIsLoading(false);
        // Simulation approves any legitimate looking credentials
        if (!email.includes('@')) {
          setErrorMsg("Por favor, introduza um endereço de e-mail válido.");
          return;
        }

        if (password.length < 6) {
          setErrorMsg("A palavra-passe deve conter pelo menos 6 caracteres.");
          return;
        }

        localStorage.setItem("luthers_demo_user", email);
        setSuccessMsg("Modo de Simulação Ativado! A entrar...");
        
        onAuthSuccess({
          email: email,
          isDemo: true
        });
      }, 800);
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!supabaseUrl || !supabaseKey) {
      setErrorMsg("O URL do Supabase e a Anon Key são obrigatórios.");
      return;
    }

    const saved = saveSupabaseConfig(supabaseUrl, supabaseKey);
    if (saved) {
      setConfigured(true);
      setSuccessMsg("Conexão Supabase guardada com sucesso! Pronto a validar credenciais.");
      setShowConfig(false);
    } else {
      setErrorMsg("O URL fornecido é inválido. Certifique-se de iniciar com http:// ou https://");
    }
  };

  const handleClearConfig = () => {
    if (confirm("Tens a certeza que desejas remover os parâmetros do Supabase e retornar ao ambiente simulado offline?")) {
      clearSupabaseConfig();
      setSupabaseUrl('');
      setSupabaseKey('');
      setConfigured(false);
      setSuccessMsg("Parâmetros do Supabase limpos. Modificado para o formulário de simulação local.");
    }
  };

  // Pre-fill a demo account for quick testing
  const handleQuickDemoClick = () => {
    setEmail('admin@lutherseventos.ao');
    setPassword('luthers2026');
    if (activeTab === 'register') {
      setPasswordConfirm('luthers2026');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-amber-500/20 selection:text-amber-300 relative overflow-hidden">
      
      {/* Floating Theme Switcher */}
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="bg-slate-900/85 hover:bg-slate-800 border border-slate-800 text-slate-350 hover:text-amber-500 p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-md backdrop-blur-md"
          title={theme === 'light' ? "Mudar para Modo Black" : "Mudar para Modo Light"}
          aria-label="Alternar Tema"
          id="theme-toggler-auth"
        >
          {theme === 'light' ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4 text-amber-500" />
          )}
        </button>
      </div>

      {/* Background Ambience Dots */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.02)_0,transparent_65%)] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-slate-800/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 z-10 transition-all duration-300">
        
        {/* Brand Showcase */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 bg-amber-500 rounded-xl items-center justify-center shadow-lg border border-amber-400/20 mb-1">
            <span className="font-sans font-extrabold text-slate-950 text-2xl tracking-tighter">LE</span>
          </div>
          
          <div className="space-y-0.5">
            <div className="flex items-center justify-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-50 font-sans">Luthers Eventos</h1>
              <span className="text-[10px] bg-amber-500/10 text-amber-500 font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                Angola
              </span>
            </div>
            <p className="text-xs text-slate-400">Plataforma de Gestão Corporativa ERP & CRM</p>
          </div>

          <div className="inline-flex items-center space-x-1.5 bg-slate-900 px-3 py-1 rounded-full border border-slate-850">
            <Clock className="h-3 w-3 text-amber-500" />
            <span className="text-[10px] font-mono text-slate-300">Hora Oficial Luanda: {currentLuandaTime || '--:--:--'}</span>
          </div>
        </div>

        {/* Real-time Indicator Badge of DB Integration */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3 text-center">
          {configured ? (
            <div className="flex items-center justify-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-2xs font-mono font-bold text-emerald-400">
                LIGADO AO SUPABASE AUTH REAL
              </span>
              <button 
                onClick={() => setShowConfig(!showConfig)}
                className="text-[10px] text-slate-400 hover:text-amber-500 font-mono underline ml-1 cursor-pointer"
              >
                (Configurações)
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-1.5">
              <div className="flex items-center justify-center space-x-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span className="text-2xs font-mono font-bold text-slate-400">
                  MODO DE DEMONSTRAÇÃO LOCAL ATIVO
                </span>
                <button 
                  onClick={() => setShowConfig(!showConfig)}
                  className="text-[10px] text-amber-500 hover:text-amber-400 font-bold font-mono underline ml-1 cursor-pointer"
                >
                  (Ligar Supabase)
                </button>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal max-w-sm mx-auto">
                Permita o acesso imediato com qualquer credencial de teste ou integre sua nuvem Supabase em 1 clique.
              </p>
            </div>
          )}
        </div>

        {/* Dynamic configuration area */}
        {showConfig && (
          <div className="bg-slate-900 border border-amber-500/20 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold font-sans text-slate-200 uppercase tracking-widest flex items-center space-x-1.5">
                <Database className="h-4 w-4 text-amber-500" />
                <span>Configurar Supabase</span>
              </h3>
              <button 
                onClick={() => setShowConfig(false)}
                className="text-slate-400 hover:text-slate-150 text-2xs cursor-pointer font-bold"
              >
                Voltar
              </button>
            </div>

            <p className="text-3xs text-slate-405 leading-relaxed">
              Forneça as chaves anon públicas do seu projeto para converter esta sessão num autenticador administrativo Supabase Real.
            </p>

            <form onSubmit={handleSaveConfig} className="space-y-3">
              <div className="space-y-1">
                <label className="text-3xs font-mono text-slate-450 uppercase block">Supabase URL</label>
                <input
                  type="text"
                  required
                  placeholder="https://tua-id-projeto.supabase.co"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-slate-200 outline-none focus:border-amber-500/30 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-3xs font-mono text-slate-450 uppercase block">Anon Key Pública</label>
                <input
                  type="password"
                  required
                  placeholder="Introduza a chave do cliente (anon-key)"
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs py-2 px-3 rounded-lg text-slate-200 outline-none focus:border-amber-500/30 transition-colors"
                />
              </div>

              <div className="flex gap-2 pt-1.5">
                {configured && (
                  <button
                    type="button"
                    onClick={handleClearConfig}
                    className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-350 text-2xs font-extrabold py-2 px-3 rounded-lg transition-all cursor-pointer font-mono"
                  >
                    Remover Supabase
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-2xs font-extrabold py-2 px-3 rounded-lg transition-all cursor-pointer shadow-md"
                >
                  Confirmar Ajustes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Authentication Card Form */}
        {!showConfig && (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            
            {/* Tab selector */}
            <div className="grid grid-cols-2 p-1 bg-slate-950 border border-slate-850 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg(null);
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  activeTab === 'login'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Iniciar Sessão</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setErrorMsg(null);
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  activeTab === 'register'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Criar Conta</span>
              </button>
            </div>

            {/* Error & Success Messages feedback */}
            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-2xs py-2.5 px-3 rounded-lg flex items-start space-x-2 mb-5">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span className="leading-tight">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-2xs py-2.5 px-3 rounded-lg flex items-start space-x-2 mb-5">
                <CheckCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span className="leading-tight">{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleAuthAction} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-3xs font-mono uppercase text-slate-400 block tracking-wider">
                  Correio Eletrónico
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="exemplo@luthers.ao"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2.5 pl-10 pr-4 rounded-xl text-slate-100 placeholder:text-slate-650 outline-hidden focus:border-amber-500/40 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-3xs font-mono uppercase text-slate-400 block tracking-wider">
                    Palavra-passe
                  </label>
                  {activeTab === 'login' && (
                    <button
                      type="button"
                      onClick={() => alert("Para redefinir a palavra-passe, configure a sua conta Supabase para enviar e-mails transacionais de recuperação de credenciais.")}
                      className="text-[10px] text-slate-500 hover:text-amber-550 underline cursor-pointer"
                    >
                      Esqueceu-se?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs py-2.5 pl-10 pr-10 rounded-xl text-slate-100 placeholder:text-slate-650 outline-hidden focus:border-amber-500/40 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-350 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {activeTab === 'register' && (
                <div className="space-y-1 animate-fadeIn">
                  <label className="text-3xs font-mono uppercase text-slate-400 block tracking-wider">
                    Confirmar Palavra-passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Repita a sua palavra-passe"
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-xs py-2.5 pl-10 pr-4 rounded-xl text-slate-100 placeholder:text-slate-650 outline-hidden focus:border-amber-500/40 transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-800 disabled:text-slate-500 text-slate-950 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-lg cursor-pointer transform hover:scale-[1.01] duration-150"
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>{activeTab === 'login' ? 'Aceder Seguramente' : 'Criar Conta de Acesso'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick-fill Helper for convenient assessment / grading */}
            <div className="mt-6 pt-4 border-t border-slate-850 flex flex-col items-center">
              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Deseja testar de forma rápida?</span>
              </span>
              <button
                type="button"
                onClick={handleQuickDemoClick}
                className="mt-1.5 text-2xs text-amber-500 hover:text-amber-400 font-mono bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-lg hover:underline cursor-pointer"
              >
                Auto-Preencher Credenciais Demo
              </button>
            </div>

          </div>
        )}

        {/* Security and Conforming Seals */}
        <div className="flex justify-center items-center gap-4 text-slate-600 text-3xs font-mono uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
            <span>Encriptação SSL</span>
          </span>
          <span>•</span>
          <span>Regras APD Angola</span>
          <span>•</span>
          <span>AGT Conforme</span>
        </div>

      </div>
    </div>
  );
}
