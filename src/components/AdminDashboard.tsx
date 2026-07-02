import React, { useState } from 'react';
import { 
  BarChart3, 
  Users, 
  Settings, 
  Menu, 
  X, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  DollarSign, 
  Zap, 
  Briefcase, 
  UserCheck, 
  ArrowRight,
  TrendingUp,
  Percent,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, Technician, Material, ServiceType } from '../types';

interface AdminDashboardProps {
  services: Service[];
  technicians: Technician[];
  materials: Material[];
  catalog: ServiceType[];
  onAssignService: (serviceId: string, technicianId: string) => void;
  onUpdateCatalogPrice: (id: string, newPrice: number) => void;
  onAddCatalogItem: (item: Omit<ServiceType, 'id'>) => void;
  onDeleteCatalogItem: (id: string) => void;
  onUpdateUrgenciesSurcharge: (amount: number) => void;
  urgencySurcharge: number;
  onExit?: () => void;
}

interface AdminUser {
  id: string;
  name: string;
  role: 'comercial' | 'enlace' | 'tech' | 'cliente';
  email: string;
  commission: string;
}

export default function AdminDashboard({
  onExit
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'usuarios' | 'configuracion'>('dashboard');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Success Feedback Toast/Notification
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // State for Users Management
  const [usersList, setUsersList] = useState<AdminUser[]>([
    { id: '1', name: 'Carlos Mendoza', role: 'comercial', email: 'carlos.m@solux.com', commission: '$1,000 pesos por referido' },
    { id: '2', name: 'Sofía Ramírez', role: 'comercial', email: 'sofia.r@solux.com', commission: '$1,200 pesos por referido' },
    { id: '3', name: 'Lucía Herrera', role: 'enlace', email: 'lucia.h@solux.com', commission: '$1,000 pesos por referido' },
    { id: '4', name: 'Jorge Gómez', role: 'enlace', email: 'jorge.g@solux.com', commission: '$1,000 pesos por referido' },
    { id: '5', name: 'Ing. Miguel Ángel', role: 'tech', email: 'miguel.a@solux.com', commission: 'Sueldo fijo' },
    { id: '6', name: 'Roberto Sánchez', role: 'cliente', email: 'roberto.s@gmail.com', commission: 'N/A' },
  ]);

  // States for user form
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({
    name: '',
    role: 'comercial' as 'comercial' | 'enlace' | 'tech' | 'cliente',
    email: '',
    commission: '$1,000 pesos por referido'
  });

  // State for Quoting Formulas
  const [costPerPanel, setCostPerPanel] = useState<number>(8500);
  const [defaultBimonthlyConsumption, setDefaultBimonthlyConsumption] = useState<number>(1200);

  // State for Financial Policies
  const [interestRate, setInterestRate] = useState<number>(4.9);
  const [minDownPayment, setMinDownPayment] = useState<number>(30);
  const [minPlazo, setMinPlazo] = useState<number>(3);
  const [maxPlazo, setMaxPlazo] = useState<number>(6);

  // States for Metrics view
  const [activeAdvisorsType, setActiveAdvisorsType] = useState<'comercial' | 'enlace'>('comercial');

  // Hardcoded real-time simulation metrics
  const totalSales = 1240000;
  const projectsInInstallation = 14;
  const pendingFinancingRequests = 8;

  // Performance data
  const advisorsComercialPerformance = [
    { name: 'Carlos M.', sales: 15, amount: '$340K', rate: 94 },
    { name: 'Sofía R.', sales: 12, amount: '$290K', rate: 88 },
    { name: 'Alejandro V.', sales: 10, amount: '$210K', rate: 82 },
    { name: 'Marta P.', sales: 8, amount: '$180K', rate: 75 }
  ];

  const advisorsEnlacePerformance = [
    { name: 'Lucía H.', referrals: 24, successful: 18, rate: 75 },
    { name: 'Jorge G.', referrals: 18, successful: 12, rate: 66 },
    { name: 'María T.', referrals: 11, successful: 8, rate: 72 },
    { name: 'Felipe J.', referrals: 9, successful: 5, rate: 55 }
  ];

  // Solux Green SVG Logo
  const SoluxLogo = () => (
    <svg viewBox="0 0 100 100" className="w-8 h-8 shrink-0">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" strokeWidth="6" />
      <path d="M50,20 C65,35 65,65 50,80 C35,65 35,35 50,20 Z" fill="#10B981" className="opacity-90" />
      <circle cx="50" cy="50" r="10" fill="#F59E0B" />
    </svg>
  );

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard Global y Métricas', icon: BarChart3 },
    { id: 'usuarios' as const, label: 'Gestión de Usuarios', icon: Users },
    { id: 'configuracion' as const, label: 'Configuración del Sistema', icon: Settings }
  ];

  // User Actions
  const handleOpenAddUser = () => {
    setEditingUserId(null);
    setUserForm({
      name: '',
      role: 'comercial',
      email: '',
      commission: '$1,000 pesos por referido'
    });
    setIsUserFormOpen(true);
  };

  const handleOpenEditUser = (user: AdminUser) => {
    setEditingUserId(user.id);
    setUserForm({
      name: user.name,
      role: user.role,
      email: user.email,
      commission: user.commission
    });
    setIsUserFormOpen(true);
  };

  const handleDeleteUser = (id: string) => {
    setUsersList(prev => prev.filter(u => u.id !== id));
    showNotification('Usuario dado de baja con éxito');
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.email.trim()) {
      showNotification('Por favor llena todos los campos necesarios', 'error');
      return;
    }

    if (editingUserId) {
      // Update
      setUsersList(prev => prev.map(u => u.id === editingUserId ? { ...u, ...userForm } : u));
      showNotification('Perfil actualizado con éxito');
    } else {
      // Create
      const newUser: AdminUser = {
        id: String(Date.now()),
        ...userForm
      };
      setUsersList(prev => [...prev, newUser]);
      showNotification('Usuario dado de alta exitosamente');
    }
    setIsUserFormOpen(false);
  };

  const handleSaveFormula = (e: React.FormEvent) => {
    e.preventDefault();
    showNotification('Fórmula de cotización actualizada');
  };

  const handleSavePolicies = (e: React.FormEvent) => {
    e.preventDefault();
    showNotification('Políticas financieras guardadas con éxito');
  };

  return (
    <div className="flex flex-col lg:flex-row h-full text-slate-800 font-sans w-full overflow-hidden bg-transparent" id="admin-module-root">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 ${
              notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. SIDEBAR NAVIGATION - VISIBLE ON FULLSCREEN (lg:flex) */}
      <aside className="hidden lg:flex flex-col w-72 bg-white/95 border-r border-slate-200 p-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Logo & Name */}
          <div className="flex items-center gap-3">
            <SoluxLogo />
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 block">SOLUX GREEN</span>
              <span className="text-[9px] text-[#10B981] font-extrabold tracking-widest uppercase">ADMINISTRADOR</span>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isSelected 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span className="text-left">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Discreet exit button inside the desktop sidebar */}
        {onExit && (
          <button
            onClick={onExit}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        )}
      </aside>

      {/* WORKSPACE AREA */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* HEADER - Minimalist (no hamburger, just branding) */}
        <header className="bg-white/85 border-b border-slate-200 px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <SoluxLogo />
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 block">SOLUX GREEN</span>
              <span className="text-[8px] text-slate-500 font-extrabold tracking-widest uppercase block mt-0.5">MÓDULO ADMIN</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[9px] text-emerald-700 font-black uppercase font-mono">Conectado</span>
          </div>
        </header>

        {/* CONTENT VIEWPORT */}
        <main className="flex-1 overflow-y-auto px-4 md:px-6 py-6 bg-transparent pb-20 lg:pb-6" id="admin-main-viewport">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full space-y-6"
            >
              
              {/* HEADER WITH MODULE NAME & TINY TAG */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
                <div>
                  <h1 className="text-lg font-black text-slate-950 uppercase tracking-tight">
                    {activeTab === 'dashboard' ? '📊 Dashboard Global' : activeTab === 'usuarios' ? '👥 Gestión de Usuarios' : '⚙️ Configuración'}
                  </h1>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                    Solux Green • Panel de Control Administrativo
                  </p>
                </div>
                
                <div className="inline-flex items-center self-start gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[9px] font-mono text-slate-500 tracking-wider uppercase shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>En Línea</span>
                </div>
              </div>

              {/* ------------------- MODULE 1: DASHBOARD & METRICS ------------------- */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6" id="view-dashboard">
                  {/* Real-time stats row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Stat 1: Ventas Totales */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between relative overflow-hidden">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Ventas Totales</span>
                        <span className="text-xl font-black text-slate-900 block">${totalSales.toLocaleString('es-MX')} MXN</span>
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md inline-block">
                          ↑ 12% este mes
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                        <DollarSign className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Stat 2: Proyectos en Instalación */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">En Instalación</span>
                        <span className="text-xl font-black text-slate-900 block">{projectsInInstallation} Proyectos</span>
                        <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md inline-block">
                          Activos en campo
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                        <Zap className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Stat 3: Solicitudes Pendientes */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Financiamientos</span>
                        <span className="text-xl font-black text-amber-600 block">{pendingFinancingRequests} Pendientes</span>
                        <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md inline-block">
                          Por autorizar
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                        <Briefcase className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Rendimiento Chart Card */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-wide">Rendimiento y Remisiones Exitosas</h2>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Métricas de conversión de asesores</p>
                      </div>
                      
                      {/* Toggle Selector */}
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
                        <button
                          onClick={() => setActiveAdvisorsType('comercial')}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                            activeAdvisorsType === 'comercial'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Comerciales
                        </button>
                        <button
                          onClick={() => setActiveAdvisorsType('enlace')}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                            activeAdvisorsType === 'enlace'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          De Enlace
                        </button>
                      </div>
                    </div>

                    {/* Chart list */}
                    <div className="space-y-4">
                      {activeAdvisorsType === 'comercial' ? (
                        <div className="space-y-4">
                          {advisorsComercialPerformance.map((adv, idx) => (
                            <div key={idx} className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] flex items-center justify-center font-extrabold">{idx + 1}</span>
                                  <span>{adv.name}</span>
                                </div>
                                <div className="space-x-3 text-[11px]">
                                  <span className="text-emerald-600 font-black">{adv.amount}</span>
                                  <span className="text-slate-400 font-medium">{adv.sales} ventas</span>
                                </div>
                              </div>
                              {/* Custom Bar Chart */}
                              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${adv.rate}%` }}
                                  transition={{ duration: 0.8, delay: idx * 0.1 }}
                                  className="h-full bg-emerald-500 rounded-full"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {advisorsEnlacePerformance.map((adv, idx) => (
                            <div key={idx} className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-lg bg-blue-50 text-blue-700 text-[10px] flex items-center justify-center font-extrabold">{idx + 1}</span>
                                  <span>{adv.name}</span>
                                </div>
                                <div className="space-x-3 text-[11px]">
                                  <span className="text-blue-600 font-black">{adv.successful} exitosas</span>
                                  <span className="text-slate-400 font-medium">{adv.referrals} total</span>
                                </div>
                              </div>
                              {/* Custom Bar Chart */}
                              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${adv.rate}%` }}
                                  transition={{ duration: 0.8, delay: idx * 0.1 }}
                                  className="h-full bg-blue-500 rounded-full"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ------------------- MODULE 2: GESTIÓN DE USUARIOS ------------------- */}
              {activeTab === 'usuarios' && (
                <div className="space-y-6" id="view-users">
                  
                  {/* Action row & stats */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xs font-black text-slate-900 uppercase tracking-wide">Catálogo de Perfiles</h2>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{usersList.length} usuarios registrados en la red</p>
                    </div>

                    <button
                      onClick={handleOpenAddUser}
                      className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm shadow-emerald-600/10"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Dar de Alta</span>
                    </button>
                  </div>

                  {/* Form Container (Alta y Edición) */}
                  <AnimatePresence>
                    {isUserFormOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden"
                      >
                        <form onSubmit={handleSaveUser} className="p-5 space-y-4">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                            <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-800">
                              {editingUserId ? '📝 Editar Perfil de Usuario' : '👥 Nuevo Registro de Usuario'}
                            </h3>
                            <button
                              type="button"
                              onClick={() => setIsUserFormOpen(false)}
                              className="text-slate-400 hover:text-slate-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nombre completo */}
                            <div className="space-y-1">
                              <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Nombre Completo</label>
                              <input
                                type="text"
                                required
                                placeholder="Ej. Juan Pérez García"
                                value={userForm.name}
                                onChange={e => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              />
                            </div>

                            {/* Correo */}
                            <div className="space-y-1">
                              <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Correo Electrónico</label>
                              <input
                                type="email"
                                required
                                placeholder="ejemplo@solux.com"
                                value={userForm.email}
                                onChange={e => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              />
                            </div>

                            {/* Rol del Sistema */}
                            <div className="space-y-1">
                              <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Rol / Perfil</label>
                              <select
                                value={userForm.role}
                                onChange={e => setUserForm(prev => ({ ...prev, role: e.target.value as any }))}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              >
                                <option value="comercial">Asesor Comercial</option>
                                <option value="enlace">Asesor de Enlace</option>
                                <option value="tech">Técnico Instalador</option>
                                <option value="cliente">Cliente Final</option>
                              </select>
                            </div>

                            {/* Comisión */}
                            <div className="space-y-1">
                              <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Comisión por Referido Instalado</label>
                              <input
                                type="text"
                                placeholder="Ej. $1,000 pesos por referido"
                                value={userForm.commission}
                                onChange={e => setUserForm(prev => ({ ...prev, commission: e.target.value }))}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                            <button
                              type="button"
                              onClick={() => setIsUserFormOpen(false)}
                              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                            >
                              {editingUserId ? 'Guardar Cambios' : 'Dar de Alta'}
                            </button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Users list grid */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="p-3 text-[9px] font-black uppercase tracking-widest text-slate-400">Usuario</th>
                            <th className="p-3 text-[9px] font-black uppercase tracking-widest text-slate-400">Perfil</th>
                            <th className="p-3 text-[9px] font-black uppercase tracking-widest text-slate-400">Comisión / Pago</th>
                            <th className="p-3 text-right text-[9px] font-black uppercase tracking-widest text-slate-400">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {usersList.map(user => (
                            <tr key={user.id} className="hover:bg-slate-50/50 transition-all font-bold">
                              {/* Name and Email */}
                              <td className="p-3">
                                <div className="font-extrabold text-slate-900">{user.name}</div>
                                <div className="text-[10px] text-slate-400 font-normal">{user.email}</div>
                              </td>

                              {/* Badge for role */}
                              <td className="p-3">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                                  user.role === 'comercial'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : user.role === 'enlace'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                    : user.role === 'tech'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                    : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {user.role === 'comercial' ? 'Asesor Comercial' : user.role === 'enlace' ? 'Asesor Enlace' : user.role === 'tech' ? 'Técnico' : 'Cliente'}
                                </span>
                              </td>

                              {/* Commission */}
                              <td className="p-3 text-slate-600 text-[11px] font-mono">
                                {user.commission}
                              </td>

                              {/* Actions */}
                              <td className="p-3 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    onClick={() => handleOpenEditUser(user)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
                                    title="Editar perfil"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteUser(user.id)}
                                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all cursor-pointer"
                                    title="Dar de baja"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ------------------- MODULE 3: CONFIGURACIÓN DEL SISTEMA ------------------- */}
              {activeTab === 'configuracion' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="view-config">
                  
                  {/* Gestor de Fórmulas */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
                    <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <div>
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-wide">Gestor de Fórmulas</h2>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Fórmula de cotización rápida de paneles</p>
                      </div>
                    </div>

                    <form onSubmit={handleSaveFormula} className="space-y-4">
                      {/* Costo por panel */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Costo Base por Panel Solar (MXN)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                          <input
                            type="number"
                            value={costPerPanel}
                            onChange={e => setCostPerPanel(Number(e.target.value))}
                            className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Consumo promedio */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Consumo Promedio Bimestral por Defecto (kWh)</label>
                        <input
                          type="number"
                          value={defaultBimonthlyConsumption}
                          onChange={e => setDefaultBimonthlyConsumption(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      {/* Representation of Formula */}
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 text-[10px] space-y-1 font-mono text-emerald-800">
                        <div className="font-black uppercase tracking-wider">Fórmula Activa:</div>
                        <div className="font-bold">
                          Paneles = Redondeo(Consumo Bimestral / 300)
                        </div>
                        <div className="text-slate-500 font-normal mt-1">
                          Inversión Estimada: Paneles × ${costPerPanel.toLocaleString()} MXN + instalación.
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
                      >
                        Actualizar Fórmula
                      </button>
                    </form>
                  </div>

                  {/* Gestor de Políticas Financieras */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
                    <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                      <Percent className="w-4 h-4 text-blue-600" />
                      <div>
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-wide">Políticas Financieras</h2>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Tasas de interés, enganches y plazos</p>
                      </div>
                    </div>

                    <form onSubmit={handleSavePolicies} className="space-y-4">
                      {/* Tasa de interés mensual */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Tasa de Interés Mensual (%)</label>
                        <div className="relative">
                          <input
                            type="number"
                            step="0.1"
                            value={interestRate}
                            onChange={e => setInterestRate(Number(e.target.value))}
                            className="w-full pr-7 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                        </div>
                      </div>

                      {/* Enganche mínimo */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Enganche Mínimo Solicitado (%)</label>
                        <div className="relative">
                          <input
                            type="number"
                            value={minDownPayment}
                            onChange={e => setMinDownPayment(Number(e.target.value))}
                            className="w-full pr-7 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                        </div>
                      </div>

                      {/* Plazos */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[8px] font-extrabold uppercase tracking-wider text-slate-500 block">Plazo Mín (meses)</label>
                          <input
                            type="number"
                            value={minPlazo}
                            onChange={e => setMinPlazo(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-extrabold uppercase tracking-wider text-slate-500 block">Plazo Máx (meses)</label>
                          <input
                            type="number"
                            value={maxPlazo}
                            onChange={e => setMaxPlazo(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
                      >
                        Actualizar Políticas
                      </button>
                    </form>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>

        {/* 2. BOTTOM NAVIGATION BAR - VISIBLE ON TABLET AND MOBILE (lg:hidden) */}
        <nav className="lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center justify-around shrink-0 relative z-20 shadow-lg">
          {navItems.map(item => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer relative"
              >
                <Icon className={`w-5 h-5 transition-colors duration-200 ${isSelected ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`} />
                <span className={`text-[8px] font-extrabold uppercase tracking-widest transition-colors duration-200 ${isSelected ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {item.id === 'dashboard' ? 'Métricas' : item.id === 'usuarios' ? 'Usuarios' : 'Config'}
                </span>
                {isSelected && (
                  <motion.div 
                    layoutId="bottom-nav-active-indicator-admin"
                    className="absolute bottom-0 w-8 h-0.5 bg-emerald-500 rounded-full"
                  />
                )}
              </button>
            );
          })}
          {onExit && (
            <button
              onClick={onExit}
              className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-rose-500 hover:text-rose-600 transition-all cursor-pointer"
            >
              <LogOut className="w-5 h-5 text-rose-500" />
              <span className="text-[8px] font-extrabold uppercase tracking-widest text-rose-500">
                Salir
              </span>
            </button>
          )}
        </nav>

      </div>
    </div>
  );
}
