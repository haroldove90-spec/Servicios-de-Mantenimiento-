import React, { useState, useRef, useEffect } from 'react';
import { 
  Wrench, CheckCircle, MapPin, Phone, ArrowLeft, 
  Layers, CheckSquare, Sparkles, Navigation, Clock,
  Eye, PenTool, ShieldAlert, Check, HelpCircle, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SolarProject } from '../types';

interface TechDashboardProps {
  solarProjects: SolarProject[];
  onUpdateSolarProject: (id: string, updated: Partial<SolarProject>) => void;
  onExit: () => void;
}

export default function TechDashboard({
  solarProjects,
  onUpdateSolarProject,
  onExit
}: TechDashboardProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [surveyStatusFilter, setSurveyStatusFilter] = useState<'todos' | 'pendiente' | 'en_proceso' | 'concluido'>('todos');

  // Checklist Form States
  const [noShadows, setNoShadows] = useState<boolean>(true);
  const [roofCondition, setRoofCondition] = useState<'buena' | 'regular' | 'mala'>('buena');
  const [wiringDistance, setWiringDistance] = useState<number>(10);
  const [surveyorNotes, setSurveyorNotes] = useState<string>('');

  // Signature States
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);

  // Selected project object
  const activeProject = solarProjects.find(p => p.id === selectedProjectId);

  // List of active technical assessments (Levantamientos scheduled)
  const technicalAssessments = solarProjects.filter(
    p => p.status === 'levantamiento' || p.siteSurveyStatus !== 'pendiente'
  );

  // Initialize checklist values when active project changes
  useEffect(() => {
    if (activeProject) {
      setNoShadows(activeProject.siteSurveyData?.noShadows ?? true);
      setRoofCondition(activeProject.siteSurveyData?.roofCondition ?? 'buena');
      setWiringDistance(activeProject.siteSurveyData?.wiringDistance ?? 10);
      setSurveyorNotes(activeProject.siteSurveyData?.surveyorNotes ?? '');
      setHasSigned(!!activeProject.siteSurveyData?.clientSignature);
    }
  }, [selectedProjectId]);

  // Canvas drawing functions for signature box
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';

    const coords = getEventCoords(e, canvas);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getEventCoords(e, canvas);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    setHasSigned(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const getEventCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  // Filter assessments
  const filteredAssessments = technicalAssessments.filter(p => {
    if (surveyStatusFilter === 'todos') return true;
    return p.siteSurveyStatus === surveyStatusFilter;
  });

  // Handle saving technical survey checklist
  const handleSaveChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !activeProject) return;

    let signatureDataUrl = activeProject.siteSurveyData?.clientSignature || '';
    if (canvasRef.current && hasSigned) {
      signatureDataUrl = canvasRef.current.toDataURL();
    }

    if (!hasSigned && !activeProject.siteSurveyData?.clientSignature) {
      alert('⚠️ Se requiere la firma digital de autorización del cliente para cerrar el levantamiento.');
      return;
    }

    const updatedSurveyData = {
      noShadows,
      roofCondition,
      wiringDistance: Number(wiringDistance),
      surveyorNotes,
      clientSignature: signatureDataUrl
    };

    const updatedFields: Partial<SolarProject> = {
      siteSurveyStatus: 'concluido',
      status: 'contrato', // Automatically advances to contract phase upon technical completion!
      siteSurveyData: updatedSurveyData
    };

    onUpdateSolarProject(selectedProjectId, updatedFields);
    alert('✅ ¡Check-list técnico y firma registrados con éxito! El estatus ha avanzado a: Firma de Contrato.');
    setSelectedProjectId(null);
  };

  // Map Coordinates mapping
  const cityCoordinates: { [key: string]: { x: number; y: number } } = {
    'Monterrey, Nuevo León': { x: 55, y: 35 },
    'Zapopan, Jalisco': { x: 42, y: 65 },
    'Querétaro, Querétaro': { x: 52, y: 62 }
  };

  const SoluxLogo = () => (
    <svg viewBox="0 0 100 100" className="w-8 h-8 shrink-0">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#F59E0B" strokeWidth="6" />
      <path d="M50,20 C65,35 65,65 50,80 C35,65 35,35 50,20 Z" fill="#F59E0B" className="opacity-90" />
      <circle cx="50" cy="50" r="10" fill="#F59E0B" />
    </svg>
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden" id="tech-solar-root">
      
      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-72 bg-white/95 border-r border-slate-200 p-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Branding */}
          <div className="flex items-center gap-3">
            <SoluxLogo />
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 block">SOLUX GREEN</span>
              <span className="text-[9px] text-[#F59E0B] font-extrabold tracking-widest uppercase">Técnico Campo</span>
            </div>
          </div>
 
          {/* Navigation Items */}
          <nav className="space-y-2">
            <button
              onClick={() => { setSelectedProjectId(null); setSurveyStatusFilter('todos'); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                !selectedProjectId && surveyStatusFilter === 'todos'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Layers className="w-4.5 h-4.5 shrink-0" />
              <span>Agenda Completa</span>
            </button>
 
            <button
              onClick={() => { setSelectedProjectId(null); setSurveyStatusFilter('pendiente'); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                !selectedProjectId && surveyStatusFilter === 'pendiente'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Clock className="w-4.5 h-4.5 shrink-0" />
              <span>Pendientes</span>
            </button>
 
            <button
              onClick={() => { setSelectedProjectId(null); setSurveyStatusFilter('concluido'); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                !selectedProjectId && surveyStatusFilter === 'concluido'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <CheckCircle className="w-4.5 h-4.5 shrink-0" />
              <span>Concluidos</span>
            </button>
          </nav>
        </div>
 
        {/* Bottom selector & exit */}
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-800">
            <span className="text-xs font-extrabold text-slate-500 uppercase font-mono block mb-1">Estatus Sesión</span>
            <span className="font-extrabold text-slate-900 block">Técnico Autorizado</span>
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
 
      {/* 2. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
        
        {/* Mobile top header bar */}
        <header className="lg:hidden bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <SoluxLogo />
            <div>
              <span className="text-xs font-bold text-amber-600 uppercase block tracking-wider">Técnico de Campo</span>
              <h1 className="text-sm font-extrabold text-slate-800 uppercase truncate">
                Agenda ({technicalAssessments.length})
              </h1>
            </div>
          </div>
 
          {/* Quick status selector on mobile */}
          <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <select
              value={surveyStatusFilter}
              onChange={e => { setSelectedProjectId(null); setSurveyStatusFilter(e.target.value as any); }}
              className="bg-transparent border-none text-xs font-bold text-slate-750 outline-none cursor-pointer focus:ring-0 focus:outline-none"
            >
              <option value="todos" className="bg-slate-900 text-slate-300 font-semibold">Todos</option>
              <option value="pendiente" className="bg-slate-900 text-slate-300 font-semibold">Pendientes</option>
              <option value="concluido" className="bg-slate-900 text-slate-300 font-semibold">Concluidos</option>
            </select>
          </div>
        </header>

        {/* Content View Area */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        
        {/* VIEW 1: AGENDA & COORDINATES INTERACTIVE MAP */}
        {!selectedProjectId ? (
          <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden" id="tech-agenda-view">
            
            {/* Left side: list of visits */}
            <div className="w-full lg:w-96 border-r border-slate-200 flex flex-col h-full bg-slate-50/50 shrink-0">
              <div className="p-5 border-b border-slate-100 shrink-0">
                <span className="text-xs md:text-sm font-black uppercase text-slate-600 tracking-wider">Servicios Programados</span>
                <p className="text-xs text-slate-400 font-bold mt-1">Visitas de viabilidad solar asignadas</p>
              </div>

              {/* Scrollable list */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {filteredAssessments.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-sm font-bold">
                    No tienes levantamientos programados.
                  </div>
                ) : (
                  filteredAssessments.map(assessment => {
                    const statusColors = {
                      pendiente: 'border-amber-200 text-amber-700 bg-amber-50',
                      en_proceso: 'border-blue-200 text-blue-700 bg-blue-50',
                      concluido: 'border-emerald-200 text-emerald-700 bg-emerald-50'
                    };

                    return (
                      <div
                        key={assessment.id}
                        className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 transition-all hover:border-slate-300 shadow-xs"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-sm md:text-base font-black text-slate-850 block">{assessment.clientName}</span>
                            <span className="text-xs text-slate-400 font-bold block mt-1">📞 {assessment.clientPhone}</span>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase border ${statusColors[assessment.siteSurveyStatus]}`}>
                            {assessment.siteSurveyStatus === 'concluido' ? 'Concluido' : 'Pendiente'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-600 font-mono">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          <span className="truncate">{assessment.municipalityState}</span>
                        </div>

                        {/* Algorithmic info preview */}
                        <div className="bg-slate-50 p-3 rounded-2xl flex justify-between items-center text-xs text-slate-500 font-bold border border-slate-100">
                          <span>Paneles: <span className="text-slate-800 font-black font-mono">{assessment.estimatedPanels}</span></span>
                          <span>Espacio: <span className="text-slate-800 font-black font-mono">{assessment.availableSpace}m²</span></span>
                        </div>

                        <button
                          onClick={() => setSelectedProjectId(assessment.id)}
                          className="w-full py-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <CheckSquare className="w-4 h-4" />
                          <span>Iniciar Check-list</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right side: Interactive Geolocation Coordinate Map */}
            <div className="flex-1 bg-slate-50/50 p-5 flex flex-col justify-between h-full relative overflow-hidden">
              <div className="space-y-1">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">Rutas de Levantamiento</h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase">Geolocalización interactiva en tiempo real</p>
              </div>

              {/* Styled interactive SVG Map */}
              <div className="flex-1 w-full max-w-2xl mx-auto flex items-center justify-center relative my-4">
                
                {/* SVG Mexico grid lines mimic */}
                <svg viewBox="0 0 100 100" className="w-full h-full max-h-[25rem] text-slate-300 opacity-60">
                  <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E2E8F0" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  
                  {/* Grid background */}
                  <rect width="100" height="100" fill="url(#grid)" />
                  
                  {/* Abstract Mexico Contour mimic path */}
                  <path 
                    d="M 15,30 C 25,25 35,28 45,35 C 55,42 65,35 75,45 C 80,50 85,60 90,75 C 80,85 65,80 50,75 C 40,70 30,65 25,55 C 20,48 10,40 15,30 Z" 
                    fill="none" 
                    stroke="#CBD5E1" 
                    strokeWidth="1.5" 
                    strokeDasharray="3 3"
                  />
                </svg>

                {/* Dynamic pins over the map */}
                {technicalAssessments.map(item => {
                  const coords = cityCoordinates[item.municipalityState] || { x: 50, y: 50 };
                  const isPending = item.siteSurveyStatus !== 'concluido';
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedProjectId(item.id)}
                      className="absolute group z-20 cursor-pointer"
                      style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                      title={`Levantamiento: ${item.clientName}`}
                    >
                      {/* Pulse effect */}
                      <span className={`absolute -left-3.5 -top-3.5 w-10 h-10 rounded-full animate-ping opacity-45 ${isPending ? 'bg-amber-500/30' : 'bg-emerald-500/30'}`}></span>
                      
                      {/* Pin container */}
                      <div className={`relative w-4 h-4 rounded-full border shadow-lg flex items-center justify-center transition-transform group-hover:scale-125 duration-200 ${
                        isPending ? 'bg-amber-500 border-amber-300 text-white' : 'bg-emerald-500 border-emerald-300 text-white'
                      }`}>
                        <MapPin className="w-2.5 h-2.5" />
                      </div>

                      {/* Floating tooltip */}
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-5 bg-white border border-slate-200 text-[8px] py-1 px-2 rounded-lg font-bold text-slate-700 w-32 hidden group-hover:block shadow-lg z-50">
                        <span className="text-slate-800 block font-black truncate">{item.clientName}</span>
                        <span className="text-slate-400 block truncate">{item.municipalityState}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Map Footer indicators */}
              <div className="flex items-center gap-4 text-[9px] text-slate-500 font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>Pendiente Levantamiento</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Levantamiento Concluido</span>
                </div>
              </div>
            </div>

          </div>
        ) : (
          /* VIEW 2: SITE CHECKLIST FORM & CLIENT AUTHORIZATION SIGNATURE */
          <div className="flex-1 overflow-y-auto p-5 md:p-8 w-full">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 space-y-8 shadow-sm w-full"
            >
              <button
                onClick={() => setSelectedProjectId(null)}
                className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors text-xs font-black uppercase tracking-widest cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Volver a Agenda
              </button>

              <div className="border-b border-slate-200 pb-5">
                <span className="text-xs font-black uppercase text-amber-600">Expediente {activeProject?.id}</span>
                <h2 className="text-lg md:text-xl font-black text-slate-800 uppercase mt-1">Check-list de Viabilidad Técnica</h2>
                <p className="text-xs text-slate-500 font-bold block mt-1.5">Cliente: {activeProject?.clientName} • 📞 {activeProject?.clientPhone}</p>
              </div>

              {activeProject?.siteSurveyStatus === 'concluido' ? (
                /* Static view if already completed */
                <div className="space-y-6 text-xs text-slate-600">
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center gap-3">
                    <Check className="w-5 h-5 text-emerald-600" />
                    <div>
                      <span className="text-xs font-black text-slate-800 block uppercase tracking-wide">Levantamiento Técnico Terminado</span>
                      <span className="text-[9px] text-slate-500 block mt-0.5">La viabilidad de este predio ha sido confirmada</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-200 rounded-2xl">
                    <div>
                      <span className="text-slate-500 block">Ausencia de Sombras:</span>
                      <span className="font-extrabold text-slate-800">{activeProject.siteSurveyData?.noShadows ? 'SÍ (Sin sombras significativas)' : 'NO (Presencia de sombras)'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Estado de Azotea:</span>
                      <span className="font-extrabold text-slate-800 uppercase">{activeProject.siteSurveyData?.roofCondition}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Distancia al Medidor:</span>
                      <span className="font-extrabold text-slate-800 font-mono">{activeProject.siteSurveyData?.wiringDistance} metros</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Notas de Levantamiento:</span>
                      <p className="font-bold text-slate-800 mt-1 italic">"{activeProject.siteSurveyData?.surveyorNotes || 'Sin comentarios'}"</p>
                    </div>
                  </div>

                  {activeProject.siteSurveyData?.clientSignature && (
                    <div className="space-y-1.5">
                      <span className="text-slate-500 text-[10px] uppercase font-bold block">Firma de Conformidad del Cliente:</span>
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex justify-center max-w-sm">
                        <img src={activeProject.siteSurveyData.clientSignature} alt="Firma cliente" className="h-20 opacity-90" referrerPolicy="no-referrer" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Form view if pending */
                <form onSubmit={handleSaveChecklist} className="space-y-6 text-xs text-slate-600">
                  
                  {/* Question 1: Shadows */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wide block">1. Validación de ausencia de sombras significativas *</label>
                    <p className="text-[9px] text-slate-400 font-bold block">¿El área de instalación propuesta está libre de sombras por árboles, edificios colindantes o tinacos?</p>
                    <div className="flex gap-2 pt-1.5">
                      <button
                        type="button"
                        onClick={() => setNoShadows(true)}
                        className={`px-4 py-2 rounded-xl font-bold uppercase transition-all cursor-pointer ${
                          noShadows 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-slate-50 border border-slate-200 text-slate-500'
                        }`}
                      >
                        Sí, libre de sombras
                      </button>
                      <button
                        type="button"
                        onClick={() => setNoShadows(false)}
                        className={`px-4 py-2 rounded-xl font-bold uppercase transition-all cursor-pointer ${
                          !noShadows 
                            ? 'bg-rose-600 text-white' 
                            : 'bg-slate-50 border border-slate-200 text-slate-500'
                        }`}
                      >
                        No, tiene sombras críticas
                      </button>
                    </div>
                  </div>

                  {/* Question 2: Roof Conditions */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wide block">2. Condiciones de la loza, piso o azotea *</label>
                    <p className="text-[9px] text-slate-400 font-bold block">Evalúa la integridad física de la superficie para anclar las estructuras de aluminio.</p>
                    <div className="grid grid-cols-3 gap-2 pt-1.5">
                      {(['buena', 'regular', 'mala'] as const).map(cond => (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => setRoofCondition(cond)}
                          className={`py-2 rounded-xl font-bold uppercase transition-all cursor-pointer text-center ${
                            roofCondition === cond 
                              ? cond === 'buena' ? 'bg-emerald-600 text-white' : cond === 'regular' ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'
                              : 'bg-slate-50 border border-slate-200 text-slate-500'
                          }`}
                        >
                          {cond === 'buena' ? 'Buena Estructura' : cond === 'regular' ? 'Mantenimiento' : 'Inviable (Daños)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Question 3: Cable Distance */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wide block">3. Medición de distancia física (Metros) *</label>
                    <p className="text-[9px] text-slate-400 font-bold block">Distancia lineal desde la ubicación de los paneles/inversor hasta el medidor/centro de carga para estimación de cableado extra.</p>
                    <div className="relative max-w-xs pt-1.5">
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={wiringDistance}
                        onChange={e => setWiringDistance(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">metros</span>
                    </div>
                  </div>

                  {/* Comments Notes */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wide block">4. Notas de campo adicionales</label>
                    <textarea
                      placeholder="Detalla si requiere estructura inclinada, material del techo, requerimientos especiales del cliente, etc."
                      value={surveyorNotes}
                      onChange={e => setSurveyorNotes(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Canvas Digital Signature */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wide block">5. Firma digital de autorización del cliente *</label>
                    <p className="text-[9px] text-slate-400 font-bold block">El cliente firma en pantalla otorgando autorización técnica para el levantamiento en el inmueble.</p>
                    
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden max-w-sm mt-2">
                      <div className="p-2 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 font-bold flex items-center gap-1">
                          <PenTool className="w-3.5 h-3.5" /> Firmar en el recuadro blanco
                        </span>
                        <button
                          type="button"
                          onClick={clearCanvas}
                          className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded uppercase text-[8px]"
                        >
                          Limpiar
                        </button>
                      </div>

                      <canvas
                        ref={canvasRef}
                        width={350}
                        height={120}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="bg-white w-full h-[120px] cursor-crosshair block"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(null)}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider rounded-xl cursor-pointer border border-slate-200"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-xs cursor-pointer"
                    >
                      Cerrar Levantamiento Técnico
                    </button>
                  </div>

                </form>
              )}

            </motion.div>
          </div>
        )}

      </div>

      {/* 3. BOTTOM TAB NAVIGATION FOR TABLET/MOBILE (lg:hidden) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 z-50 flex justify-around items-center px-4 shadow-lg">
        <button
          onClick={() => { setSelectedProjectId(null); setSurveyStatusFilter('todos'); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            !selectedProjectId && surveyStatusFilter === 'todos' ? 'text-amber-600 font-black' : 'text-slate-400'
          }`}
        >
          <Layers className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Agenda</span>
          {!selectedProjectId && surveyStatusFilter === 'todos' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-tech"
              className="absolute bottom-0 w-8 h-0.5 bg-amber-500 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => { setSelectedProjectId(null); setSurveyStatusFilter('pendiente'); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            !selectedProjectId && surveyStatusFilter === 'pendiente' ? 'text-amber-600 font-black' : 'text-slate-400'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Pendientes</span>
          {!selectedProjectId && surveyStatusFilter === 'pendiente' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-tech"
              className="absolute bottom-0 w-8 h-0.5 bg-amber-500 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => { setSelectedProjectId(null); setSurveyStatusFilter('concluido'); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            !selectedProjectId && surveyStatusFilter === 'concluido' ? 'text-amber-600 font-black' : 'text-slate-400'
          }`}
        >
          <CheckCircle className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Concluidos</span>
          {!selectedProjectId && surveyStatusFilter === 'concluido' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-tech"
              className="absolute bottom-0 w-8 h-0.5 bg-amber-500 rounded-full"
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
