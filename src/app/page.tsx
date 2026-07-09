import Link from "next/link";
import { ShieldAlert, Scissors, Sparkles, Database, Code, Globe, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#080808] text-zinc-100 flex flex-col font-sans relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gold-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-gold-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Hero Header */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 flex flex-col justify-center items-center text-center">
        
        {/* Hubly Pro SaaS Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-gold-500/20 bg-gold-950/15 text-xs text-gold-400 font-bold uppercase tracking-wider mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          Módulo SaaS Barbearia Multi-Tenant
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Hubly Pro <span className="text-gold-400">SaaS Suite</span>
        </h1>
        <p className="text-zinc-400 max-w-2xl mt-4 text-base sm:text-lg">
          Arquitetura SaaS robusta de alta performance. Desenvolvido com isolamento absoluto de dados via Row Level Security (RLS) no Supabase, estilizado com Tailwind CSS moderno e pronto para deploy na Vercel.
        </p>

        {/* Selection Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mt-16">
          
          {/* Card 1: Superadmin Console */}
          <Link 
            href="/superadmin"
            className="group relative flex flex-col p-8 rounded-3xl glass-panel glass-panel-hover text-left overflow-hidden border border-zinc-800 hover:border-gold-500/20"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/5 rounded-full blur-[30px] group-hover:bg-gold-500/10 transition-all"></div>
            <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-6 h-6 text-gold-400" />
            </div>
            
            <h2 className="text-xl font-bold text-white group-hover:text-gold-400 transition-colors flex items-center gap-2">
              Console Superadmin
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-gold-400 group-hover:translate-x-1 transition-all" />
            </h2>
            <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed flex-1">
              Painel operacional global da plataforma. Monitore faturamento recorrente (MRR), planos contratados por barbearias, suspenda ou ative contas manualmente e gerencie a base total.
            </p>
            
            <div className="mt-6 pt-4 border-t border-zinc-900/60 text-xs text-zinc-500 font-medium flex items-center gap-1.5">
              <span>Acesso restrito</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>role: 'superadmin'</span>
            </div>
          </Link>

          {/* Card 2: Tenant Dashboard */}
          <Link 
            href="/tenant"
            className="group relative flex flex-col p-8 rounded-3xl glass-panel glass-panel-hover text-left overflow-hidden border border-zinc-800 hover:border-gold-500/20"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/5 rounded-full blur-[30px] group-hover:bg-gold-500/10 transition-all"></div>
            <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Scissors className="w-6 h-6 text-gold-400" />
            </div>
            
            <h2 className="text-xl font-bold text-white group-hover:text-gold-400 transition-colors flex items-center gap-2">
              Painel do Gestor (Tenant)
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-gold-400 group-hover:translate-x-1 transition-all" />
            </h2>
            <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed flex-1">
              Visão administrativa de uma barbearia específica. Veja faturamento local do dia, controle a taxa de ocupação, filtre horários por barbeiro e gerencie a agenda visual de agendamentos.
            </p>
            
            <div className="mt-6 pt-4 border-t border-zinc-900/60 text-xs text-zinc-500 font-medium flex items-center gap-1.5">
              <span>Isolado por tenant_id</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>role: 'tenant_admin' | 'barber'</span>
            </div>
          </Link>

        </div>

        {/* Tech Stack Specs */}
        <section className="mt-20 w-full max-w-4xl border-t border-zinc-900 pt-10">
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest text-center mb-6">
            Especificações de Infraestrutura
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            <div className="p-4 rounded-xl bg-[#0c0c0c] border border-zinc-900">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Database className="w-4 h-4 text-gold-400" />
                Supabase PostgreSQL
              </div>
              <p className="text-xs text-zinc-500 mt-1.5">
                Isolamento total com Row Level Security (RLS) restritivo. Trigger automático para sincronizar usuários do Auth.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0c0c0c] border border-zinc-900">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Code className="w-4 h-4 text-gold-400" />
                React / Next.js
              </div>
              <p className="text-xs text-zinc-500 mt-1.5">
                Roteamento App Router moderno. Interfaces ricas e otimizadas com componentes interativos no lado do cliente.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0c0c0c] border border-zinc-900">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Globe className="w-4 h-4 text-gold-400" />
                Vercel Deploy
              </div>
              <p className="text-xs text-zinc-500 mt-1.5">
                Pronto para variáveis de ambiente (Supabase URL, Anon Key, Service Role Key) e Edge Serverless execution.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-[#050505] py-6 text-center text-xs text-zinc-600">
        <p>Hubly Pro - Módulo Barbearia Multi-Tenant SaaS © {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
