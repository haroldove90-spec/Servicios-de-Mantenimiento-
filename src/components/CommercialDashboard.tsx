import React, { useState } from 'react';
import { 
  TrendingUp, Users, DollarSign, Plus, Briefcase, 
  Clock, CheckCircle, Search, Percent, Filter,
  AlertTriangle, FileText, Upload, MapPin, Check,
  Sparkles, Eye, Download, Info, ChevronRight, FileCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SolarProject } from '../types';

interface CommercialDashboardProps {
  solarProjects: SolarProject[];
  onAddSolarProject: (project: SolarProject) => void;
  onUpdateSolarProject: (id: string, updated: Partial<SolarProject>) => void;
  onExit: () => void;
}

export default function CommercialDashboard({
  solarProjects,
  onAddSolarProject,
  onUpdateSolarProject,
  onExit
}: CommercialDashboardProps) {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'nuevo' | 'cotizador'>('pipeline');
  const [selectedProject, setSelectedProject] = useState<SolarProject | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');

  // Interactive Quoter state (independent or for selected client)
  const [quoteBill, setQuoteBill] = useState<number>(2500);
  const [quoteSpace, setQuoteSpace] = useState<number>(40);
  const [quoteOwnership, setQuoteOwnership] = useState<'propietario' | 'arrendatario_autorizado'>('propietario');
  const [quoteCFEStatus, setQuoteCFEStatus] = useState<'activo_sin_adeudo' | 'con_adeudo'>('activo_sin_adeudo');
  
  // Financing simulator in Quoter
  const [quotePayMethod, setQuotePayMethod] = useState<'contado' | 'msi' | 'bancario' | 'directo'>('directo');
  const [quoteFinancingMonths, setQuoteFinancingMonths] = useState<number>(6);
  const [includeVoltageUpgrade, setIncludeVoltageUpgrade] = useState<boolean>(false);

  // New lead form states
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formMunicipality, setFormMunicipality] = useState('');
  const [formBill, setFormBill] = useState('1800');
  const [formSpace, setFormSpace] = useState('30');
  const [formMeters, setFormMeters] = useState('1');
  const [formCFE, setFormCFE] = useState<'activo_sin_adeudo' | 'con_adeudo'>('activo_sin_adeudo');
  const [formOwnership, setFormOwnership] = useState<'propietario' | 'arrendatario_autorizado'>('propietario');
  const [formPayMethod, setFormPayMethod] = useState<'contado' | 'msi' | 'bancario' | 'directo'>('contado');

  // Simulated upload state for multimedia files
  const [uploadedFiles, setUploadedFiles] = useState<{ [key: string]: { name: string; url: string; progress: number } }>({});
  const [dragActiveField, setDragActiveField] = useState<string | null>(null);

  // Levantamiento technical deposit receipt state
  const [surveyReceiptFile, setSurveyReceiptFile] = useState<string | null>(null);
  const [surveyReceiptUploading, setSurveyReceiptUploading] = useState(false);

  // Notification Banner
  const [notification, setNotification] = useState<string | null>(null);

  const triggerNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // Calculations for algorithms
  const calculatePanels = (billAmount: number) => {
    // 2 panels for each $1,000 pesos of bimonthly consumption
    const factor = Math.ceil(billAmount / 1000);
    return Math.max(2, factor * 2);
  };

  const calculateRequiredArea = (panelsCount: number) => {
    // 2.2 square meters per panel
    return Number((panelsCount * 2.2).toFixed(1));
  };

  const costPerPanel = 8500; // base price

  const calculateTotalInvestment = (panels: number, addVoltageUpgrade: boolean) => {
    let base = panels * costPerPanel;
    if (addVoltageUpgrade) {
      base += 1500; // $1,500 220v voltage upgrade surcharge
    }
    return base;
  };

  // Financing calculation helper
  const getFinancingBreakdown = (amount: number, method: 'contado' | 'msi' | 'bancario' | 'directo', months: number) => {
    let downPayment = 0;
    let monthly = 0;
    let rate = 0;
    
    if (method === 'contado') {
      downPayment = amount;
      monthly = 0;
    } else if (method === 'msi') {
      downPayment = 0;
      monthly = amount / 12; // 12 MSI default
    } else if (method === 'bancario') {
      downPayment = amount * 0.10; // 10% downpayment bank standard
      const principal = amount - downPayment;
      monthly = (principal * 1.15) / 24; // 15% interest flat over 24 months
    } else if (method === 'directo') {
      downPayment = amount * 0.30; // 30% downpayment Solux
      const principal = amount - downPayment;
      rate = 4.9; // 4.9% interest monthly
      // direct monthly payment standard formula with simple interest
      const totalToPay = principal * (1 + (rate / 100));
      monthly = totalToPay / months;
    }

    return {
      downPayment: Math.round(downPayment),
      monthlyPayment: Math.round(monthly),
      interestRate: rate,
      months: method === 'msi' ? 12 : (method === 'bancario' ? 24 : months)
    };
  };

  // Handle Drag & Drop simulation
  const handleDrag = (e: React.DragEvent, fieldKey: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActiveField(fieldKey);
    } else if (e.type === "dragleave") {
      setDragActiveField(null);
    }
  };

  const handleDrop = (e: React.DragEvent, fieldKey: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActiveField(null);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      simulateFileUpload(fieldKey, e.dataTransfer.files[0].name);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldKey: string) => {
    if (e.target.files && e.target.files[0]) {
      simulateFileUpload(fieldKey, e.target.files[0].name);
    }
  };

  const simulateFileUpload = (fieldKey: string, fileName: string) => {
    // Set initial uploading state
    setUploadedFiles(prev => ({
      ...prev,
      [fieldKey]: { name: fileName, url: '', progress: 10 }
    }));

    // Animate progress bar simulation
    let currentProgress = 10;
    const interval = setInterval(() => {
      currentProgress += 30;
      if (currentProgress >= 100) {
        clearInterval(interval);
        const placeholderImgs: { [key: string]: string } = {
          cfeReceiptFront: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=400&auto=format&fit=crop&q=60',
          cfeReceiptBack: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=400&auto=format&fit=crop&q=60',
          facade: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=60',
          accessVideo: 'video_thumbnail', // specific
          roofAngle1: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=400&auto=format&fit=crop&q=60',
          roofAngle2: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&auto=format&fit=crop&q=60',
          meterAndPanel: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&auto=format&fit=crop&q=60'
        };

        setUploadedFiles(prev => ({
          ...prev,
          [fieldKey]: { 
            name: fileName, 
            url: placeholderImgs[fieldKey] || 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&auto=format&fit=crop&q=60', 
            progress: 100 
          }
        }));
      } else {
        setUploadedFiles(prev => ({
          ...prev,
          [fieldKey]: { ...prev[fieldKey], progress: currentProgress }
        }));
      }
    }, 200);
  };

  // Submit Lead Form
  const handleRegisterClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone || !formMunicipality) {
      triggerNotification('❌ Por favor, llena todos los datos de contacto principales.');
      return;
    }

    const bill = Number(formBill);
    const space = Number(formSpace);
    const panels = calculatePanels(bill);
    const areaReq = calculateRequiredArea(panels);
    const alert220v = panels > 4;
    const investment = calculateTotalInvestment(panels, alert220v);

    // Grab file paths
    const cfeFront = uploadedFiles['cfeReceiptFront']?.url || '';
    const cfeBack = uploadedFiles['cfeReceiptBack']?.url || '';
    const fac = uploadedFiles['facade']?.url || '';
    const accVid = uploadedFiles['accessVideo']?.name || '';
    const r1 = uploadedFiles['roofAngle1']?.url || '';
    const r2 = uploadedFiles['roofAngle2']?.url || '';
    const met = uploadedFiles['meterAndPanel']?.url || '';

    const newProject: SolarProject = {
      id: `proj_${Date.now()}`,
      clientName: formName,
      clientPhone: formPhone,
      municipalityState: formMunicipality,
      averageBill: bill,
      availableSpace: space,
      metersCount: Number(formMeters),
      cfeStatus: formCFE,
      paymentMethodDesired: formPayMethod,
      propertyOwnership: formOwnership,
      evidence: {
        cfeReceiptFront: cfeFront,
        cfeReceiptBack: cfeBack,
        facade: fac,
        accessVideo: accVid,
        roofAngle1: r1,
        roofAngle2: r2,
        meterAndPanel: met
      },
      estimatedPanels: panels,
      requiredArea: areaReq,
      voltageAlert220v: alert220v,
      voltageUpgradeQuoted: alert220v,
      totalInvestment: investment,
      financing: {
        type: formPayMethod,
        ...getFinancingBreakdown(investment, formPayMethod, 6)
      },
      siteSurveyPaid: false,
      siteSurveyStatus: 'pendiente',
      status: 'validacion',
      payments: [],
      createdDate: new Date().toISOString().split('T')[0]
    };

    onAddSolarProject(newProject);
    triggerNotification('🎉 ¡Proyecto Solar Creado Exitosamente! Se ha guardado en el expediente digital.');
    
    // Clear form
    setFormName('');
    setFormPhone('');
    setFormMunicipality('');
    setFormBill('1800');
    setFormSpace('30');
    setFormMeters('1');
    setUploadedFiles({});
    setActiveTab('pipeline');
  };

  // Save selected project financing configuration
  const handleSaveFinancing = (proj: SolarProject, method: 'contado' | 'msi' | 'bancario' | 'directo', months: number, upgradeVoltage: boolean) => {
    const totalAmount = calculateTotalInvestment(proj.estimatedPanels, upgradeVoltage);
    const financeDetails = getFinancingBreakdown(totalAmount, method, months);
    
    const update: Partial<SolarProject> = {
      paymentMethodDesired: method,
      voltageUpgradeQuoted: upgradeVoltage,
      totalInvestment: totalAmount,
      financing: {
        type: method,
        ...financeDetails
      }
    };

    onUpdateSolarProject(proj.id, update);
    setSelectedProject(prev => prev ? { ...prev, ...update } : null);
    triggerNotification('💼 Plan de financiamiento actualizado en el expediente del cliente.');
  };

  // Register site survey fee ($250)
  const handleUploadSurveyReceipt = (projId: string) => {
    setSurveyReceiptUploading(true);
    setTimeout(() => {
      const mockReceiptUrl = 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400&auto=format&fit=crop&q=60';
      
      const update: Partial<SolarProject> = {
        siteSurveyPaid: true,
        siteSurveyReceipt: mockReceiptUrl,
        siteSurveyStatus: 'pendiente',
        status: 'levantamiento', // Automatically advances to technical site assessment!
        payments: [
          { id: `pay_${Date.now()}`, concept: 'Levantamiento Técnico', amount: 250, date: new Date().toISOString().split('T')[0], status: 'pagado' }
        ]
      };

      onUpdateSolarProject(projId, update);
      setSelectedProject(prev => prev ? { ...prev, ...update } : null);
      setSurveyReceiptFile(mockReceiptUrl);
      setSurveyReceiptUploading(false);
      triggerNotification('💰 ¡Pago de Levantamiento de $250 pesos registrado! Proyecto asignado al Técnico Instalador.');
    }, 1500);
  };

  // Generate Preliminary Quote Printable text
  const handleDownloadQuote = (proj: SolarProject) => {
    const panels = proj.estimatedPanels;
    const area = proj.requiredArea;
    const inv = proj.totalInvestment;
    const voltageText = proj.voltageAlert220v ? 'SÍ (Cambio a 220V requerido)' : 'NO (Acometida 110V suficiente)';

    const quoteText = `
=========================================
      SOLUX GREEN - PROPUESTA SOLAR
=========================================
Cliente: ${proj.clientName}
Contacto: ${proj.clientPhone}
Ubicación: ${proj.municipalityState}
Fecha de Emisión: ${new Date().toLocaleDateString('es-MX')}
Vigencia: 15 días hábiles

-----------------------------------------
DIAGNÓSTICO Y REQUERIMIENTOS:
-----------------------------------------
Consumo Bimestral Promedio: $${proj.averageBill.toLocaleString('es-MX')} MXN
Cantidad de Paneles Estimada: ${panels} unidades
Área de Instalación Mínima: ${area} m²
Alerta de Voltaje (Acometida): ${voltageText}

-----------------------------------------
INVERSIÓN ESTIMADA:
-----------------------------------------
Inversión Base Sistemas Solux: $${inv.toLocaleString('es-MX')} MXN
Forma de Pago Deseada: ${proj.paymentMethodDesired.toUpperCase()}

Simulador de Pagos:
- Enganche Sugerido (30%): $${(proj.financing?.downPayment || 0).toLocaleString('es-MX')} MXN
- Plazo Seleccionado: ${proj.financing?.months || 6} meses
- Pago Mensual Estimado: $${(proj.financing?.monthlyPayment || 0).toLocaleString('es-MX')} MXN

-----------------------------------------
Garantía Solux Green:
* 25 Años de rendimiento en módulos solares.
* 10 Años en microinversores.

NOTA IMPORTANTE:
"Esta propuesta es de carácter preliminar y está sujeta a validación física en sitio mediante el levantamiento técnico para confirmar viabilidad y distancias de cableado reales."
=========================================
    `;

    // Trigger a real file download in browser
    const element = document.createElement("a");
    const file = new Blob([quoteText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Propuesta_Solar_Solux_${proj.clientName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    triggerNotification('💾 Descargando propuesta preliminar en formato estructurado de texto...');
  };

  // Filter projects list
  const filteredProjects = solarProjects.filter(p => {
    const matchesSearch = p.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.municipalityState.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'todos' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const SoluxLogo = () => (
    <svg viewBox="0 0 100 100" className="w-8 h-8 shrink-0">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#F59E0B" strokeWidth="6" />
      <path d="M50,20 C65,35 65,65 50,80 C35,65 35,35 50,20 Z" fill="#F59E0B" className="opacity-90" />
      <circle cx="50" cy="50" r="10" fill="#F59E0B" />
    </svg>
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden" id="commercial-solar-root">
      
      {/* Dynamic Notification Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-emerald-600 border border-emerald-500 shadow-xl text-xs font-bold flex items-center gap-2 text-white max-w-sm"
          >
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-100" />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-72 bg-white/95 border-r border-slate-200 p-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Branding */}
          <div className="flex items-center gap-3">
            <SoluxLogo />
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 block">SOLUX GREEN</span>
              <span className="text-[9px] text-[#F59E0B] font-extrabold tracking-widest uppercase">Asesor Comercial</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-2">
            <button
              onClick={() => { setActiveTab('pipeline'); setSelectedProject(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'pipeline'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Briefcase className="w-4.5 h-4.5 shrink-0" />
              <span>Proyectos ({solarProjects.length})</span>
            </button>

            <button
              onClick={() => { setActiveTab('nuevo'); setSelectedProject(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'nuevo'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Plus className="w-4.5 h-4.5 shrink-0" />
              <span>Nuevo Prospecto</span>
            </button>

            <button
              onClick={() => { setActiveTab('cotizador'); setSelectedProject(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === 'cotizador'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Sparkles className="w-4.5 h-4.5 shrink-0" />
              <span>Cotizador Exprés</span>
            </button>
          </nav>
        </div>

        {/* Bottom stats & exit */}
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-800 space-y-1">
            <span className="text-xs font-extrabold text-slate-500 uppercase font-mono block">Comisiones Mes</span>
            <span className="font-black text-emerald-600 text-sm block">${(solarProjects.filter(p=>p.status === 'instalacion' || p.status === 'operacion').length * 4500).toLocaleString('es-MX')} MXN</span>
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
              <span className="text-xs font-bold text-amber-600 uppercase block tracking-wider">Asesor Comercial</span>
              <h1 className="text-sm font-extrabold text-slate-800 uppercase truncate">
                {activeTab === 'pipeline' ? 'Expedientes' : activeTab === 'nuevo' ? 'Nuevo' : 'Cotizador'}
              </h1>
            </div>
          </div>

          <div className="text-xs bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-xl font-bold border border-slate-200">
            ID: Solux-005
          </div>
        </header>

        {/* Content View Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
        
        {/* VIEW 1: PIPELINE & SEARCH / SELECTION LIST */}
        {activeTab === 'pipeline' && (
          <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
            
            {/* Left side list of current clients */}
            <div className="w-full md:w-80 border-r border-slate-200 flex flex-col h-full bg-slate-50/50 shrink-0">
              {/* Search and Filters */}
              <div className="p-4 border-b border-slate-200 space-y-3 shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar cliente..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder-slate-400"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="w-full bg-white border border-slate-200 py-1 px-2 rounded-lg text-[10px] text-slate-600 focus:outline-none"
                  >
                    <option value="todos">Todos los Estatus</option>
                    <option value="validacion">Validación Inicial</option>
                    <option value="levantamiento">Levantamiento</option>
                    <option value="contrato">Firma de Contrato</option>
                    <option value="instalacion">Instalación</option>
                    <option value="tramite_cfe">Trámite CFE</option>
                    <option value="operacion">En Operación</option>
                  </select>
                </div>
              </div>

              {/* List item scroll area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <span className="text-xs font-black uppercase text-slate-400 px-1 tracking-wider block">Oportunidades Activas</span>
                
                {filteredProjects.length === 0 ? (
                  <div className="text-center py-10 text-slate-650 text-xs font-bold">
                    Ningún proyecto coincide
                  </div>
                ) : (
                  filteredProjects.map(proj => {
                    const isSelected = selectedProject?.id === proj.id;
                    const statusColors: { [key: string]: string } = {
                      validacion: 'text-blue-600 bg-blue-50 border-blue-100',
                      levantamiento: 'text-amber-700 bg-amber-50 border-amber-100',
                      contrato: 'text-purple-600 bg-purple-50 border-purple-100',
                      instalacion: 'text-orange-600 bg-orange-50 border-orange-100',
                      tramite_cfe: 'text-amber-600 bg-yellow-50 border-yellow-100',
                      operacion: 'text-emerald-700 bg-emerald-50 border-emerald-100'
                    };

                    const statusLabels: { [key: string]: string } = {
                      validacion: 'Validación',
                      levantamiento: 'Levantamiento',
                      contrato: 'Contrato',
                      instalacion: 'Instalación',
                      tramite_cfe: 'Trámite CFE',
                      operacion: 'Operando'
                    };

                    return (
                      <button
                        key={proj.id}
                        onClick={() => setSelectedProject(proj)}
                        className={`w-full p-4.5 rounded-2xl border text-left transition-all relative block ${
                          isSelected 
                            ? 'bg-amber-50/80 border-amber-500 text-slate-900 shadow-xs' 
                            : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-sm md:text-base font-black tracking-tight block max-w-[70%] truncate text-slate-800">{proj.clientName}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-extrabold uppercase border ${statusColors[proj.status]}`}>
                            {statusLabels[proj.status]}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2.5 font-mono">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate text-slate-500">{proj.municipalityState}</span>
                        </div>

                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100">
                          <span className="text-xs font-bold text-slate-400">Consumo:</span>
                          <span className="text-xs md:text-sm font-black text-amber-600 font-mono">${proj.averageBill.toLocaleString('es-MX')}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right side Detailed Lead View */}
            <div className="flex-1 overflow-y-auto p-5 md:p-6 bg-slate-50/50 relative">
              <AnimatePresence mode="wait">
                {selectedProject ? (
                  <motion.div
                    key={selectedProject.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    {/* Title Details Card */}
                    <div className="bg-white border border-slate-200/80 rounded-3xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] bg-slate-100 border border-slate-200 font-mono text-slate-500 px-2 py-0.5 rounded-md">ID: {selectedProject.id}</span>
                          <span className="text-[9px] text-slate-400 font-bold">{selectedProject.createdDate}</span>
                        </div>
                        <h2 className="text-base font-black text-slate-800 mt-1 uppercase tracking-tight">{selectedProject.clientName}</h2>
                        <span className="text-[10px] text-slate-500 font-bold">📞 {selectedProject.clientPhone} • {selectedProject.municipalityState}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDownloadQuote(selectedProject)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-wider border border-slate-200 cursor-pointer transition-all"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Descargar Propuesta</span>
                        </button>
                      </div>
                    </div>

                    {/* TWO COLUMN GRID DETAILS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      
                      {/* Sub-Card 1: Expediente Digital (Multimedia) */}
                      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4 shadow-xs">
                        <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-orange-500" />
                          <div>
                            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">Expediente Digital</h3>
                            <p className="text-[9px] text-slate-400 font-bold">Evidencias fotográficas del predio</p>
                          </div>
                        </div>

                        {/* List of multimedia attachments */}
                        <div className="grid grid-cols-2 gap-3 text-[10px]">
                          {/* Recibo Frente */}
                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between h-24">
                            <span className="font-extrabold text-slate-500 block uppercase text-[8px] tracking-wide">Recibo CFE Frente</span>
                            {selectedProject.evidence.cfeReceiptFront ? (
                              <div className="flex items-center justify-between text-emerald-600 font-bold mt-2">
                                <span className="truncate max-w-[80%]">cfe_frente.jpg</span>
                                <Check className="w-3.5 h-3.5 shrink-0" />
                              </div>
                            ) : (
                              <span className="text-rose-600 font-semibold mt-2">Sin cargar</span>
                            )}
                          </div>

                          {/* Recibo Reverso */}
                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between h-24">
                            <span className="font-extrabold text-slate-500 block uppercase text-[8px] tracking-wide">Recibo CFE Reverso</span>
                            {selectedProject.evidence.cfeReceiptBack ? (
                              <div className="flex items-center justify-between text-emerald-600 font-bold mt-2">
                                <span className="truncate max-w-[80%]">cfe_reverso.jpg</span>
                                <Check className="w-3.5 h-3.5 shrink-0" />
                              </div>
                            ) : (
                              <span className="text-rose-600 font-semibold mt-2">Sin cargar</span>
                            )}
                          </div>

                          {/* Fachada */}
                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between h-24">
                            <span className="font-extrabold text-slate-500 block uppercase text-[8px] tracking-wide">Fachada Inmueble</span>
                            {selectedProject.evidence.facade ? (
                              <div className="flex items-center justify-between text-emerald-600 font-bold mt-2">
                                <span className="truncate max-w-[80%]">fachada.jpg</span>
                                <Check className="w-3.5 h-3.5 shrink-0" />
                              </div>
                            ) : (
                              <span className="text-rose-600 font-semibold mt-2">Sin cargar</span>
                            )}
                          </div>

                          {/* Acceso Video */}
                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between h-24">
                            <span className="font-extrabold text-slate-500 block uppercase text-[8px] tracking-wide">Acceso Azotea (Video)</span>
                            {selectedProject.evidence.accessVideo ? (
                              <div className="flex items-center justify-between text-amber-600 font-bold mt-2">
                                <span className="truncate max-w-[80%]">video_acceso.mp4</span>
                                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              </div>
                            ) : (
                              <span className="text-rose-600 font-semibold mt-2">Sin cargar</span>
                            )}
                          </div>
                        </div>

                        {/* Property Ownership details */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-600">
                          <span>Validación de Inmueble:</span>
                          <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full uppercase border border-emerald-100">
                            {selectedProject.propertyOwnership === 'propietario' ? 'Propietario Legal' : 'Arrendatario Autorizado'}
                          </span>
                        </div>
                      </div>

                      {/* Sub-Card 2: Cotizador Express & Voltaje Alert */}
                      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4 flex flex-col justify-between shadow-xs">
                        <div>
                          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Percent className="w-4 h-4 text-amber-500" />
                            <div>
                              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">Cálculo de Paneles Solares</h3>
                              <p className="text-[9px] text-slate-400 font-bold">Algoritmo de dimensionamiento exprés</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-4 text-xs">
                            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                              <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wide">Paneles Estimados</span>
                              <span className="text-lg font-black text-slate-800 font-mono mt-1 block">{selectedProject.estimatedPanels}</span>
                              <span className="text-[8px] text-slate-400">Módulos de 550W</span>
                            </div>

                            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                              <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wide">Área Requerida</span>
                              <span className="text-lg font-black text-slate-800 font-mono mt-1 block">{selectedProject.requiredArea} m²</span>
                              <span className="text-[8px] text-slate-400">Espacio disponible: {selectedProject.availableSpace} m²</span>
                            </div>
                          </div>

                          {/* Voltage Alert */}
                          {selectedProject.estimatedPanels > 4 && (
                            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 mt-4 space-y-1.5">
                              <div className="flex items-center gap-1.5 text-amber-700 font-black text-[10px] uppercase">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                                <span>Alerta de Voltaje CFE</span>
                              </div>
                              <p className="text-[10px] text-slate-600 font-medium">
                                El sistema supera los 4 paneles. Se requiere cambio de acometida a <span className="text-amber-700 font-bold">220V</span>.
                              </p>
                              <div className="flex items-center gap-2 pt-1">
                                <input
                                  type="checkbox"
                                  id={`voltage-quote-check-${selectedProject.id}`}
                                  checked={selectedProject.voltageUpgradeQuoted}
                                  onChange={e => {
                                    handleSaveFinancing(selectedProject, selectedProject.paymentMethodDesired, selectedProject.financing?.months || 6, e.target.checked);
                                  }}
                                  className="rounded border-slate-300 bg-white text-amber-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                                />
                                <label htmlFor={`voltage-quote-check-${selectedProject.id}`} className="text-[9px] text-slate-500 font-bold uppercase cursor-pointer">
                                  Cotizar adecuación por separado (+$1,500 MXN)
                                </label>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs mt-4">
                          <span className="font-bold text-slate-400">Inversión Solar Total:</span>
                          <span className="font-black text-amber-600 font-mono text-base">${selectedProject.totalInvestment.toLocaleString('es-MX')} MXN</span>
                        </div>
                      </div>

                    </div>

                    {/* THIRD CARD: GESTIÓN DE FINANCIAMIENTO & COMPROBANTE LEVANTAMIENTO */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      
                      {/* Interactive Financing Simulator in Details */}
                      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4 shadow-xs">
                        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-orange-500" />
                            <div>
                              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">Planes de Financiamiento</h3>
                              <p className="text-[9px] text-slate-400 font-bold">Simulación y estructuración de pagos</p>
                            </div>
                          </div>
                        </div>

                        {/* Pay method tabs */}
                        <div className="grid grid-cols-4 gap-2">
                          {(['contado', 'msi', 'bancario', 'directo'] as const).map(method => (
                            <button
                              key={method}
                              onClick={() => handleSaveFinancing(selectedProject, method, quoteFinancingMonths, selectedProject.voltageUpgradeQuoted)}
                              className={`py-2 rounded-xl text-[9px] font-black uppercase border transition-all cursor-pointer ${
                                selectedProject.paymentMethodDesired === method
                                  ? 'bg-amber-600 border-amber-500 text-white shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              {method === 'msi' ? 'MSI (12)' : method}
                            </button>
                          ))}
                        </div>

                        {/* Financing Terms for Solux Direct Financing */}
                        {selectedProject.paymentMethodDesired === 'directo' && (
                          <div className="bg-slate-50 p-3.5 border border-slate-200 rounded-2xl space-y-3">
                            <div className="flex items-center justify-between text-[10px] text-slate-600">
                              <span>Plazo Directo Solux:</span>
                              <div className="flex items-center gap-2">
                                {[3, 4, 5, 6].map(months => (
                                  <button
                                    key={months}
                                    onClick={() => handleSaveFinancing(selectedProject, 'directo', months, selectedProject.voltageUpgradeQuoted)}
                                    className={`px-2 py-1 rounded font-mono text-[10px] font-bold ${
                                      selectedProject.financing?.months === months
                                        ? 'bg-amber-500 text-white font-black'
                                        : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                                    }`}
                                  >
                                    {months}M
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="text-[9px] text-slate-500 font-semibold uppercase block">
                              * Tasa de interés mensual: 4.9%
                            </div>
                          </div>
                        )}

                        {/* Payment Details dynamic table */}
                        <div className="bg-slate-50 p-3.5 border border-slate-200 rounded-2xl space-y-2.5 text-xs">
                          <div className="flex justify-between items-center text-slate-500 text-[11px]">
                            <span>Enganche Requerido (30%):</span>
                            <span className="font-extrabold text-slate-800 font-mono">${(selectedProject.financing?.downPayment || 0).toLocaleString('es-MX')} MXN</span>
                          </div>
                          
                          <div className="flex justify-between items-center text-slate-500 text-[11px]">
                            <span>Tasa de Interés:</span>
                            <span className="font-extrabold text-slate-800 font-mono">{selectedProject.financing?.interestRate || 0}%</span>
                          </div>

                          <div className="flex justify-between items-center text-slate-500 text-[11px] pt-1.5 border-t border-slate-200/60">
                            <span className="font-bold text-slate-700">Mensualidades ({selectedProject.financing?.months || 12} meses):</span>
                            <span className="font-black text-amber-600 font-mono text-xs">${(selectedProject.financing?.monthlyPayment || 0).toLocaleString('es-MX')} MXN</span>
                          </div>
                        </div>
                      </div>

                      {/* Comprobante de Levantamiento Técnico ($250) */}
                      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4 flex flex-col justify-between shadow-xs">
                        <div className="space-y-3">
                          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-emerald-500" />
                            <div>
                              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">Pago de Levantamiento Técnico</h3>
                              <p className="text-[9px] text-slate-400 font-bold">Registro de depósito para viabilidad</p>
                            </div>
                          </div>

                          <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                            Para avanzar a la visita del instalador, se requiere capturar el pago del depósito de <span className="text-amber-600 font-extrabold font-mono">$250 pesos</span> por concepto de levantamiento en sitio.
                          </p>

                          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 text-[10px] text-emerald-800 font-medium leading-relaxed">
                            💡 <span className="font-bold text-emerald-700">Aviso:</span> Este monto de $250 pesos se descuenta automáticamente del enganche total o costo de inversión una vez firmado el contrato final.
                          </div>
                        </div>

                        {/* File Upload Box or paid indicator */}
                        <div>
                          {selectedProject.siteSurveyPaid ? (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center border border-emerald-200">
                                <Check className="w-5 h-5" />
                              </div>
                              <div>
                                <span className="text-xs font-black text-slate-800 block uppercase tracking-wide">Pago de $250 Recibido</span>
                                <span className="text-[9px] text-slate-500 block mt-0.5">Estatus: Levantamiento programado</span>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleUploadSurveyReceipt(selectedProject.id)}
                              disabled={surveyReceiptUploading}
                              className={`w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800 text-white text-xs font-black uppercase rounded-2xl tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2`}
                            >
                              {surveyReceiptUploading ? (
                                <>
                                  <Clock className="w-4 h-4 animate-spin" />
                                  <span>Registrando Depósito...</span>
                                </>
                              ) : (
                                <>
                                  <Upload className="w-4 h-4" />
                                  <span>Registrar Comprobante ($250)</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                    </div>

                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 text-slate-400 text-center space-y-2">
                    <Info className="w-12 h-12 text-slate-300" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">Expediente No Seleccionado</span>
                    <p className="text-[10px] text-slate-500 max-w-xs">Selecciona un prospecto de la barra lateral para revisar su propuesta solar, financiamientos, y expediente digital.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>
        )}

        {/* VIEW 2: NUEVO PROSPECTO FORM (CAPTURA DIGITAL DOSSIER) */}
        {activeTab === 'nuevo' && (
          <div className="flex-1 overflow-y-auto p-5 md:p-8 w-full">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-xs"
            >
              <div>
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-tight">Registro de Nuevo Prospecto Solar</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Formulario de captura inicial y expediente multimedia</p>
              </div>

              <form onSubmit={handleRegisterClient} className="space-y-6 text-xs text-slate-600">
                
                {/* 1. Datos del cliente */}
                <div className="space-y-4">
                  <span className="text-[9px] font-black uppercase tracking-wider text-amber-600 border-b border-slate-100 pb-1.5 block">1. Datos Básicos de Contacto</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Nombre Completo del Cliente *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Juan Carlos López Pérez"
                        value={formName}
                        onChange={e => setFormName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Teléfono de Contacto *</label>
                      <input
                        type="tel"
                        required
                        placeholder="Ej. 55-1234-5678"
                        value={formPhone}
                        onChange={e => setFormPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Municipio / Estado *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Querétaro, Querétaro"
                        value={formMunicipality}
                        onChange={e => setFormMunicipality(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Datos técnicos de consumo */}
                <div className="space-y-4">
                  <span className="text-[9px] font-black uppercase tracking-wider text-amber-600 border-b border-slate-100 pb-1.5 block">2. Factibilidad Técnica Inicial</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Pago Promedio de Luz ($ MXN) *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                        <input
                          type="number"
                          required
                          value={formBill}
                          onChange={e => setFormBill(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Espacio Disponible (m²)</label>
                      <input
                        type="number"
                        value={formSpace}
                        onChange={e => setFormSpace(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Número de Medidores CFE</label>
                      <input
                        type="number"
                        value={formMeters}
                        onChange={e => setFormMeters(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Estatus del Servicio CFE</label>
                      <select
                        value={formCFE}
                        onChange={e => setFormCFE(e.target.value as any)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="activo_sin_adeudo">Activo y Sin Adeudos</option>
                        <option value="con_adeudo">Con Adeudos Vigentes</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Validación de Propiedad</label>
                      <select
                        value={formOwnership}
                        onChange={e => setFormOwnership(e.target.value as any)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="propietario">Propietario Inmueble</option>
                        <option value="arrendatario_autorizado">Arrendatario Autorizado</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 tracking-wide block">Forma de Pago Deseada</label>
                      <select
                        value={formPayMethod}
                        onChange={e => setFormPayMethod(e.target.value as any)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="contado">Pago de Contado</option>
                        <option value="msi">MSI Tarjeta Crédito</option>
                        <option value="bancario">Crédito Bancario</option>
                        <option value="directo">Financiamiento Solux</option>
                      </select>
                    </div>

                  </div>
                </div>

                {/* 3. Carga de expediente digital (multimedia upload box simulator with drag-and-drop support) */}
                <div className="space-y-4">
                  <span className="text-[9px] font-black uppercase tracking-wider text-amber-600 border-b border-slate-100 pb-1.5 block">3. Expediente Digital Multimedia</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* CFE Front Upload Block */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 block">Foto del Recibo CFE (Frente) *</label>
                      <div
                        onDragEnter={e => handleDrag(e, 'cfeReceiptFront')}
                        onDragOver={e => handleDrag(e, 'cfeReceiptFront')}
                        onDragLeave={e => handleDrag(e, 'cfeReceiptFront')}
                        onDrop={e => handleDrop(e, 'cfeReceiptFront')}
                        className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-32 ${
                          dragActiveField === 'cfeReceiptFront' 
                            ? 'border-amber-500 bg-amber-50' 
                            : uploadedFiles['cfeReceiptFront']?.progress === 100
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        }`}
                      >
                        <input
                          type="file"
                          id="cfe-front-input"
                          className="hidden"
                          onChange={e => handleFileChange(e, 'cfeReceiptFront')}
                        />
                        <label htmlFor="cfe-front-input" className="cursor-pointer flex flex-col items-center">
                          {uploadedFiles['cfeReceiptFront']?.progress === 100 ? (
                            <>
                              <FileCheck className="w-8 h-8 text-emerald-600 mb-2" />
                              <span className="text-[10px] text-emerald-600 font-bold block">{uploadedFiles['cfeReceiptFront'].name}</span>
                              <span className="text-[8px] text-slate-500 mt-0.5">Archivo cargado exitosamente</span>
                            </>
                          ) : uploadedFiles['cfeReceiptFront'] ? (
                            <div className="w-full max-w-[80%] text-center">
                              <span className="text-[9px] text-slate-500 block mb-1">Cargando... {uploadedFiles['cfeReceiptFront'].progress}%</span>
                              <div className="w-full bg-slate-200 rounded-full h-1">
                                <div className="bg-amber-500 h-1 rounded-full" style={{ width: `${uploadedFiles['cfeReceiptFront'].progress}%` }}></div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-7 h-7 text-slate-400 mb-2" />
                              <span className="text-[10px] text-slate-500 font-bold block">Suelta o selecciona la imagen</span>
                              <span className="text-[8px] text-slate-400 block mt-0.5">JPG, PNG • Máx 5MB</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Fachada Inmueble Upload Block */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 block">Foto de Fachada desde Calle *</label>
                      <div
                        onDragEnter={e => handleDrag(e, 'facade')}
                        onDragOver={e => handleDrag(e, 'facade')}
                        onDragLeave={e => handleDrag(e, 'facade')}
                        onDrop={e => handleDrop(e, 'facade')}
                        className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-32 ${
                          dragActiveField === 'facade' 
                            ? 'border-amber-500 bg-amber-50' 
                            : uploadedFiles['facade']?.progress === 100
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        }`}
                      >
                        <input
                          type="file"
                          id="facade-input"
                          className="hidden"
                          onChange={e => handleFileChange(e, 'facade')}
                        />
                        <label htmlFor="facade-input" className="cursor-pointer flex flex-col items-center">
                          {uploadedFiles['facade']?.progress === 100 ? (
                            <>
                              <FileCheck className="w-8 h-8 text-emerald-600 mb-2" />
                              <span className="text-[10px] text-emerald-600 font-bold block">{uploadedFiles['facade'].name}</span>
                              <span className="text-[8px] text-slate-500 mt-0.5">Archivo cargado exitosamente</span>
                            </>
                          ) : uploadedFiles['facade'] ? (
                            <div className="w-full max-w-[80%] text-center">
                              <span className="text-[9px] text-slate-500 block mb-1">Cargando... {uploadedFiles['facade'].progress}%</span>
                              <div className="w-full bg-slate-200 rounded-full h-1">
                                <div className="bg-amber-500 h-1 rounded-full" style={{ width: `${uploadedFiles['facade'].progress}%` }}></div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-7 h-7 text-slate-400 mb-2" />
                              <span className="text-[10px] text-slate-500 font-bold block">Suelta o selecciona la imagen</span>
                              <span className="text-[8px] text-slate-400 block mt-0.5">Frente completo de la propiedad</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Acceso Area Instalacion Video block */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 block">Video de Acceso (Máx 30s) *</label>
                      <div
                        onDragEnter={e => handleDrag(e, 'accessVideo')}
                        onDragOver={e => handleDrag(e, 'accessVideo')}
                        onDragLeave={e => handleDrag(e, 'accessVideo')}
                        onDrop={e => handleDrop(e, 'accessVideo')}
                        className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-32 ${
                          dragActiveField === 'accessVideo' 
                            ? 'border-amber-500 bg-amber-50' 
                            : uploadedFiles['accessVideo']?.progress === 100
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        }`}
                      >
                        <input
                          type="file"
                          id="video-input"
                          className="hidden"
                          onChange={e => handleFileChange(e, 'accessVideo')}
                        />
                        <label htmlFor="video-input" className="cursor-pointer flex flex-col items-center">
                          {uploadedFiles['accessVideo']?.progress === 100 ? (
                            <>
                              <FileCheck className="w-8 h-8 text-emerald-600 mb-2" />
                              <span className="text-[10px] text-emerald-600 font-bold block">{uploadedFiles['accessVideo'].name}</span>
                              <span className="text-[8px] text-slate-500 mt-0.5">Video cargado exitosamente</span>
                            </>
                          ) : uploadedFiles['accessVideo'] ? (
                            <div className="w-full max-w-[80%] text-center">
                              <span className="text-[9px] text-slate-505 block mb-1">Cargando... {uploadedFiles['accessVideo'].progress}%</span>
                              <div className="w-full bg-slate-200 rounded-full h-1">
                                <div className="bg-amber-500 h-1 rounded-full" style={{ width: `${uploadedFiles['accessVideo'].progress}%` }}></div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-7 h-7 text-slate-400 mb-2" />
                              <span className="text-[10px] text-slate-500 font-bold block">Suelta o selecciona el video</span>
                              <span className="text-[8px] text-slate-400 block mt-0.5">MP4, MOV • Máx 30 segundos</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Roof photos / meter block */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-500 block">Fotografías del Techo & Medidor</label>
                      <div
                        onDragEnter={e => handleDrag(e, 'roofAngle1')}
                        onDragOver={e => handleDrag(e, 'roofAngle1')}
                        onDragLeave={e => handleDrag(e, 'roofAngle1')}
                        onDrop={e => handleDrop(e, 'roofAngle1')}
                        className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-32 ${
                          uploadedFiles['roofAngle1']?.progress === 100
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        }`}
                      >
                        <input
                          type="file"
                          id="roof-input"
                          className="hidden"
                          onChange={e => handleFileChange(e, 'roofAngle1')}
                        />
                        <label htmlFor="roof-input" className="cursor-pointer flex flex-col items-center">
                          {uploadedFiles['roofAngle1']?.progress === 100 ? (
                            <>
                              <FileCheck className="w-8 h-8 text-emerald-600 mb-2" />
                              <span className="text-[10px] text-emerald-600 font-bold block">{uploadedFiles['roofAngle1'].name}</span>
                              <span className="text-[8px] text-slate-500 mt-0.5">Archivo cargado exitosamente</span>
                            </>
                          ) : uploadedFiles['roofAngle1'] ? (
                            <div className="w-full max-w-[80%] text-center">
                              <span className="text-[9px] text-slate-505 block mb-1">Cargando... {uploadedFiles['roofAngle1'].progress}%</span>
                              <div className="w-full bg-slate-200 rounded-full h-1">
                                <div className="bg-amber-500 h-1 rounded-full" style={{ width: `${uploadedFiles['roofAngle1'].progress}%` }}></div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-7 h-7 text-slate-400 mb-2" />
                              <span className="text-[10px] text-slate-500 font-bold block">Suelta o selecciona foto del techo</span>
                              <span className="text-[8px] text-slate-400 block mt-0.5">Diferentes ángulos de azotea</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Algorithmic preview indicator */}
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl space-y-2">
                  <span className="text-[9px] font-black uppercase text-amber-700 tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Precálculo Inteligente en Tiempo Real
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[10px] text-slate-500">
                    <div>
                      <span>Paneles Estimados:</span>
                      <span className="font-extrabold text-slate-800 block text-sm font-mono">{calculatePanels(Number(formBill || 0))}</span>
                    </div>
                    <div>
                      <span>Área Requerida:</span>
                      <span className="font-extrabold text-slate-800 block text-sm font-mono">{calculateRequiredArea(calculatePanels(Number(formBill || 0)))} m²</span>
                    </div>
                    <div>
                      <span>Inversión Estimada:</span>
                      <span className="font-extrabold text-amber-600 block text-sm font-mono">${calculateTotalInvestment(calculatePanels(Number(formBill || 0)), calculatePanels(Number(formBill || 0)) > 4).toLocaleString('es-MX')} MXN</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('pipeline')}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
                  >
                    Dar de Alta Proyecto
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}

        {/* VIEW 3: COTIZADOR INTELIGENTE (INDEPENDENT PLAYGROUND) */}
        {activeTab === 'cotizador' && (
          <div className="flex-1 overflow-y-auto p-5 md:p-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column Parameters */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 lg:col-span-5 shadow-xs">
                <div>
                  <h2 className="text-xs font-black text-slate-800 uppercase tracking-wide">Dimensionador Exprés</h2>
                  <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Parámetros rápidos de simulación</p>
                </div>

                {/* Parameter 1: bill */}
                <div className="space-y-1 text-xs">
                  <label className="text-[9px] font-bold uppercase text-slate-500 block">Pago Promedio de Luz ($ Bimestral)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      value={quoteBill}
                      onChange={e => setQuoteBill(Number(e.target.value))}
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  {/* Slider */}
                  <input
                    type="range"
                    min="500"
                    max="15000"
                    step="500"
                    value={quoteBill}
                    onChange={e => setQuoteBill(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Parameter 2: space */}
                <div className="space-y-1 text-xs">
                  <label className="text-[9px] font-bold uppercase text-slate-500 block">Espacio Disponible en Azotea (m²)</label>
                  <input
                    type="number"
                    value={quoteSpace}
                    onChange={e => setQuoteSpace(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  {/* Slider */}
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={quoteSpace}
                    onChange={e => setQuoteSpace(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Parameter 3: payment method desired */}
                <div className="space-y-1 text-xs">
                  <label className="text-[9px] font-bold uppercase text-slate-500 block">Forma de Pago Simulación</label>
                  <select
                    value={quotePayMethod}
                    onChange={e => setQuotePayMethod(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="contado">Pago de Contado / Parcialidades</option>
                    <option value="msi">Meses Sin Intereses (12 MSI)</option>
                    <option value="bancario">Crédito Bancario</option>
                    <option value="directo">Financiamiento Directo Solux</option>
                  </select>
                </div>

                {/* Term months if direct financing */}
                {quotePayMethod === 'directo' && (
                  <div className="space-y-1 text-xs">
                    <label className="text-[9px] font-bold uppercase text-slate-500 block">Plazo Directo Solux Green</label>
                    <select
                      value={quoteFinancingMonths}
                      onChange={e => setQuoteFinancingMonths(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    >
                      <option value="3">3 Meses (4.9% Int.)</option>
                      <option value="4">4 Meses (4.9% Int.)</option>
                      <option value="5">5 Meses (4.9% Int.)</option>
                      <option value="6">6 Meses (4.9% Int.)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Right Column Proposal Generation Visualizer */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 lg:col-span-7 space-y-6 shadow-xs">
                <div>
                  <h2 className="text-xs font-black text-slate-800 uppercase tracking-wide">Propuesta Solar Estimada</h2>
                  <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Diagnóstico proyectado en tiempo real</p>
                </div>

                {/* Quoting display metrics card */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl">
                    <span className="text-[8px] text-slate-500 block font-bold uppercase tracking-wide">Paneles</span>
                    <span className="text-base font-black text-slate-800 block mt-0.5 font-mono">{calculatePanels(quoteBill)}</span>
                    <span className="text-[8px] text-slate-400">unidades</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl">
                    <span className="text-[8px] text-slate-500 block font-bold uppercase tracking-wide">Área Mínima</span>
                    <span className="text-base font-black text-slate-800 block mt-0.5 font-mono">{calculateRequiredArea(calculatePanels(quoteBill))} m²</span>
                    <span className="text-[8px] text-slate-400">m² requeridos</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl">
                    <span className="text-[8px] text-slate-500 block font-bold uppercase tracking-wide">Acometida</span>
                    <span className={`text-[10px] font-black block mt-1.5 uppercase ${calculatePanels(quoteBill) > 4 ? 'text-amber-600' : 'text-slate-500'}`}>
                      {calculatePanels(quoteBill) > 4 ? '220V Alerta' : '110V Ok'}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl">
                    <span className="text-[8px] text-slate-500 block font-bold uppercase tracking-wide">Inversión</span>
                    <span className="text-xs font-black text-amber-600 block mt-1 font-mono">${calculateTotalInvestment(calculatePanels(quoteBill), calculatePanels(quoteBill) > 4).toLocaleString('es-MX')}</span>
                  </div>
                </div>

                {/* Voltage warning option if panels > 4 */}
                {calculatePanels(quoteBill) > 4 && (
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1 text-amber-700 font-extrabold text-[10px] uppercase">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Cambio a acometida 220v requerido</span>
                    </div>
                    <p className="text-[10px] font-medium leading-relaxed text-slate-600">
                      Este sistema cuenta con más de 4 módulos. Para garantizar factibilidad, CFE exige un servicio de 220V trifásico/bifásico.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="quotation-voltage-check-playground"
                        checked={includeVoltageUpgrade}
                        onChange={e => setIncludeVoltageUpgrade(e.target.checked)}
                        className="rounded border-slate-300 bg-white text-amber-500 focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="quotation-voltage-check-playground" className="text-[9px] text-slate-500 font-bold uppercase cursor-pointer">
                        Agregar adecuación técnica de acometida (+ $1,500 pesos)
                      </label>
                    </div>
                  </div>
                )}

                {/* Financing simulator details breakdown */}
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-3xl space-y-3.5 text-xs">
                  <span className="text-[9px] font-black uppercase text-slate-500 block tracking-wider">Estructura del Plan de Financiamiento</span>
                  
                  {(() => {
                    const totalAmt = calculateTotalInvestment(calculatePanels(quoteBill), includeVoltageUpgrade && calculatePanels(quoteBill) > 4);
                    const breakdown = getFinancingBreakdown(totalAmt, quotePayMethod, quoteFinancingMonths);
                    return (
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center text-slate-500">
                          <span>Inversión Total Proyectada:</span>
                          <span className="font-extrabold text-slate-800 font-mono">${totalAmt.toLocaleString('es-MX')} MXN</span>
                        </div>
                        
                        <div className="flex justify-between items-center text-slate-500">
                          <span>Enganche Inicial (Requerido):</span>
                          <span className="font-extrabold text-emerald-600 font-mono">${breakdown.downPayment.toLocaleString('es-MX')} MXN</span>
                        </div>

                        <div className="flex justify-between items-center text-slate-500 pt-2 border-t border-slate-200">
                          <span className="font-bold text-slate-700">Mensualidades Estimadas:</span>
                          <span className="font-black text-amber-600 font-mono text-sm">${breakdown.monthlyPayment.toLocaleString('es-MX')} MXN × {breakdown.months} meses</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Action download button */}
                <button
                  onClick={() => {
                    // Mock temporary solar project for quote printing
                    const mockProj: SolarProject = {
                      id: 'COT-PRELIM',
                      clientName: 'CLIENTE REGISTRADO EN COTIZADOR',
                      clientPhone: 'N/A',
                      municipalityState: 'Municipio de Simulación',
                      averageBill: quoteBill,
                      availableSpace: quoteSpace,
                      metersCount: 1,
                      cfeStatus: 'activo_sin_adeudo',
                      paymentMethodDesired: quotePayMethod,
                      propertyOwnership: 'propietario',
                      evidence: {},
                      estimatedPanels: calculatePanels(quoteBill),
                      requiredArea: calculateRequiredArea(calculatePanels(quoteBill)),
                      voltageAlert220v: calculatePanels(quoteBill) > 4,
                      voltageUpgradeQuoted: includeVoltageUpgrade,
                      totalInvestment: calculateTotalInvestment(calculatePanels(quoteBill), includeVoltageUpgrade && calculatePanels(quoteBill) > 4),
                      financing: {
                        type: quotePayMethod,
                        ...getFinancingBreakdown(calculateTotalInvestment(calculatePanels(quoteBill), includeVoltageUpgrade && calculatePanels(quoteBill) > 4), quotePayMethod, quoteFinancingMonths)
                      },
                      siteSurveyPaid: false,
                      siteSurveyStatus: 'pendiente',
                      status: 'validacion',
                      payments: [],
                      createdDate: new Date().toISOString().split('T')[0]
                    };
                    handleDownloadQuote(mockProj);
                  }}
                  className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Propuesta Preliminar (PDF)</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* 3. BOTTOM TAB NAVIGATION FOR TABLET/MOBILE (lg:hidden) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 z-50 flex justify-around items-center px-4 shadow-lg">
        <button
          onClick={() => { setActiveTab('pipeline'); setSelectedProject(null); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'pipeline' ? 'text-amber-600 font-black' : 'text-slate-400'
          }`}
        >
          <Briefcase className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Proyectos</span>
          {activeTab === 'pipeline' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-commercial"
              className="absolute bottom-0 w-8 h-0.5 bg-amber-500 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => { setActiveTab('nuevo'); setSelectedProject(null); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'nuevo' ? 'text-amber-600 font-black' : 'text-slate-400'
          }`}
        >
          <Plus className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Nuevo</span>
          {activeTab === 'nuevo' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-commercial"
              className="absolute bottom-0 w-8 h-0.5 bg-amber-500 rounded-full"
            />
          )}
        </button>

        <button
          onClick={() => { setActiveTab('cotizador'); setSelectedProject(null); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors relative py-1 px-3 rounded-xl ${
            activeTab === 'cotizador' ? 'text-amber-600 font-black' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[8px] tracking-wider uppercase font-black">Cotizador</span>
          {activeTab === 'cotizador' && (
            <motion.div 
              layoutId="bottom-nav-active-indicator-commercial"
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
