"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Users,
  Building2,
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Filter,
  Layers,
  Settings,
  ShieldAlert,
  HelpCircle,
  Lock,
  Unlock,
  Sparkles,
  CreditCard
} from "lucide-react";

// Types for Tenants
interface Tenant {
  id: string;
  nome_fantasia: string;
  razao_social: string;
  cnpj: string;
  plano: "bronze" | "prata" | "ouro";
  status_assinatura: "ativo" | "inadimplente" | "cancelado" | "trial";
  data_criacao: string;
  mrr: number;
}

export default function SuperadminDashboard() {
  // Initial Mock Data representing SaaS subscribers
  const [tenants, setTenants] = useState<Tenant[]>([
    {
      id: "1",
      nome_fantasia: "Barbearia Dom Carlone",
      razao_social: "Carlone Servicos de Barbearia LTDA",
      cnpj: "12.345.678/0001-90",
      plano: "ouro",
      status_assinatura: "ativo",
      data_criacao: "2025-10-15",
      mrr: 499.00
    },
    {
      id: "2",
      nome_fantasia: "Corte & Navalha Premium",
      razao_social: "Silva & Santos Estetica Masculina S/A",
      cnpj: "98.765.432/0001-21",
      plano: "prata",
      status_assinatura: "ativo",
      data_criacao: "2025-11-02",
      mrr: 299.00
    },
    {
      id: "3",
      nome_fantasia: "Viking Barber Club",
      razao_social: "Nordico Comercio e Estetica LTDA",
      cnpj: "45.888.123/0002-44",
      plano: "ouro",
      status_assinatura: "inadimplente",
      data_criacao: "2026-01-20",
      mrr: 499.00
    },
    {
      id: "4",
      nome_fantasia: "Barba Negra Pub",
      razao_social: "Blackbeard Entretenimento e Estetica EIRELI",
      cnpj: "31.222.987/0001-05",
      plano: "bronze",
      status_assinatura: "trial",
      data_criacao: "2026-07-01",
      mrr: 0.00
    },
    {
      id: "5",
      nome_fantasia: "Navalha de Ouro",
      razao_social: "Souza e Lima Barbearias Express LTDA",
      cnpj: "10.454.789/0001-88",
      plano: "prata",
      status_assinatura: "cancelado",
      data_criacao: "2026-03-10",
      mrr: 0.00
    },
    {
      id: "6",
      nome_fantasia: "Imperador Barber Shop",
      razao_social: "Imperador Studio de Beleza Masculina LTDA",
      cnpj: "55.666.777/0001-33",
      plano: "ouro",
      status_assinatura: "ativo",
      data_criacao: "2025-12-05",
      mrr: 499.00
    }
  ]);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string>("todos");
  const [selectedStatus, setSelectedStatus] = useState<string>("todos");
  
  // Notification Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);
  
  // Modal for new tenant state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTenant, setNewTenant] = useState({
    nome_fantasia: "",
    razao_social: "",
    cnpj: "",
    plano: "bronze" as Tenant["plano"],
    status_assinatura: "trial" as Tenant["status_assinatura"]
  });

  const showToast = (message: string, type: "success" | "info" | "warning" = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Toggle subscriber status manually
  const toggleTenantStatus = (id: string) => {
    setTenants(prev =>
      prev.map(t => {
        if (t.id === id) {
          const newStatus: Tenant["status_assinatura"] = 
            t.status_assinatura === "ativo" ? "cancelado" : "ativo";
          
          const newMrr = newStatus === "ativo" 
            ? (t.plano === "ouro" ? 499.00 : t.plano === "prata" ? 299.00 : 149.00)
            : 0.00;

          showToast(
            `${t.nome_fantasia} foi ${newStatus === "ativo" ? "reativado" : "suspenso"} com sucesso!`,
            newStatus === "ativo" ? "success" : "warning"
          );

          return { ...t, status_assinatura: newStatus, mrr: newMrr };
        }
        return t;
      })
    );
  };

  // Global calculations based on state
  const globalMetrics = useMemo(() => {
    const activeTenantsList = tenants.filter(t => t.status_assinatura === "ativo" || t.status_assinatura === "trial");
    const mrrTotal = tenants.reduce((acc, curr) => acc + curr.mrr, 0);
    // Estimated user counts for dashboard context
    const totalUsers = tenants.length * 15 + 160; 

    return {
      mrr: mrrTotal,
      activeTenants: activeTenantsList.length,
      totalUsers: totalUsers
    };
  }, [tenants]);

  // Filtered tenants list
  const filteredTenants = useMemo(() => {
    return tenants.filter(t => {
      const matchesSearch = 
        t.nome_fantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.razao_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.cnpj.includes(searchTerm);
      
      const matchesPlan = selectedPlan === "todos" || t.plano === selectedPlan;
      const matchesStatus = selectedStatus === "todos" || t.status_assinatura === selectedStatus;

      return matchesSearch && matchesPlan && matchesStatus;
    });
  }, [tenants, searchTerm, selectedPlan, selectedStatus]);

  // Handle new tenant creation submit
  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTenant.nome_fantasia || !newTenant.cnpj) {
      showToast("Por favor, preencha os campos obrigatórios.", "warning");
      return;
    }

    const createdTenant: Tenant = {
      id: String(tenants.length + 1),
      nome_fantasia: newTenant.nome_fantasia,
      razao_social: newTenant.razao_social || newTenant.nome_fantasia + " LTDA",
      cnpj: newTenant.cnpj,
      plano: newTenant.plano,
      status_assinatura: newTenant.status_assinatura,
      data_criacao: new Date().toISOString().split("T")[0],
      mrr: newTenant.status_assinatura === "ativo" 
        ? (newTenant.plano === "ouro" ? 499.00 : newTenant.plano === "prata" ? 299.00 : 149.00)
        : 0.00
    };

    setTenants(prev => [createdTenant, ...prev]);
    setIsModalOpen(false);
    showToast(`Barbearia "${newTenant.nome_fantasia}" cadastrada com sucesso!`, "success");
    setNewTenant({
      nome_fantasia: "",
      razao_social: "",
      cnpj: "",
      plano: "bronze",
      status_assinatura: "trial"
    });
  };

  return (
    <div className="min-h-screen bg-[#080808] text-zinc-100 flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl border glass-panel shadow-2xl animate-bounce">
          {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          {toast.type === "warning" && <XCircle className="w-5 h-5 text-amber-500" />}
          {toast.type === "info" && <AlertCircle className="w-5 h-5 text-gold-500" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header bar */}
      <header className="border-b border-zinc-900 bg-[#0c0c0c] sticky top-0 z-40 backdrop-blur-md bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-600 to-gold-400 flex items-center justify-center shadow-lg shadow-gold-500/10">
              <ShieldAlert className="w-5 h-5 text-[#080808]" />
            </div>
            <div>
              <span className="text-xs font-semibold tracking-widest text-gold-500 uppercase block">SaaS Panel</span>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Hubly Pro <span className="text-zinc-600 font-normal">|</span> <span className="text-gold-400">Superadmin</span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/40 text-xs text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Vercel Production Node
            </div>
            <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
              <div className="w-9 h-9 rounded-full bg-zinc-800 border border-gold-500/20 flex items-center justify-center text-xs font-bold text-gold-400">
                SA
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs text-zinc-400 font-medium">Logado como</p>
                <p className="text-sm font-semibold text-zinc-200">Rodolfo Santiago</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Global Banner */}
        <div className="mb-8 rounded-2xl glass-panel p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 border-gold-500/10">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gold-500/5 rounded-full blur-[100px] pointer-events-none"></div>
          <div>
            <div className="flex items-center gap-2 text-gold-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              Gestão Centralizada de Assinantes
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Visão Geral da Rede SaaS
            </h2>
            <p className="text-zinc-400 max-w-xl mt-2 text-sm">
              Monitore o faturamento consolidado de planos, a saúde das assinaturas de barbearias ativas e configure restrições globais de Row Level Security (RLS).
            </p>
          </div>
          <div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-gold-600 to-gold-400 text-[#080808] font-bold text-sm hover:from-gold-500 hover:to-gold-300 transition-all shadow-lg shadow-gold-500/15 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Plus className="w-4 h-4 text-[#080808]" />
              Cadastrar Barbearia
            </button>
          </div>
        </div>

        {/* Global Metrics Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* MRR Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/15 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-gold-400" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">MRR Total</p>
            <p className="text-3xl font-extrabold text-white mt-4 tracking-tight">
              {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(globalMetrics.mrr)}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/10">+14.2%</span>
              <span className="text-zinc-500">em relação ao mês anterior</span>
            </div>
          </div>

          {/* Active Tenants Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-gold-400" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Barbearias Ativas</p>
            <p className="text-3xl font-extrabold text-white mt-4 tracking-tight">
              {globalMetrics.activeTenants} <span className="text-sm font-normal text-zinc-400">/ {tenants.length} total</span>
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-semibold border border-zinc-700">{tenants.filter(t => t.status_assinatura === "trial").length} em Trial</span>
              <span className="text-zinc-500">contas ativas faturando</span>
            </div>
          </div>

          {/* Total Registered Users Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
              <Users className="w-5 h-5 text-gold-400" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Usuários Totais</p>
            <p className="text-3xl font-extrabold text-white mt-4 tracking-tight">
              {globalMetrics.totalUsers.toLocaleString("pt-BR")}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/10">+280 este mês</span>
              <span className="text-zinc-500">incluindo clientes & profissionais</span>
            </div>
          </div>

        </section>

        {/* Filters and List */}
        <section className="glass-panel rounded-2xl overflow-hidden mb-12">
          
          {/* Table Toolbar */}
          <div className="p-6 border-b border-zinc-900 bg-zinc-900/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-zinc-900 text-zinc-400">
                <Layers className="w-5 h-5 text-gold-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Contas e Clientes SaaS</h3>
                <p className="text-xs text-zinc-400">Listagem de clientes com controle manual de suspensão de serviços</p>
              </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Search */}
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Buscar por nome, CNPJ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#0d0d0d] text-zinc-200 text-sm pl-10 pr-4 py-2.5 rounded-xl border border-zinc-800 focus:border-gold-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Plan Filter */}
              <div className="relative">
                <select
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="bg-[#0d0d0d] text-zinc-300 text-sm pl-3 pr-8 py-2.5 rounded-xl border border-zinc-800 focus:border-gold-500 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="todos">Todos Planos</option>
                  <option value="ouro">Ouro</option>
                  <option value="prata">Prata</option>
                  <option value="bronze">Bronze</option>
                </select>
                <Filter className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-3.5 pointer-events-none" />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="bg-[#0d0d0d] text-zinc-300 text-sm pl-3 pr-8 py-2.5 rounded-xl border border-zinc-800 focus:border-gold-500 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="todos">Todos Status</option>
                  <option value="ativo">Ativo</option>
                  <option value="inadimplente">Inadimplente</option>
                  <option value="cancelado">Suspenso / Cancelado</option>
                  <option value="trial">Trial</option>
                </select>
                <Filter className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-3.5 pointer-events-none" />
              </div>

            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950/20 text-zinc-400 text-xs font-semibold tracking-wider">
                  <th className="py-4 px-6">Nome da Barbearia / CNPJ</th>
                  <th className="py-4 px-6">Plano Contratado</th>
                  <th className="py-4 px-6">Assinatura Status</th>
                  <th className="py-4 px-6">Faturamento Mensal</th>
                  <th className="py-4 px-6 text-right">Ação Operacional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-950">
                {filteredTenants.length > 0 ? (
                  filteredTenants.map((tenant) => (
                    <tr 
                      key={tenant.id} 
                      className="hover:bg-zinc-900/20 transition-all duration-150 group"
                    >
                      {/* Name / CNPJ info */}
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white group-hover:text-gold-400 transition-colors">
                          {tenant.nome_fantasia}
                        </div>
                        <div className="text-xs text-zinc-500 font-mono mt-0.5">
                          {tenant.razao_social}
                        </div>
                        <div className="text-xs text-zinc-500 font-mono mt-0.5">
                          CNPJ: {tenant.cnpj}
                        </div>
                      </td>

                      {/* Plan badge */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5">
                          {tenant.plano === "ouro" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              <Sparkles className="w-3 h-3" />
                              Ouro
                            </span>
                          )}
                          {tenant.plano === "prata" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-zinc-400/10 text-zinc-300 border border-zinc-500/20">
                              Prata
                            </span>
                          )}
                          {tenant.plano === "bronze" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-900/10 text-amber-700 border border-amber-900/20">
                              Bronze
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status indicator */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          {tenant.status_assinatura === "ativo" && (
                            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              Ativo
                            </span>
                          )}
                          {tenant.status_assinatura === "trial" && (
                            <span className="flex items-center gap-1.5 text-xs text-blue-400 font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                              Trial
                            </span>
                          )}
                          {tenant.status_assinatura === "inadimplente" && (
                            <span className="flex items-center gap-1.5 text-xs text-amber-500 font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                              Atrasado
                            </span>
                          )}
                          {tenant.status_assinatura === "cancelado" && (
                            <span className="flex items-center gap-1.5 text-xs text-rose-500 font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                              Suspenso
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Faturamento MRR */}
                      <td className="py-4 px-6 font-mono text-sm font-semibold text-zinc-300">
                        {tenant.mrr > 0 
                          ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(tenant.mrr)
                          : "—"
                        }
                      </td>

                      {/* Custom Action toggle */}
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => toggleTenantStatus(tenant.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                            tenant.status_assinatura === "ativo"
                              ? "bg-rose-950/20 border-rose-900/30 text-rose-400 hover:bg-rose-900/30"
                              : "bg-emerald-950/20 border-emerald-900/30 text-emerald-400 hover:bg-emerald-900/30"
                          }`}
                        >
                          {tenant.status_assinatura === "ativo" ? (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              Suspender Conta
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5" />
                              Reativar Conta
                            </>
                          )}
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-zinc-500 text-sm">
                      Nenhum assinante encontrado correspondendo aos filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Table footer */}
          <div className="p-6 border-t border-zinc-900 text-xs text-zinc-500 flex justify-between items-center">
            <span>Exibindo {filteredTenants.length} de {tenants.length} contas cadastradas.</span>
            <span className="flex items-center gap-1 text-zinc-400">
              <CreditCard className="w-3.5 h-3.5 text-gold-500" />
              Processado via Supabase PostgreSQL e Vercel Edge Server.
            </span>
          </div>

        </section>
      </main>

      {/* Modal - Cadastro de Nova Barbearia */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020202]/85 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0d0d0d] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-gold-400" />
                <h3 className="text-lg font-bold text-white">Cadastrar Barbearia</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTenant} className="p-6 space-y-4">
              {/* Nome Fantasia */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Nome Fantasia *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Barber Club 88"
                  value={newTenant.nome_fantasia}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, nome_fantasia: e.target.value }))}
                  className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                />
              </div>

              {/* Razao Social */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Razão Social
                </label>
                <input
                  type="text"
                  placeholder="Ex: Studio 88 Servicos LTDA"
                  value={newTenant.razao_social}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, razao_social: e.target.value }))}
                  className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                />
              </div>

              {/* CNPJ */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  CNPJ *
                </label>
                <input
                  type="text"
                  required
                  placeholder="XX.XXX.XXX/XXXX-XX"
                  value={newTenant.cnpj}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, cnpj: e.target.value }))}
                  className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none font-mono"
                />
              </div>

              {/* Plano & Status Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Plano SaaS
                  </label>
                  <select
                    value={newTenant.plano}
                    onChange={(e) => setNewTenant(prev => ({ ...prev, plano: e.target.value as Tenant["plano"] }))}
                    className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                  >
                    <option value="bronze">Bronze (R$ 149)</option>
                    <option value="prata">Prata (R$ 299)</option>
                    <option value="ouro">Ouro (R$ 499)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Status Inicial
                  </label>
                  <select
                    value={newTenant.status_assinatura}
                    onChange={(e) => setNewTenant(prev => ({ ...prev, status_assinatura: e.target.value as Tenant["status_assinatura"] }))}
                    className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                  >
                    <option value="trial">Trial (Teste)</option>
                    <option value="ativo">Ativo</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold border border-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-lg bg-gradient-to-r from-gold-600 to-gold-400 text-[#080808] hover:from-gold-500 hover:to-gold-300 transition-all shadow-md shadow-gold-500/10 cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer console */}
      <footer className="border-t border-zinc-900 bg-[#050505] py-6 text-center text-xs text-zinc-600 mt-auto">
        <p>Hubly Pro Barbearia SaaS Console © {new Date().getFullYear()} — Licenciado para Rodolfo Santiago.</p>
        <p className="mt-1 font-mono text-[10px] text-zinc-700">Database Engine version: PostgreSQL 16 (Supabase API RLS enabled)</p>
      </footer>
    </div>
  );
}
