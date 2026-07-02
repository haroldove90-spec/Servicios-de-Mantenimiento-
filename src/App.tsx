import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Crown, TrendingUp, Wrench, Handshake, User, ArrowLeft, 
  Layers, ShieldCheck, Sparkles, Cpu, ChevronRight, Activity
} from 'lucide-react';

// Import dashboards
import AdminDashboard from './components/AdminDashboard';
import ClientDashboard from './components/ClientDashboard';
import TechDashboard from './components/TechDashboard';
import CommercialDashboard from './components/CommercialDashboard';
import EnlaceDashboard from './components/EnlaceDashboard';

// Import Types and Mock Data
import { Service, Technician, Material, ServiceType, SolarProject } from './types';
import { 
  INITIAL_TECHNICIANS, 
  INITIAL_MATERIALS, 
  SERVICE_CATALOG, 
  INITIAL_SERVICES,
  INITIAL_SOLAR_PROJECTS
} from './mockData';

export default function App() {
  // Application Data States
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [technicians, setTechnicians] = useState<Technician[]>(INITIAL_TECHNICIANS);
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS);
  const [catalog, setCatalog] = useState<ServiceType[]>(SERVICE_CATALOG);
  const [urgencySurcharge, setUrgencySurcharge] = useState<number>(250);

  // Solux Green Solar Projects State
  const [solarProjects, setSolarProjects] = useState<SolarProject[]>(INITIAL_SOLAR_PROJECTS);

  const handleAddSolarProject = (newProject: SolarProject) => {
    setSolarProjects(prev => [newProject, ...prev]);
  };

  const handleUpdateSolarProject = (id: string, updated: Partial<SolarProject>) => {
    setSolarProjects(prev => prev.map(p => p.id === id ? { ...p, ...updated } : p));
  };

  // Active Simulation Role: null means Home Selector, otherwise active role
  const [activeRole, setActiveRole] = useState<'admin' | 'comercial' | 'tech' | 'enlace' | 'client' | null>(null);

  // --- Handlers for Admin Dashboard ---
  const handleAssignService = (serviceId: string, technicianId: string) => {
    setServices(prev => prev.map(s => 
      s.id === serviceId ? { ...s, assignedTechnicianId: technicianId, status: 'assigned' } : s
    ));
    setTechnicians(prev => prev.map(t => 
      t.id === technicianId ? { ...t, status: 'on_way' } : t
    ));
  };

  const handleUpdateCatalogPrice = (id: string, newPrice: number) => {
    setCatalog(prev => prev.map(item => 
      item.id === id ? { ...item, basePrice: newPrice } : item
    ));
  };

  const handleAddCatalogItem = (newItem: Omit<ServiceType, 'id'>) => {
    const itemWithId: ServiceType = {
      ...newItem,
      id: `cat_${Date.now()}`
    };
    setCatalog(prev => [...prev, itemWithId]);
  };

  const handleDeleteCatalogItem = (id: string) => {
    setCatalog(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateUrgenciesSurcharge = (amount: number) => {
    setUrgencySurcharge(amount);
  };

  // --- Handlers for Technician Dashboard ---
  const handleCompleteService = (
    serviceId: string, 
    evidence: { 
      beforeImage?: string; 
      afterImage?: string; 
      materialsUsed: { materialId: string; name: string; quantity: number; unitPrice: number }[]; 
      paymentMethod: 'cash' | 'card' | 'spei'; 
      paymentStatus: 'paid'; 
      signature: string 
    }
  ) => {
    setServices(prev => prev.map(s => {
      if (s.id !== serviceId) return s;
      const matsTotal = evidence.materialsUsed.reduce((sum, m) => sum + (m.quantity * m.unitPrice), 0);
      const finalTotal = s.basePrice + s.urgencySurcharge + matsTotal;
      return {
        ...s,
        status: 'completed',
        completedDate: new Date().toISOString(),
        beforeImage: evidence.beforeImage,
        afterImage: evidence.afterImage,
        materialsUsed: evidence.materialsUsed,
        materialsTotal: matsTotal,
        finalTotal: finalTotal,
        paymentMethod: evidence.paymentMethod,
        paymentStatus: 'paid',
        clientSignature: evidence.signature
      };
    }));

    // Free the technician and increase earnings and completed counts
    const completedService = services.find(s => s.id === serviceId);
    if (completedService?.assignedTechnicianId) {
      const techId = completedService.assignedTechnicianId;
      setTechnicians(prev => prev.map(t => {
        if (t.id !== techId) return t;
        return {
          ...t,
          status: 'free',
          completedServicesCount: t.completedServicesCount + 1,
          totalEarnings: t.totalEarnings + (completedService.basePrice * 0.4) // Technician earns 40% of base
        };
      }));
    }
  };

  const handleUpdateTechStatus = (techId: string, status: 'free' | 'on_way' | 'in_service') => {
    setTechnicians(prev => prev.map(t => 
      t.id === techId ? { ...t, status } : t
    ));
  };

  // --- Handlers for Client Dashboard ---
  const handleRequestService = (request: {
    clientName: string;
    clientPhone: string;
    address: string;
    category: 'plomería' | 'electricidad' | 'herrería' | 'clima' | 'otro';
    description: string;
    priority: 'normal' | 'urgent';
    scheduledDate: string;
    basePrice: number;
  }) => {
    const newSrv: Service = {
      id: `srv_${Date.now()}`,
      clientName: request.clientName,
      clientPhone: request.clientPhone,
      address: request.address,
      coordinates: { 
        lat: 19.41 + (Math.random() - 0.5) * 0.05, 
        lng: -99.16 + (Math.random() - 0.5) * 0.05 
      },
      category: request.category,
      description: request.description,
      status: 'pending',
      priority: request.priority,
      scheduledDate: request.scheduledDate,
      createdDate: new Date().toISOString(),
      materialsUsed: [],
      basePrice: request.basePrice,
      urgencySurcharge: request.priority === 'urgent' ? urgencySurcharge : 0,
      paymentSurcharge: 0,
      materialsTotal: 0,
      finalTotal: request.basePrice + (request.priority === 'urgent' ? urgencySurcharge : 0),
      paymentStatus: 'pending'
    };
    
    setServices(prev => [newSrv, ...prev]);
  };

  // Roles Definition
  const roles = [
    {
      id: 'admin' as const,
      title: 'Administrador General',
      icon: Crown,
      color: 'from-violet-500 to-indigo-600',
      bgColor: 'bg-violet-50/70 text-violet-600 border-violet-100/50',
      badgeColor: 'bg-violet-600'
    },
    {
      id: 'comercial' as const,
      title: 'Asesor Comercial',
      icon: TrendingUp,
      color: 'from-orange-500 to-amber-600',
      bgColor: 'bg-orange-50/70 text-orange-600 border-orange-100/50',
      badgeColor: 'bg-orange-600'
    },
    {
      id: 'tech' as const,
      title: 'Técnico (Instalador / Electricista)',
      icon: Wrench,
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-50/70 text-emerald-600 border-emerald-100/50',
      badgeColor: 'bg-emerald-600'
    },
    {
      id: 'enlace' as const,
      title: 'Asesor de Enlace (Gana Dinero Sin Vender)',
      icon: Handshake,
      color: 'from-rose-500 to-pink-600',
      bgColor: 'bg-rose-50/70 text-rose-600 border-rose-100/50',
      badgeColor: 'bg-rose-600'
    },
    {
      id: 'client' as const,
      title: 'Cliente Final',
      icon: User,
      color: 'from-sky-500 to-blue-600',
      bgColor: 'bg-sky-50/70 text-sky-600 border-sky-100/50',
      badgeColor: 'bg-sky-600'
    }
  ];

  if (activeRole === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased" id="admin-portal-root">
        <AdminDashboard 
          services={services}
          technicians={technicians}
          materials={materials}
          catalog={catalog}
          onAssignService={handleAssignService}
          onUpdateCatalogPrice={handleUpdateCatalogPrice}
          onAddCatalogItem={handleAddCatalogItem}
          onDeleteCatalogItem={handleDeleteCatalogItem}
          onUpdateUrgenciesSurcharge={handleUpdateUrgenciesSurcharge}
          urgencySurcharge={urgencySurcharge}
          onExit={() => setActiveRole(null)}
        />
      </div>
    );
  }

  if (activeRole === 'comercial') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased" id="comercial-portal-root">
        <CommercialDashboard 
          solarProjects={solarProjects}
          onAddSolarProject={handleAddSolarProject}
          onUpdateSolarProject={handleUpdateSolarProject}
          onExit={() => setActiveRole(null)}
        />
      </div>
    );
  }

  if (activeRole === 'tech') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased" id="tech-portal-root">
        <TechDashboard 
          solarProjects={solarProjects}
          onUpdateSolarProject={handleUpdateSolarProject}
          onExit={() => setActiveRole(null)}
        />
      </div>
    );
  }

  if (activeRole === 'enlace') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased" id="enlace-portal-root">
        <EnlaceDashboard 
          solarProjects={solarProjects}
          onAddSolarProject={handleAddSolarProject}
          onExit={() => setActiveRole(null)}
        />
      </div>
    );
  }

  if (activeRole === 'client') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased" id="client-portal-root">
        <ClientDashboard 
          solarProjects={solarProjects}
          onUpdateSolarProject={handleUpdateSolarProject}
          onExit={() => setActiveRole(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans relative overflow-hidden antialiased" id="app-portal-root">
      
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40 pointer-events-none"></div>

      {/* Floating subtle ambient lights */}
      <div className="absolute top-[-10%] right-[-10%] w-[32rem] h-[32rem] bg-indigo-200/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[32rem] h-[32rem] bg-emerald-100/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col justify-center relative z-20 overflow-hidden">
        
        <AnimatePresence mode="wait">
          {/* --- HOME VIEW: EXTREMELY HIGH END ROLE SELECTION PORTAL --- */}
          <motion.div
            key="home-selector"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="w-full flex flex-col items-center justify-center space-y-10"
            id="home-selection-container"
          >
            {/* Portal Greeting */}
            <div className="text-center max-w-xl space-y-3">
              <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3.5 py-1.5 rounded-full text-emerald-700 mb-2">
                <Sparkles className="w-4 h-4" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest">Solux Green Premium</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">
                Elige tu Perfil de Acceso
              </h2>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Ingresa a cualquiera de los 5 roles independientes para simular y operar la aplicación móvil de Solux Green de manera dedicada.
              </p>
            </div>

            {/* Grid of Roles - STRICTLY ICON AND TITLE ONLY (NO DESCRIPTIONS) */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 max-w-6xl w-full" id="role-selection-grid">
              {roles.map((role) => {
                const IconComponent = role.icon;
                return (
                  <motion.button
                    key={role.id}
                    onClick={() => setActiveRole(role.id)}
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-white border border-slate-100/80 hover:border-slate-200 rounded-[2rem] p-6 flex flex-col items-center text-center justify-between h-48 cursor-pointer transition-all shadow-md shadow-slate-100/50 relative group"
                    id={`role-btn-${role.id}`}
                  >
                    {/* Glow indicator on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-b ${role.color} opacity-0 group-hover:opacity-[0.02] transition-opacity duration-300 rounded-[2rem]`}></div>

                    {/* Icon circle matching the job search app custom bubble */}
                    <div className={`w-16 h-16 rounded-[1.25rem] bg-gradient-to-tr ${role.color} flex items-center justify-center text-white shadow-lg shadow-indigo-100 group-hover:scale-110 transition-all duration-300`}>
                      <IconComponent className="w-7 h-7" />
                    </div>

                    {/* Title only (No descriptions) */}
                    <span className="text-xs font-extrabold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors uppercase leading-tight mt-auto">
                      {role.title}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Bottom footer tag */}
            <div className="flex items-center gap-3 text-slate-400 font-mono text-[10px] tracking-widest uppercase">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span>Simulación en tiempo real activa • 2026</span>
            </div>
          </motion.div>
        </AnimatePresence>

      </main>
    </div>
  );
}
