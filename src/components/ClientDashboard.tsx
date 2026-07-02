import React, { useState } from 'react';
import { 
  Zap, Hammer, Calendar, MapPin, Clock, AlertTriangle, 
  ArrowRight, UserCheck, ShieldCheck, Sparkles, CheckSquare, 
  FileText, Phone, Download, TrendingUp, Coins, Award, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SolarProject } from '../types';

interface ClientDashboardProps {
  solarProjects: SolarProject[];
  onUpdateSolarProject: (id: string, updated: Partial<SolarProject>) => void;
  onExit: () => void;
}

export default function ClientDashboard({
  solarProjects,
  onUpdateSolarProject,
  onExit
}: ClientDashboardProps) {
  // Let user pick which client's portal they want to view (to easily test different progress stages)
  const [selectedClientId, setSelectedClientId] = useState<string>(solarProjects[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'mi_proyecto' | 'simulador'>('mi_proyecto');

  // Find active project
  const activeProject = solarProjects.find(p => p.id === selectedClientId) || solarProjects[0];

  // Helper to calculate solar metrics
  const calculateSolarProduction = (panels: number) => {
    // 550W panels * 5.3 peak sun hours * 60 days (bimonthly) * efficiency (0.8)
    const bimonthlyKWh = Math.round((panels * 550 * 5.3 * 60 * 0.8) / 1000);
    // 0.45 kg of CO2 offset per kWh
    const co2Offset = Math.round(bimonthlyKWh * 0.45);
    // Each tree absorbs roughly 20kg of CO2 per year
    const treesEquivalent = Math.round(co2Offset / 20);

    return {
      bimonthlyKWh,
      co2Offset,
      treesEquivalent
    };
  };

  // Status timeline mapping
  const stages = [
    { key: 'validacion', label: 'Validación Inicial', desc: 'Verificación de expediente, fotos y recibo de CFE.' },
    { key: 'levantamiento', label: 'Levantamiento Técnico', desc: 'Inspección de sombras, azotea y distancias en sitio.' },
    { key: 'contrato', label: 'Firma de Contrato', desc: 'Autorización legal y selección de plan de pagos.' },
    { key: 'instalacion', label: 'Instalación Física', desc: 'Montaje de racks de aluminio, módulos e inversor.' },
    { key: 'tramite_cfe', label: 'Trámite de Interconexión', desc: 'Aprobación del medidor bilateral ante CFE.' },
    { key: 'operacion', label: 'Generación Activa', desc: 'Sistema encendido produciendo energía sustentable.' }
  ];

  const getStageIndex = (currentStatus: SolarProject['status']) => {
    return stages.findIndex(s => s.key === currentStatus);
  };

  const activeStageIndex = activeProject ? getStageIndex(activeProject.status) : 0;

  // Simulate signing the legal contract in the client portal
  const handleSignContract = () => {
    if (!activeProject) return;
    const update: Partial<SolarProject> = {
      status: 'instalacion' // Advances automatically to installation on client signature!
    };
    onUpdateSolarProject(activeProject.id, update);
    alert('✍️ ¡Contrato Digital Firmado con Éxito! Tu proyecto ha avanzado a la fase de: Instalación Física de Módulos.');
  };

  const SoluxLogo = () => (
    <svg viewBox="0 0 100 100" className="w-8 h-8 shrink-0">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" strokeWidth="6" />
      <path d="M50,20 C65,35 65,65 50,80 C35,65 35,35 50,20 Z" fill="#10B981" className="opacity-90" />
      <circle cx="50" cy="50" r="10" fill="#F59E0B" />
    </svg>
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden" id="client-solar-root">
      
      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-72 bg-white/95 border-r border-slate-200 p-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Branding */}
          <div className="flex items-center gap-3">
            <SoluxLogo />
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 block">SOLUX GREEN</span>
              <span className="text-[9px] text-[#10B981] font-extrabold tracking-widest uppercase">Portal Cliente</span>
            </div>
          </div>
 
          {/* Navigation Items */}
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('mi_proyecto')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'mi_proyecto' 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Sparkles className="w-4.5 h-4.5 shrink-0" />
              <span>Mi Proyecto</span>
            </button>
 
            <button
              onClick={() => setActiveTab('simulador')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'simulador' 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <TrendingUp className="w-4.5 h-4.5 shrink-0" />
              <span>Simulador</span>
            </button>
          </nav>
        </div>

        {/* Bottom selector & exit */}
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-xs font-extrabold text-slate-500 uppercase font-mono block">Simular Cliente:</span>
            <select
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
              className="w-full bg-transparent border-none text-sm text-slate-800 outline-none cursor-pointer font-bold focus:ring-0 focus:outline-none"
            >
              {solarProjects.map(p => (
                <option key={p.id} value={p.id} className="bg-white text-slate-800 font-semibold">
                  {p.clientName}
                </option>
              ))}
            </select>
          </div>
 
          <button
            onClick={onExit}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all cursor-pointer"
          >
            <Download className="w-4.5 h-4.5 rotate-90 shrink-0" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
 
      {/* 2. MAIN CONTAINER AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
        
        {/* Top Header for Mobile */}
        <header className="lg:hidden bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <SoluxLogo />
            <div>
              <span className="text-xs font-bold text-emerald-600 uppercase block tracking-wider">Cliente Solux</span>
              <h1 className="text-sm font-extrabold text-slate-800 uppercase truncate max-w-[200px]">
                {activeProject ? activeProject.clientName : 'Mi Proyecto'}
              </h1>
            </div>
          </div>
 
          {/* Quick switcher on mobile header */}
          <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <select
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-700 outline-none cursor-pointer font-bold focus:ring-0 focus:outline-none"
            >
              {solarProjects.map(p => (
                <option key={p.id} value={p.id} className="bg-white text-slate-800 font-semibold">
                  {p.clientName.split(' ')[0]}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Content View Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 pb-20 md:pb-8">
          {activeProject ? (
            <AnimatePresence mode="wait">
            
            {/* VIEW 1: MI PROYECTO SOLAR - HITOS DE SEGUIMIENTO */}
            {activeTab === 'mi_proyecto' && (
              <motion.div
                key="mi_proyecto"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 w-full max-w-none"
              >
                
                {/* Visual Status Banner Card */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
                  <div className="space-y-2">
                    <span className="text-xs font-extrabold uppercase text-slate-450 font-mono tracking-wider block">Progreso del Servicio</span>
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-emerald-600" />
                      Fase Actual: {stages[activeStageIndex]?.label}
                    </h2>
                    <p className="text-sm md:text-base text-slate-600 font-semibold">{stages[activeStageIndex]?.desc}</p>
                  </div>

                  <div className="bg-slate-50 px-5 py-3 rounded-2xl border border-slate-200 text-sm text-slate-600 font-medium">
                    📍 Ubicación: <span className="font-extrabold text-slate-800">{activeProject.municipalityState}</span>
                  </div>
                </div>

                {/* TIMELINE PROGRESS FLOW */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 space-y-8 shadow-sm">
                  <span className="text-xs md:text-sm font-black text-slate-400 uppercase block tracking-wider mb-2">Línea del Tiempo del Proyecto</span>

                  <div className="relative border-l-2 border-slate-100 pl-8 ml-4 space-y-10 text-sm text-slate-600">
                    {stages.map((stage, idx) => {
                      const isCompleted = idx < activeStageIndex;
                      const isActive = idx === activeStageIndex;
                      const isUpcoming = idx > activeStageIndex;

                      return (
                        <div key={stage.key} className="relative">
                          
                          {/* Left node dot */}
                          <span className={`absolute -left-[41px] top-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            isCompleted 
                              ? 'bg-emerald-500 border-emerald-400 text-white shadow-xs text-xs' 
                              : isActive 
                              ? 'bg-amber-500 border-amber-300 text-slate-950 font-black animate-pulse text-xs' 
                              : 'bg-slate-100 border-slate-200 text-slate-400 text-xs'
                          }`}>
                            {isCompleted ? <Check className="w-3.5 h-3.5 text-white" /> : (isActive ? '●' : '')}
                          </span>

                          <div className={`space-y-2 ${isUpcoming ? 'opacity-40' : ''}`}>
                            <div className="flex items-center gap-3">
                              <h4 className={`font-black uppercase tracking-wide text-sm md:text-base ${isActive ? 'text-amber-600' : isCompleted ? 'text-emerald-600' : 'text-slate-500'}`}>
                                {stage.label}
                              </h4>
                              {isActive && (
                                <span className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 rounded-full text-xs font-black uppercase tracking-wider animate-pulse">
                                  En Curso
                                </span>
                              )}
                            </div>
                            <p className="text-xs md:text-sm text-slate-500 font-semibold leading-relaxed">{stage.desc}</p>
                            
                            {/* Special context block embedded inside stages */}
                            
                            {/* Stage: Levantamiento Technical survey findings */}
                            {stage.key === 'levantamiento' && activeProject.siteSurveyStatus === 'concluido' && (
                              <div className="mt-4 p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs md:text-sm text-slate-600 font-semibold w-full">
                                <div className="text-slate-800 uppercase font-black tracking-wide text-xs md:text-sm flex items-center gap-1.5">
                                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                                  Dictamen Técnico Confirmado
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-500">
                                  <span>Sombras en Sitio: <span className="text-slate-800 font-extrabold">{activeProject.siteSurveyData?.noShadows ? 'Ninguna' : 'Sombras menores'}</span></span>
                                  <span>Estado Azotea: <span className="text-slate-800 font-extrabold uppercase">{activeProject.siteSurveyData?.roofCondition}</span></span>
                                  <span className="col-span-1 md:col-span-2">Distancia de cableado medida: <span className="text-slate-800 font-extrabold font-mono">{activeProject.siteSurveyData?.wiringDistance} metros</span></span>
                                </div>
                                {activeProject.siteSurveyData?.surveyorNotes && (
                                  <p className="border-t border-slate-200 pt-3 text-xs text-slate-500 italic">" {activeProject.siteSurveyData.surveyorNotes} "</p>
                                )}
                              </div>
                            )}

                            {/* Stage: Contrato (Client signs legally) */}
                            {stage.key === 'contrato' && isActive && (
                              <div className="mt-4 p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 w-full">
                                <div className="text-slate-800 uppercase font-black text-xs md:text-sm tracking-wide flex items-center gap-1.5">
                                  <FileText className="w-5 h-5 text-orange-500" />
                                  Contrato Digital de Adhesión Solux Green
                                </div>
                                <p className="text-xs md:text-sm text-slate-600 font-semibold leading-relaxed">
                                  Tu propuesta comercial ha sido aprobada. Por favor firma digitalmente el contrato para programar la instalación física de tus módulos solares de 550W.
                                </p>
                                <div className="flex flex-wrap gap-3">
                                  <button
                                    onClick={handleSignContract}
                                    className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-xs tracking-wider rounded-xl cursor-pointer shadow-sm transition-all flex items-center gap-2"
                                  >
                                    <CheckSquare className="w-4 h-4" />
                                    <span>Firmar Contrato On-Screen</span>
                                  </button>
                                  <button
                                    onClick={() => alert('📄 Descargando copia PDF del contrato legal Solux Green...')}
                                    className="px-4 py-3 bg-white hover:bg-slate-100 text-slate-700 font-bold uppercase text-xs tracking-wider rounded-xl border border-slate-200 cursor-pointer shadow-sm"
                                  >
                                    Ver Contrato (PDF)
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Stage: CFE Interconnection */}
                            {stage.key === 'tramite_cfe' && !isUpcoming && (
                              <div className="mt-4 p-5 bg-amber-50 border border-amber-200 rounded-2xl w-full space-y-2 text-xs md:text-sm text-slate-700">
                                <span className="font-black text-amber-800 uppercase text-xs md:text-sm tracking-wide block">Solicitud de Medidor Bidireccional ante CFE</span>
                                <p className="font-semibold text-slate-600 leading-relaxed">
                                  Nuestros ingenieros ya ingresaron el expediente técnico ante el Centro de Atención CFE. El trámite de cambio de medidor se encuentra en: <span className="text-amber-700 font-bold">Espera de Unidad de Inspección</span>.
                                </p>
                              </div>
                            )}

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </motion.div>
            )}

            {/* VIEW 2: SIMULADOR DE GENERACION Y AHORRO REAL */}
            {activeTab === 'simulador' && (
              <motion.div
                key="simulador"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 w-full max-w-none"
              >
                
                {/* 1. Ecological impact dashboard widgets */}
                {(() => {
                  const production = calculateSolarProduction(activeProject.estimatedPanels);
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      
                      {/* Generation capacity */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                        <div className="space-y-2">
                          <span className="text-xs text-slate-400 font-black block uppercase tracking-wider">Generación Bimestral</span>
                          <span className="text-2xl md:text-3xl font-black text-slate-800 block font-mono">{production.bimonthlyKWh} kWh</span>
                          <span className="text-xs text-slate-500 font-semibold block">Proyección climatológica regional</span>
                        </div>
                        <div className="w-14 h-14 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center">
                          <Zap className="w-7 h-7 animate-bounce" />
                        </div>
                      </div>

                      {/* Carbon footprint */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                        <div className="space-y-2">
                          <span className="text-xs text-slate-400 font-black block uppercase tracking-wider">CO₂ Evitado</span>
                          <span className="text-2xl md:text-3xl font-black text-emerald-600 block font-mono">{production.co2Offset} kg CO₂</span>
                          <span className="text-xs text-slate-500 font-semibold block">Gases de efecto invernadero prevenidos</span>
                        </div>
                        <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center">
                          <Award className="w-7 h-7" />
                        </div>
                      </div>

                      {/* Equivalency trees */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                        <div className="space-y-2">
                          <span className="text-xs text-slate-400 font-black block uppercase tracking-wider">Árboles Plantados</span>
                          <span className="text-2xl md:text-3xl font-black text-slate-800 block font-mono">{production.treesEquivalent} Árboles</span>
                          <span className="text-xs text-slate-500 font-semibold block">Equivalencia de reforestación</span>
                        </div>
                        <div className="w-14 h-14 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 flex items-center justify-center">
                          <Sparkles className="w-7 h-7" />
                        </div>
                      </div>

                    </div>
                  );
                })()}

                {/* 2. Visual comparative financial charts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Left: Interactive comparison card */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 lg:col-span-5 flex flex-col justify-between shadow-sm">
                    <div className="space-y-4">
                      <span className="text-xs font-black uppercase text-amber-600 tracking-wider block">Simulación de Factura CFE</span>
                      <h3 className="text-base md:text-lg font-black text-slate-900 uppercase tracking-wide">El Impacto en tus Finanzas</h3>
                      <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-semibold">
                        Una vez interconectado tu medidor bidireccional, toda la energía excedente producida por tus paneles solares Solux se inyecta a la red de CFE, reduciendo tu tarifa bimestral a la tarifa mínima de servicio básico.
                      </p>
                    </div>

                    <div className="space-y-4 mt-8">
                      <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl">
                        <span className="text-xs text-slate-500 font-bold block uppercase tracking-wide">Gasto Bimestral Tradicional</span>
                        <span className="text-xl md:text-2xl font-black text-rose-600 font-mono">${activeProject.averageBill.toLocaleString('es-MX')} MXN</span>
                      </div>

                      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                        <span className="text-xs text-slate-500 font-bold block uppercase tracking-wide">Cargo Mínimo Fijo con Solux</span>
                        <span className="text-xl md:text-2xl font-black text-emerald-600 font-mono">$54 MXN</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: SVG Bar Chart comparing the two */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 lg:col-span-7 flex flex-col justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-xs font-black uppercase text-emerald-600 tracking-wider block">Comparador de Consumo Bimestral</span>
                      <h3 className="text-base md:text-lg font-black text-slate-900 uppercase tracking-wide">Gráfica de Reducción Proyectada</h3>
                    </div>

                    {/* SVG Graphic layout */}
                    <div className="flex items-end justify-around h-56 border-b border-slate-200 pb-4 mt-6">
                      
                      {/* Bar 1: CFE Traditional */}
                      <div className="flex flex-col items-center gap-3 w-1/3">
                        <div className="w-16 bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-xl transition-all duration-1000 h-44 relative group">
                          {/* Hover tooltip */}
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-xs font-bold py-1 px-2 rounded text-white border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            ${activeProject.averageBill}
                          </div>
                        </div>
                        <span className="text-xs md:text-sm text-slate-600 font-bold uppercase block text-center">CFE Tradicional</span>
                      </div>

                      {/* Bar 2: Solux Green minimum */}
                      <div className="flex flex-col items-center gap-3 w-1/3">
                        {/* Minimum height representing $54 pesos */}
                        <div className="w-16 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-xl transition-all duration-1000 h-4.5 relative group">
                          {/* Hover tooltip */}
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-xs font-bold py-1 px-2 rounded text-white border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            $54
                          </div>
                        </div>
                        <span className="text-xs md:text-sm text-slate-600 font-bold uppercase block text-center">Con Solux Green</span>
                      </div>

                    </div>

                    <p className="text-xs md:text-sm text-slate-500 italic font-semibold leading-relaxed text-center mt-4 block">
                      * El ahorro neto bimestral proyectado es de: <span className="text-emerald-600 font-bold font-mono">${(activeProject.averageBill - 54).toLocaleString('es-MX')} pesos</span>.
                    </p>
                  </div>

                </div>

              </motion.div>
            )}

          </AnimatePresence>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500 text-center space-y-2">
            <AlertTriangle className="w-12 h-12 text-slate-700" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">Proyectos Solares No Encontrados</span>
            <p className="text-[10px] text-slate-500 max-w-xs">Por favor, registra un proyecto en la pestaña "Asesor Comercial" primero.</p>
          </div>
        )}
      </div>

      {/* 3. BOTTOM TAB NAVIGATION FOR TABLET/MOBILE (lg:hidden) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 z-50 flex justify-around items-center px-4 shadow-lg">
        <button
          onClick={() => setActiveTab('mi_proyecto')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'mi_proyecto' ? 'text-emerald-600 font-black' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Mi Proyecto</span>
          {activeTab === 'mi_proyecto' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-client"
              className="absolute bottom-0 w-8 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('simulador')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'simulador' ? 'text-emerald-650 font-black' : 'text-slate-400'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Simulador</span>
          {activeTab === 'simulador' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-client"
              className="absolute bottom-0 w-8 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>

        <button
          onClick={onExit}
          className="flex flex-col items-center gap-1 cursor-pointer text-rose-500 hover:text-rose-600 py-1 px-3 rounded-xl"
        >
          <Download className="w-5 h-5 rotate-90" />
          <span className="text-[8px] tracking-wider uppercase font-black">Salir</span>
        </button>
      </nav>

      </div>

    </div>
  );
}
