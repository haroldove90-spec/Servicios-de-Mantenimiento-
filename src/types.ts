export interface Material {
  id: string;
  name: string;
  unitPrice: number;
  unit: string;
  stock: number;
}

export interface ServiceType {
  id: string;
  name: string;
  category: 'plomería' | 'electricidad' | 'herrería' | 'clima' | 'otro';
  basePrice: number;
  icon: string;
}

export interface Technician {
  id: string;
  name: string;
  specialty: 'plomería' | 'electricidad' | 'herrería' | 'clima' | 'general';
  status: 'free' | 'on_way' | 'in_service';
  phone: string;
  avatar: string;
  completedServicesCount: number;
  totalEarnings: number;
  currentLocation: {
    lat: number;
    lng: number;
    address: string;
  };
}

export interface ServiceMaterialUsed {
  materialId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Service {
  id: string;
  clientName: string;
  clientPhone: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  category: 'plomería' | 'electricidad' | 'herrería' | 'clima' | 'otro';
  description: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed';
  priority: 'normal' | 'urgent';
  assignedTechnicianId?: string;
  scheduledDate: string; // ISO String or Date
  createdDate: string; // ISO String or Date
  completedDate?: string; // ISO String
  
  // Evidencia
  beforeImage?: string;
  afterImage?: string;
  materialsUsed: ServiceMaterialUsed[];
  
  // Cobro
  basePrice: number;
  urgencySurcharge: number;
  paymentSurcharge: number;
  materialsTotal: number;
  finalTotal: number;
  paymentMethod?: 'cash' | 'card' | 'spei';
  paymentStatus: 'pending' | 'paid';
  clientSignature?: string;
}

export interface FinancialStats {
  byPaymentMethod: {
    cash: number;
    card: number;
    spei: number;
  };
  byCategory: {
    plomería: number;
    electricidad: number;
    herrería: number;
    clima: number;
    otro: number;
  };
  totalRevenue: number;
}

export interface SolarProject {
  id: string;
  clientName: string;
  clientPhone: string;
  municipalityState: string;
  
  // Datos básicos para Cotización Solar
  averageBill: number; // Pago promedio de luz ($ MXN)
  availableSpace: number; // Espacio disponible en m²
  metersCount: number; // Número de medidores
  cfeStatus: 'activo_sin_adeudo' | 'con_adeudo' | 'inactivo'; // Estatus del servicio CFE
  paymentMethodDesired: 'contado' | 'msi' | 'bancario' | 'directo'; // Forma de pago deseada
  propertyOwnership: 'propietario' | 'arrendatario_autorizado'; // Validación de propiedad
  
  // Expediente Digital / Evidencia Multimedia
  evidence: {
    cfeReceiptFront?: string; // foto de recibo CFE frente
    cfeReceiptBack?: string; // foto de recibo CFE reverso
    facade?: string; // foto de fachada desde calle
    accessVideo?: string; // video de acceso al área de instalación
    roofAngle1?: string; // foto techo 1
    roofAngle2?: string; // foto techo 2
    meterAndPanel?: string; // foto medidor y centro de carga
  };
  
  // Cotizador Inteligente
  estimatedPanels: number; // cálculo: (averageBill / 1000) * 2
  requiredArea: number; // cálculo de área mínima en m² (ej: panels * 2.2)
  voltageAlert220v: boolean; // true si panels > 4
  voltageUpgradeQuoted: boolean; // si se cotizó por separado el cambio a 220v
  totalInvestment: number; // inversión total estimada (paneles * costo_base)
  
  // Financiamiento
  financing?: {
    type: 'contado' | 'msi' | 'bancario' | 'directo';
    downPayment: number; // enganche
    months: number; // plazo
    interestRate: number; // tasa de interés
    monthlyPayment: number; // pago mensual
  };
  
  // Levantamiento Técnico
  siteSurveyPaid: boolean; // Pago de $250
  siteSurveyReceipt?: string; // comprobante de pago de levantamiento
  siteSurveyStatus: 'pendiente' | 'en_proceso' | 'concluido';
  siteSurveyData?: {
    noShadows: boolean; // Ausencia de sombras
    roofCondition: 'buena' | 'regular' | 'mala'; // Condiciones de loza/piso/azotea
    wiringDistance: number; // Distancia física instalacion-medidor
    clientSignature?: string; // Firma digital del cliente autorizando
    surveyorNotes?: string; // Notas de campo
  };
  
  // Referido
  referrerCode?: string; // Código de asesor de enlace que refirió
  
  // Estatus en tiempo real
  status: 'validacion' | 'levantamiento' | 'contrato' | 'instalacion' | 'tramite_cfe' | 'interconexion' | 'operacion';
  
  // Historial de pagos
  payments: {
    id: string;
    concept: string;
    amount: number;
    date: string;
    status: 'pendiente' | 'pagado';
    receipt?: string;
  }[];
  
  createdDate: string;
}
