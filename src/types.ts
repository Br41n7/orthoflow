export type UserRole =
  | 'Super Admin'
  | 'Factory Manager'
  | 'Technician'
  | 'Quality Inspector'
  | 'Inventory Officer'
  | 'Shipping Officer'
  | 'Customer Portal';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Urgent';

export type OrderStatus =
  | 'New'
  | 'Assessment'
  | 'Design'
  | 'Fabrication'
  | 'Assembly'
  | 'Quality Check'
  | 'Ready for Shipment'
  | 'Delivered';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  diagnosis: string;
  leadClinicId: string;
}

export interface Clinic {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
}

export interface OrderAttachment {
  id: string;
  name: string;
  type: 'image' | '3d-scan' | 'pdf';
  url: string;
  size: string;
  uploadedAt: string;
}

export interface Order {
  id: string; // e.g. OF-2026-001
  orderNumber: string;
  patientId: string;
  patientName: string;
  patientDetails?: Patient;
  clinicId: string;
  clinicName: string;
  deviceType: 'Prosthesis' | 'Orthosis';
  prosthesisType?: string; // e.g., Trans-tibial, Trans-femoral
  orthosisType?: string; // e.g., AFO, KAFO, TLSO
  prescriptionDetails: string;
  attachments: OrderAttachment[];
  dueDate: string;
  priority: PriorityLevel;
  assignedTechnicianId?: string;
  assignedTechnicianName?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  // Cost breakdown
  costEstimation?: CostEstimation;
  // QC details
  qualityCheck?: QualityCheck;
  // Shipping info
  shipment?: Shipment;
  // Production stages logs
  productionLog: ProductionLogEntry[];
  // Active Timer state
  timerState?: {
    startedAt?: string; // ISO String
    totalElapsedMs: number;
    isRunning: boolean;
  };
}

export interface ProductionLogEntry {
  id: string;
  stage: OrderStatus;
  technicianId: string;
  technicianName: string;
  action: 'started' | 'paused' | 'completed' | 'logged' | 'assigned' | 'note';
  timestamp: string;
  notes?: string;
  elapsedMs?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Carbon Fiber' | 'Resins' | 'Plastics' | 'Liners' | 'Joints' | 'Pylons' | 'Adapters' | 'Screws' | 'Consumables';
  stockLevel: number;
  minStockLevel: number;
  unit: string;
  barcode: string;
  qrCode: string;
  costPerUnit: number;
  supplierId: string;
  lastRestocked: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  materialsSupplied: string[];
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  items: {
    itemId: string;
    itemName: string;
    quantity: number;
    costPerUnit: number;
  }[];
  totalAmount: number;
  status: 'Pending' | 'Ordered' | 'Received' | 'Cancelled';
  createdAt: string;
  expectedDelivery: string;
}

export interface QualityCheck {
  id: string;
  orderId: string;
  orderNumber: string;
  inspectorId: string;
  inspectorName: string;
  passed: boolean;
  checklist: {
    measurementsVerification: boolean;
    alignmentCheck: boolean;
    structuralIntegrity: boolean;
    finishQuality: boolean;
    functionalTesting: boolean;
  };
  notes?: string;
  photos: string[]; // urls / base64
  reworkRequiredStatus?: OrderStatus; // if failed, where to send back
  createdAt: string;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNumber: string;
  courier: string;
  trackingNumber: string;
  status: 'Ready' | 'Packed' | 'Shipped' | 'Delivered';
  shippingLabelUrl: string;
  packingList: string[];
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
}

export interface CostEstimation {
  id: string;
  orderId: string;
  materialCost: number;
  laborCost: number;
  machineCost: number;
  overheadCost: number;
  totalCost: number;
  proposedPrice: number;
  profitMargin: number; // percentage
  breakdown: {
    materials: { name: string; quantity: number; unitCost: number; total: number }[];
    laborHours: number;
    laborRate: number;
    machineHours: number;
    machineRate: number;
  };
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
  createdAt: string;
}

export interface SystemAnalytics {
  totalOrders: number;
  ordersInProduction: number;
  delayedOrdersCount: number;
  inventoryAlertsCount: number;
  monthlyRevenue: number;
  avgProductionTimeHours: number;
  defectRatePercentage: number;
  technicianWorkloads: { technicianName: string; activeCount: number; efficiency: number }[];
  materialConsumptionSummary: { materialName: string; amountConsumed: number; unit: string }[];
  defectRateHistory: { month: string; rate: number }[];
  productionStagesDistribution: { stage: string; count: number }[];
  profitMarginsByDevice: { type: string; margin: number }[];
}

// AI predictions structure
export interface AIPredictionData {
  orderId: string;
  predictedDeliveryDate: string;
  delayProbability: number; // 0 to 1
  delayRiskLevel: 'Low' | 'Medium' | 'High';
  delayReason?: string;
  estimatedCostBeforeFabrication: number;
  confidenceScore: number;
  defectProbability: number;
  recommendedWorkflowSteps: string[];
}
