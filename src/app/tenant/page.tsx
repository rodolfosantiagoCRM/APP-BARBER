"use client";

import React, { useState, useMemo } from "react";
import {
  Calendar,
  DollarSign,
  UserCheck,
  Clock,
  Plus,
  Menu,
  X,
  ChevronRight,
  SlidersHorizontal,
  Sparkles,
  Scissors,
  Users,
  Compass,
  Settings,
  LogOut,
  BarChart3,
  Check,
  XCircle,
  AlertTriangle
} from "lucide-react";

// Types
interface Appointment {
  id: string;
  client_name: string;
  barber_name: string;
  service_name: string;
  price: number;
  time: string; // e.g. "09:00"
  duration: number; // in minutes
  status: "pendente" | "confirmado" | "concluido" | "cancelado";
}

export default function TenantDashboard() {
  // Sidebar state for mobile responsiveness
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Current logged-in tenant info (Mocked as if fetched via auth session where user.tenant_id = 1)
  const tenantInfo = {
    id: "1",
    nome_fantasia: "Barbearia Dom Carlone",
    plano: "Ouro",
    logo_letter: "D"
  };

  // Mock staff list for filters
  const barbers = ["Todos", "Carlos 'Dom' Carlone", "Marcos Barber", "Diego Hair", "Thiago Silva"];
  const [selectedBarberFilter, setSelectedBarberFilter] = useState("Todos");

  // Initial appointments of the day (filtered for tenant_id = 1)
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: "app-1",
      client_name: "Guilherme Siqueira",
      barber_name: "Carlos 'Dom' Carlone",
      service_name: "Corte Degradê & Selagem",
      price: 90.00,
      time: "08:00",
      duration: 50,
      status: "concluido"
    },
    {
      id: "app-2",
      client_name: "Arthur Pendragon",
      barber_name: "Marcos Barber",
      service_name: "Barba Terapia com Toalha Quente",
      price: 55.00,
      time: "09:00",
      duration: 30,
      status: "concluido"
    },
    {
      id: "app-3",
      client_name: "Felipe Bronze",
      barber_name: "Diego Hair",
      service_name: "Corte na Tesoura + Pigmentação",
      price: 80.00,
      time: "10:30",
      duration: 45,
      status: "confirmado"
    },
    {
      id: "app-4",
      client_name: "Rodrigo Faro",
      barber_name: "Thiago Silva",
      service_name: "Combo Imperial (Cabelo, Barba, Sobrancelha)",
      price: 130.00,
      time: "11:00",
      duration: 80,
      status: "confirmado"
    },
    {
      id: "app-5",
      client_name: "Matheus Solano",
      barber_name: "Carlos 'Dom' Carlone",
      service_name: "Corte Clássico & Lavagem",
      price: 70.00,
      time: "14:00",
      duration: 40,
      status: "confirmado"
    },
    {
      id: "app-6",
      client_name: "Lucas Penteado",
      barber_name: "Diego Hair",
      service_name: "Corte de Cabelo Simples",
      price: 50.00,
      time: "15:30",
      duration: 30,
      status: "pendente"
    },
    {
      id: "app-7",
      client_name: "Roberto Carlos",
      barber_name: "Marcos Barber",
      service_name: "Barba e Hidratação de Bigode",
      price: 45.00,
      time: "17:00",
      duration: 30,
      status: "pendente"
    },
    {
      id: "app-8",
      client_name: "Enzo Gabriel",
      barber_name: "Thiago Silva",
      service_name: "Corte Infantil Decorado",
      price: 65.00,
      time: "18:30",
      duration: 45,
      status: "cancelado"
    }
  ]);

  // Appointment creation states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newApp, setNewApp] = useState({
    client_name: "",
    barber_name: barbers[1], // default to first real barber
    service_name: "Corte Clássico",
    price: 60.00,
    time: "12:00",
    duration: 30
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    if (selectedBarberFilter === "Todos") {
      return appointments;
    }
    return appointments.filter(app => app.barber_name === selectedBarberFilter);
  }, [appointments, selectedBarberFilter]);

  // Calculations for KPI Cards
  const stats = useMemo(() => {
    // Total bookings excluding cancelled
    const activeApps = appointments.filter(a => a.status !== "cancelado");
    const totalRevenue = activeApps.reduce((sum, item) => sum + item.price, 0);
    const completedApps = appointments.filter(a => a.status === "concluido").length;
    
    // Occupancy estimation (Max 12 slots of 45m per barber per day. Let's say 4 barbers = 48 slots)
    const totalSlots = 36; 
    const occupancyRate = Math.round((activeApps.length / totalSlots) * 100);

    return {
      revenue: totalRevenue,
      occupancy: occupancyRate > 100 ? 100 : occupancyRate,
      bookingsCount: activeApps.length,
      completedCount: completedApps
    };
  }, [appointments]);

  // Toggle/Update appointment status
  const updateAppointmentStatus = (id: string, newStatus: Appointment["status"]) => {
    setAppointments(prev =>
      prev.map(app => (app.id === id ? { ...app, status: newStatus } : app))
    );
    
    const target = appointments.find(a => a.id === id);
    if (target) {
      let msg = `Agendamento de ${target.client_name} foi marcado como ${newStatus}.`;
      if (newStatus === "concluido") msg = `Serviço de ${target.client_name} finalizado! Faturamento computado.`;
      showToast(msg);
    }
  };

  // Create new appointment handler
  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApp.client_name) {
      showToast("Por favor, preencha o nome do cliente.");
      return;
    }

    const created: Appointment = {
      id: `app-${Date.now()}`,
      client_name: newApp.client_name,
      barber_name: newApp.barber_name,
      service_name: newApp.service_name,
      price: Number(newApp.price),
      time: newApp.time,
      duration: newApp.duration,
      status: "confirmado"
    };

    // Sort by time
    setAppointments(prev => {
      const updated = [...prev, created];
      return updated.sort((a, b) => a.time.localeCompare(b.time));
    });

    setIsModalOpen(false);
    showToast(`Agendamento realizado para ${newApp.client_name} às ${newApp.time}!`);
    setNewApp({
      client_name: "",
      barber_name: barbers[1],
      service_name: "Corte Clássico",
      price: 60.00,
      time: "12:00",
      duration: 30
    });
  };

  return (
    <div className="min-h-screen bg-[#080808] text-zinc-100 flex flex-col md:flex-row font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl border glass-panel shadow-2xl animate-fade-in">
          <Sparkles className="w-5 h-5 text-gold-500" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* MOBILE HEADER BAR */}
      <header className="md:hidden w-full h-16 bg-[#0c0c0c] border-b border-zinc-900 px-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-600 to-gold-400 flex items-center justify-center font-bold text-[#080808] text-sm">
            {tenantInfo.logo_letter}
          </div>
          <span className="font-bold text-white text-sm">{tenantInfo.nome_fantasia}</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg bg-zinc-900 text-gold-400 hover:text-white"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION */}
      <aside 
        className={`w-64 bg-[#0c0c0c] border-r border-zinc-900 flex flex-col fixed md:sticky top-0 h-[calc(100vh-4rem)] md:h-screen z-40 transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Sidebar Brand header */}
        <div className="p-6 border-b border-zinc-900 hidden md:flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-600 to-gold-400 flex items-center justify-center font-extrabold text-[#080808] text-lg shadow-md shadow-gold-500/10">
            {tenantInfo.logo_letter}
          </div>
          <div>
            <h2 className="font-bold text-white text-sm leading-tight">{tenantInfo.nome_fantasia}</h2>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] text-gold-400 font-semibold uppercase tracking-wider">Plano {tenantInfo.plano}</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-gold-950/30 to-transparent text-gold-400 border border-gold-500/10 text-sm font-semibold">
            <Calendar className="w-4 h-4 text-gold-500" />
            Agenda Visual
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900/50 transition-colors text-sm font-semibold">
            <Scissors className="w-4 h-4" />
            Serviços
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900/50 transition-colors text-sm font-semibold">
            <Users className="w-4 h-4" />
            Profissionais
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900/50 transition-colors text-sm font-semibold">
            <BarChart3 className="w-4 h-4" />
            Relatórios
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900/50 transition-colors text-sm font-semibold">
            <Settings className="w-4 h-4" />
            Configurações
          </a>
        </nav>

        {/* User profile footer */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-200">
                G
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-zinc-200 leading-none">Gabriel Gestor</p>
                <span className="text-[9px] text-zinc-500 font-mono uppercase">ID: tenant_1</span>
              </div>
            </div>
            <button className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-950/10 transition-all cursor-pointer">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* BACKDROP FOR MOBILE SIDEBAR */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-xs"
        />
      )}

      {/* MAIN CONTAINER */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 w-full">
        
        {/* Welcome Section */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              Painel de Operações <span className="text-gold-500 text-sm font-semibold px-2.5 py-0.5 rounded-full border border-gold-500/10 bg-gold-950/10">Tenant ID: {tenantInfo.id}</span>
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Gerencie a fila de clientes, adicione cortes de cabelo e acompanhe o faturamento do dia.
            </p>
          </div>
          <div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-400 text-[#080808] font-bold text-sm hover:from-gold-500 hover:to-gold-300 transition-all shadow-lg shadow-gold-500/10 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Plus className="w-4 h-4 text-[#080808]" />
              Novo Agendamento
            </button>
          </div>
        </section>

        {/* BARBEARIA KPI METRICS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Revenue metrics */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-gold-400" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Faturamento do Dia</p>
            <p className="text-3xl font-extrabold text-white mt-4 tracking-tight">
              {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(stats.revenue)}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/10">{stats.completedCount} finalizados</span>
              <span className="text-zinc-500">receitas computadas hoje</span>
            </div>
          </div>

          {/* Occupancy metrics */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Clock className="w-5 h-5 text-gold-400" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Ocupação da Agenda</p>
            <p className="text-3xl font-extrabold text-white mt-4 tracking-tight">
              {stats.occupancy}%
            </p>
            <div className="mt-4 w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-850">
              <div 
                className="bg-gradient-to-r from-gold-600 to-gold-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${stats.occupancy}%` }}
              />
            </div>
          </div>

          {/* Active Bookings count */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-gold-400" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Agendamentos Ativos</p>
            <p className="text-3xl font-extrabold text-white mt-4 tracking-tight">
              {stats.bookingsCount} <span className="text-sm font-normal text-zinc-400">ativos</span>
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-zinc-850 text-zinc-300 font-semibold border border-zinc-700">
                {appointments.filter(a => a.status === "pendente").length} pendentes
              </span>
              <span className="text-zinc-500">aguardando confirmação</span>
            </div>
          </div>

        </section>

        {/* VISUAL AGENDA CALENDAR GRID */}
        <section className="glass-panel rounded-2xl overflow-hidden mb-12">
          
          {/* Calendar Header with Barbers filter */}
          <div className="p-6 border-b border-zinc-900 bg-zinc-900/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#080808] border border-zinc-800 text-gold-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Cronograma Diário</h3>
                <p className="text-xs text-zinc-400">Visualização sequencial por horários dos atendimentos ativos</p>
              </div>
            </div>

            {/* Barber Chips Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-400 mr-2 flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-gold-500" />
                Profissional:
              </span>
              {barbers.map((b) => (
                <button
                  key={b}
                  onClick={() => setSelectedBarberFilter(b)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    selectedBarberFilter === b
                      ? "bg-gold-500 text-[#080808] border-gold-400 shadow-sm"
                      : "bg-[#0d0d0d] text-zinc-400 border-zinc-850 hover:border-zinc-750 hover:text-white"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

          </div>

          {/* Calendar Body Timeline */}
          <div className="p-6 bg-[#0c0c0c]/40">
            <div className="space-y-4">
              
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((app) => (
                  <div 
                    key={app.id} 
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl border transition-all ${
                      app.status === "concluido"
                        ? "bg-zinc-900/10 border-zinc-900/60 opacity-60"
                        : app.status === "cancelado"
                        ? "bg-rose-950/5 border-rose-950/20 opacity-40"
                        : "bg-[#101010] border-zinc-850 hover:border-gold-500/20 shadow-md hover:shadow-lg"
                    }`}
                  >
                    {/* Time & Barber block */}
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center justify-center px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-center min-w-[70px]">
                        <Clock className="w-3.5 h-3.5 text-gold-400 mb-1" />
                        <span className="text-sm font-bold text-white font-mono">{app.time}</span>
                        <span className="text-[10px] text-zinc-500 font-mono mt-0.5">{app.duration} min</span>
                      </div>

                      <div>
                        {/* Client name */}
                        <h4 className="font-bold text-white text-base flex items-center gap-2">
                          {app.client_name}
                          {app.status === "concluido" && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/15">
                              Finalizado
                            </span>
                          )}
                          {app.status === "cancelado" && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[10px] font-bold border border-rose-500/15">
                              Cancelado
                            </span>
                          )}
                          {app.status === "pendente" && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold border border-amber-500/15">
                              Pendente
                            </span>
                          )}
                        </h4>
                        
                        {/* Service / Barber details */}
                        <p className="text-sm text-gold-400/90 font-medium mt-1">
                          {app.service_name}
                        </p>
                        
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Profissional: <span className="text-zinc-400 font-semibold">{app.barber_name}</span>
                        </p>
                      </div>
                    </div>

                    {/* Price and Action triggers */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-zinc-900 pt-4 sm:pt-0">
                      
                      {/* Price tag */}
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-zinc-500">Valor do Serviço</p>
                        <p className="text-lg font-bold text-white font-mono mt-0.5">
                          {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(app.price)}
                        </p>
                      </div>

                      {/* Dynamic Action Buttons based on status */}
                      <div className="flex items-center gap-2">
                        {app.status === "pendente" && (
                          <>
                            <button
                              onClick={() => updateAppointmentStatus(app.id, "confirmado")}
                              className="p-2 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 hover:bg-emerald-900/30 transition-all cursor-pointer text-xs font-bold"
                              title="Confirmar Horário"
                            >
                              Confirmar
                            </button>
                            <button
                              onClick={() => updateAppointmentStatus(app.id, "cancelado")}
                              className="p-2 rounded-lg bg-rose-950/20 border border-rose-900/30 text-rose-400 hover:bg-rose-900/30 transition-all cursor-pointer"
                              title="Cancelar Horário"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {app.status === "confirmado" && (
                          <>
                            <button
                              onClick={() => updateAppointmentStatus(app.id, "concluido")}
                              className="px-3 py-2 rounded-lg bg-gradient-to-r from-gold-600 to-gold-400 text-[#080808] hover:from-gold-500 hover:to-gold-300 transition-all cursor-pointer text-xs font-bold flex items-center gap-1"
                              title="Finalizar e Receber"
                            >
                              <Check className="w-3.5 h-3.5 text-[#080808]" />
                              Finalizar
                            </button>
                            <button
                              onClick={() => updateAppointmentStatus(app.id, "cancelado")}
                              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-900/30 transition-all cursor-pointer"
                              title="Cancelar"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {app.status === "concluido" && (
                          <span className="text-zinc-500 text-xs font-medium flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Pago & Concluído
                          </span>
                        )}
                        {app.status === "cancelado" && (
                          <span className="text-rose-500/80 text-xs font-medium flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Cancelado
                          </span>
                        )}
                      </div>

                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center text-zinc-500 text-sm border border-dashed border-zinc-850 rounded-xl bg-zinc-950/10">
                  Nenhum agendamento ativo para o profissional selecionado.
                </div>
              )}

            </div>
          </div>
          
          {/* Table footer info */}
          <div className="p-5 border-t border-zinc-900 bg-zinc-900/5 text-xs text-zinc-500 text-center sm:text-left">
            <span>Visualização da agenda restrita exclusivamente aos registros do <strong className="text-zinc-400">tenant_id = 1</strong> (Dom Carlone).</span>
          </div>

        </section>
      </main>

      {/* NEW APPOINTMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020202]/85 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0d0d0d] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gold-400" />
                <h3 className="text-lg font-bold text-white">Novo Agendamento</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="p-6 space-y-4">
              
              {/* Client Name */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo do cliente"
                  value={newApp.client_name}
                  onChange={(e) => setNewApp(prev => ({ ...prev, client_name: e.target.value }))}
                  className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                />
              </div>

              {/* Service Selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Serviço Pretendido
                </label>
                <select
                  value={newApp.service_name}
                  onChange={(e) => {
                    const priceMap: { [key: string]: number } = {
                      "Corte Clássico": 60,
                      "Corte Clássico & Lavagem": 70,
                      "Barba Terapia com Toalha Quente": 55,
                      "Corte Degradê & Selagem": 90,
                      "Combo Imperial (Cabelo, Barba, Sobrancelha)": 130
                    };
                    const selected = e.target.value;
                    setNewApp(prev => ({
                      ...prev,
                      service_name: selected,
                      price: priceMap[selected] || 60
                    }));
                  }}
                  className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                >
                  <option value="Corte Clássico">Corte Clássico (R$ 60,00)</option>
                  <option value="Corte Clássico & Lavagem">Corte Clássico & Lavagem (R$ 70,00)</option>
                  <option value="Barba Terapia com Toalha Quente">Barba Terapia (R$ 55,00)</option>
                  <option value="Corte Degradê & Selagem">Degradê & Selagem (R$ 90,00)</option>
                  <option value="Combo Imperial (Cabelo, Barba, Sobrancelha)">Combo Imperial (R$ 130,00)</option>
                </select>
              </div>

              {/* Professional Selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Profissional (Barbeiro)
                </label>
                <select
                  value={newApp.barber_name}
                  onChange={(e) => setNewApp(prev => ({ ...prev, barber_name: e.target.value }))}
                  className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none"
                >
                  {barbers.slice(1).map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Time & Duration Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Horário *
                  </label>
                  <input
                    type="time"
                    required
                    value={newApp.time}
                    onChange={(e) => setNewApp(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Duração Est. (Min)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="180"
                    step="5"
                    value={newApp.duration}
                    onChange={(e) => setNewApp(prev => ({ ...prev, duration: Number(e.target.value) }))}
                    className="w-full bg-[#080808] text-zinc-200 text-sm px-3 py-2.5 rounded-xl border border-zinc-850 focus:border-gold-500 focus:outline-none font-mono"
                  />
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
                  Agendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
