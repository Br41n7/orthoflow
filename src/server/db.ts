import * as fs from 'fs';
import * as path from 'path';
import {
  User,
  Clinic,
  Patient,
  Order,
  InventoryItem,
  Supplier,
  PurchaseOrder,
  QualityCheck,
  Shipment,
  CostEstimation,
  Notification
} from '../types.js';

const DB_FILE = path.join(process.cwd(), 'db.json');

export interface DatabaseSchema {
  users: User[];
  clinics: Clinic[];
  patients: Patient[];
  orders: Order[];
  inventory: InventoryItem[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  qualityChecks: QualityCheck[];
  shipments: Shipment[];
  costEstimations: CostEstimation[];
  notifications: Notification[];
}

export const initialUsers: User[] = [
  { id: 'usr-1', name: 'Olanrewaju Cole', email: 'lanre@orthoflow.com', role: 'Super Admin' },
  { id: 'usr-2', name: 'Chioma Nwachukwu', email: 'chioma@orthoflow.com', role: 'Factory Manager' },
  { id: 'usr-3', name: 'Kabiru Yusuf', email: 'kabiru@orthoflow.com', role: 'Technician' },
  { id: 'usr-4', name: 'Blessing Okon', email: 'blessing@orthoflow.com', role: 'Technician' },
  { id: 'usr-5', name: 'Dr. Taiwo Alao', email: 'taiwo@orthoflow.com', role: 'Quality Inspector' },
  { id: 'usr-6', name: 'Emeka Okafor', email: 'emeka@orthoflow.com', role: 'Inventory Officer' },
  { id: 'usr-7', name: 'Sarah Peters', email: 'sarah@orthoflow.com', role: 'Shipping Officer' },
  { id: 'usr-8', name: 'Lagoon Hospital Clinic Portal', email: 'lagoon@portal.com', role: 'Customer Portal' }
];

export const initialClinics: Clinic[] = [
  { id: 'clinic-1', name: 'Lagoon Hospitals', contactName: 'Dr. Kunle Balogun', email: 'balogun@lagoonhospitals.com', phone: '+234 803 111 2222', city: 'Lagos', country: 'Nigeria' },
  { id: 'clinic-2', name: 'National Orthopaedic Hospital, Igbobi', contactName: 'Dr. Ngozi Azikiwe', email: 'nazikiwe@igbobi.gov.ng', phone: '+234 802 333 4444', city: 'Yaba, Lagos', country: 'Nigeria' },
  { id: 'clinic-3', name: 'Primus International Super Speciality Hospital', contactName: 'Dr. Raj Kumar', email: 'kumar@primushospital.com', phone: '+234 909 555 6666', city: 'Abuja', country: 'Nigeria' }
];

export const initialPatients: Patient[] = [
  { id: 'pat-1', name: 'Olumide Adenuga', age: 34, gender: 'Male', diagnosis: 'Traumatic right below-knee amputation (R-TTA) due to traffic accident.', leadClinicId: 'clinic-1' },
  { id: 'pat-2', name: 'Amina Bello', age: 12, gender: 'Female', diagnosis: 'Congenital fibular hemimelia resulting in left ankle disarticulation.', leadClinicId: 'clinic-2' },
  { id: 'pat-3', name: 'Chinedu Eze', age: 52, gender: 'Male', diagnosis: 'Charcot neuroarthroplasty of right ankle requiring custom solid AFO.', leadClinicId: 'clinic-3' },
  { id: 'pat-4', name: 'Fatima Umar', age: 43, gender: 'Female', diagnosis: 'Bilateral severe knee osteoarthritis with varus deformities requiring double KAFO braces.', leadClinicId: 'clinic-2' }
];

export const initialSuppliers: Supplier[] = [
  { id: 'sup-1', name: 'Afri-Prosthetics Orthotics Ltd', contactName: 'Niyi Adebayo', email: 'info@afri-po.com', phone: '+234 805 777 8888', materialsSupplied: ['Carbon Fiber', 'Resins', 'Pylons', 'Adapters'] },
  { id: 'sup-2', name: 'Ottobock South Africa (Pty) Ltd', contactName: 'Gary Thompson', email: 'orders@ottobock.co.za', phone: '+27 11 444 5555', materialsSupplied: ['Liners', 'Joints', 'Screws', 'Consumables'] },
  { id: 'sup-3', name: 'Lagos Ortho-Plastics Depot', contactName: 'Innocent Obi', email: 'plastics@lagosortho.com', phone: '+234 812 999 0000', materialsSupplied: ['Plastics', 'Consumables'] }
];

export const initialInventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Woven Carbon Fiber Sheet (2x2 Twill, 200g)', category: 'Carbon Fiber', stockLevel: 25, minStockLevel: 10, unit: 'sqm', barcode: '501234567890', qrCode: 'QR-CF-200G', costPerUnit: 18000, supplierId: 'sup-1', lastRestocked: '2026-05-15' },
  { id: 'inv-2', name: 'Laminating Acrylic Resin (C-Resin 100)', category: 'Resins', stockLevel: 8, minStockLevel: 5, unit: 'kg', barcode: '501234567891', qrCode: 'QR-RES-100', costPerUnit: 14500, supplierId: 'sup-1', lastRestocked: '2026-05-15' },
  { id: 'inv-3', name: 'Polypropylene Ortho-Grade Sheet (4mm)', category: 'Plastics', stockLevel: 14, minStockLevel: 8, unit: 'sheet', barcode: '501234567892', qrCode: 'QR-PP-4MM', costPerUnit: 8500, supplierId: 'sup-3', lastRestocked: '2026-05-20' },
  { id: 'inv-4', name: 'Sillicone Cushion Gel Liner (Size 28)', category: 'Liners', stockLevel: 4, minStockLevel: 3, unit: 'pcs', barcode: '501234567893', qrCode: 'QR-LIN-28', costPerUnit: 65000, supplierId: 'sup-2', lastRestocked: '2026-05-28' },
  { id: 'inv-5', name: 'Titanium Pylon (30mm diameter, 400mm)', category: 'Pylons', stockLevel: 12, minStockLevel: 5, unit: 'pcs', barcode: '501234567894', qrCode: 'QR-PYL-30', costPerUnit: 32000, supplierId: 'sup-1', lastRestocked: '2026-05-15' },
  { id: 'inv-6', name: 'Polycentric Knee Joint (Mechanical 3R15)', category: 'Joints', stockLevel: 3, minStockLevel: 2, unit: 'pcs', barcode: '501234567895', qrCode: 'QR-KNE-3R15', costPerUnit: 155000, supplierId: 'sup-2', lastRestocked: '2026-06-01' },
  { id: 'inv-7', name: 'Female Slide Adapter (30mm)', category: 'Adapters', stockLevel: 15, minStockLevel: 6, unit: 'pcs', barcode: '501234567896', qrCode: 'QR-ADP-FEM', costPerUnit: 12500, supplierId: 'sup-1', lastRestocked: '2026-05-15' },
  { id: 'inv-8', name: 'M6 Alignment Set Screws (Pack of 50)', category: 'Screws', stockLevel: 6, minStockLevel: 2, unit: 'packs', barcode: '501234567897', qrCode: 'QR-SCR-M6', costPerUnit: 4500, supplierId: 'sup-2', lastRestocked: '2026-05-28' },
  { id: 'inv-9', name: 'Plaster of Paris SuperWhite Bandage Roll', category: 'Consumables', stockLevel: 80, minStockLevel: 30, unit: 'rolls', barcode: '501234567898', qrCode: 'QR-POP-WHT', costPerUnit: 1200, supplierId: 'sup-3', lastRestocked: '2026-06-05' }
];

export const initialOrders: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'OF-2026-1001',
    patientId: 'pat-1',
    patientName: 'Olumide Adenuga',
    clinicId: 'clinic-1',
    clinicName: 'Lagoon Hospitals',
    deviceType: 'Prosthesis',
    prosthesisType: 'Trans-tibial (TTA)',
    prescriptionDetails: 'Transtibial prosthesis. Carbon-fiber laminated socket, modular lightweight titanium pylon with multi-axial prosthetic ankle-foot. Quick-fit gel liner.',
    dueDate: '2026-06-20',
    priority: 'High',
    assignedTechnicianId: 'usr-3',
    assignedTechnicianName: 'Kabiru Yusuf',
    status: 'Fabrication',
    createdAt: '2026-06-02T10:00:00Z',
    updatedAt: '2026-06-11T08:00:00Z',
    attachments: [
      { id: 'att-1', name: 'olumide_amputation_stump.png', type: 'image', url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=300&auto=format&fit=crop', size: '2.4 MB', uploadedAt: '2026-06-02' },
      { id: 'att-2', name: 'stump_3d_scan.stl', type: '3d-scan', url: '#icon-3d', size: '18.5 MB', uploadedAt: '2026-06-02' }
    ],
    productionLog: [
      { id: 'log-1', stage: 'New', technicianId: 'usr-2', technicianName: 'Chioma Nwachukwu', action: 'started', timestamp: '2026-06-02T10:15:00Z', notes: 'Order created by Lagoon Hospitals. Scan attached.' },
      { id: 'log-2', stage: 'Assessment', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'completed', timestamp: '2026-06-03T11:30:00Z', notes: 'Stump assessment complete. Alignment settings analyzed.', elapsedMs: 1800000 },
      { id: 'log-3', stage: 'Design', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'completed', timestamp: '2026-06-05T14:20:00Z', notes: '3D CAD socket mold customized and finalized.', elapsedMs: 7200000 },
      { id: 'log-4', stage: 'Fabrication', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'started', timestamp: '2026-06-06T09:00:00Z', notes: 'Lamination of carbon-fiber shell initiated.' }
    ],
    timerState: {
      startedAt: '2026-06-11T08:00:00Z',
      totalElapsedMs: 86400000, // 24 hours of total work logged
      isRunning: true
    }
  },
  {
    id: 'ord-1002',
    orderNumber: 'OF-2026-1002',
    patientId: 'pat-2',
    patientName: 'Amina Bello',
    clinicId: 'clinic-2',
    clinicName: 'National Orthopaedic Hospital, Igbobi',
    deviceType: 'Prosthesis',
    prosthesisType: 'Ankle Disarticulation (Syme)',
    prescriptionDetails: 'Left Symes expansion socket lower limb prosthesis, low clearance foot, inner flexible socket, pediatric sizing.',
    dueDate: '2026-06-25',
    priority: 'Medium',
    assignedTechnicianId: 'usr-4',
    assignedTechnicianName: 'Blessing Okon',
    status: 'Design',
    createdAt: '2026-06-05T09:00:00Z',
    updatedAt: '2026-06-09T16:00:00Z',
    attachments: [
      { id: 'att-3', name: 'amina_left_leg_scan.stl', type: '3d-scan', url: '#icon-3d', size: '14.1 MB', uploadedAt: '2026-06-05' }
    ],
    productionLog: [
      { id: 'log-5', stage: 'New', technicianId: 'usr-2', technicianName: 'Chioma Nwachukwu', action: 'logged', timestamp: '2026-06-05T09:05:00Z', notes: 'Imported clinical order.' },
      { id: 'log-6', stage: 'Assessment', technicianId: 'usr-4', technicianName: 'Blessing Okon', action: 'completed', timestamp: '2026-06-08T15:00:00Z', notes: 'Anatomical land marking confirmed.', elapsedMs: 2400000 }
    ],
    timerState: {
      totalElapsedMs: 5400000,
      isRunning: false
    }
  },
  {
    id: 'ord-1003',
    orderNumber: 'OF-2026-1003',
    patientId: 'pat-3',
    patientName: 'Chinedu Eze',
    clinicId: 'clinic-3',
    clinicName: 'Primus International Super Speciality Hospital',
    deviceType: 'Orthosis',
    orthosisType: 'Ankle Foot Orthosis (AFO)',
    prescriptionDetails: 'Custom rigid solid thermoplastic polypropylene ankle foot orthosis for ankle instability. Rear entry, dual straps, padded calf support.',
    dueDate: '2026-06-15',
    priority: 'Urgent',
    assignedTechnicianId: 'usr-3',
    assignedTechnicianName: 'Kabiru Yusuf',
    status: 'Quality Check',
    createdAt: '2026-06-07T11:00:00Z',
    updatedAt: '2026-06-11T07:30:00Z',
    attachments: [
      { id: 'att-4', name: 'chinedu_presc.pdf', type: 'pdf', url: '#pdf-icon', size: '1.2 MB', uploadedAt: '2026-06-07' }
    ],
    productionLog: [
      { id: 'log-7', stage: 'New', technicianId: 'usr-2', technicianName: 'Chioma Nwachukwu', action: 'started', timestamp: '2026-06-07T11:15:00Z' },
      { id: 'log-8', stage: 'Assessment', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'completed', timestamp: '2026-06-08T10:00:00Z', notes: 'Casting review performed.' },
      { id: 'log-9', stage: 'Design', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'completed', timestamp: '2026-06-09T11:00:00Z' },
      { id: 'log-10', stage: 'Fabrication', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'completed', timestamp: '2026-06-10T12:00:00Z', notes: 'Polypropylene vacuum thermoformed.' },
      { id: 'log-11', stage: 'Assembly', technicianId: 'usr-3', technicianName: 'Kabiru Yusuf', action: 'completed', timestamp: '2026-06-11T07:15:00Z', notes: 'Assembled straps and calf cushioning.' },
      { id: 'log-12', stage: 'Quality Check', technicianId: 'usr-5', technicianName: 'Dr. Taiwo Alao', action: 'started', timestamp: '2026-06-11T07:30:00Z' }
    ],
    timerState: {
      totalElapsedMs: 14400000,
      isRunning: false
    }
  },
  {
    id: 'ord-1004',
    orderNumber: 'OF-2026-1004',
    patientId: 'pat-4',
    patientName: 'Fatima Umar',
    clinicId: 'clinic-2',
    clinicName: 'National Orthopaedic Hospital, Igbobi',
    deviceType: 'Orthosis',
    orthosisType: 'Knee Ankle Foot Orthosis (KAFO)',
    prescriptionDetails: 'Double upright orthosis with ring lock knee mechanisms, custom moulded polypropylene thigh and calf shells.',
    dueDate: '2026-06-12', // Delayed practically!
    priority: 'High',
    assignedTechnicianId: 'usr-4',
    assignedTechnicianName: 'Blessing Okon',
    status: 'Fabrication',
    createdAt: '2026-05-28T09:00:00Z',
    updatedAt: '2026-06-11T08:00:00Z',
    attachments: [],
    productionLog: [
      { id: 'log-13', stage: 'New', technicianId: 'usr-2', technicianName: 'Chioma Nwachukwu', action: 'logged', timestamp: '2026-05-28T09:05:00Z' },
      { id: 'log-14', stage: 'Assessment', technicianId: 'usr-4', technicianName: 'Blessing Okon', action: 'completed', timestamp: '2026-05-30T10:00:00Z' },
      { id: 'log-15', stage: 'Design', technicianId: 'usr-4', technicianName: 'Blessing Okon', action: 'completed', timestamp: '2026-06-02T15:00:00Z' }
    ],
    timerState: {
      totalElapsedMs: 43200000,
      isRunning: false
    }
  }
];

export const initialCostEstimations: CostEstimation[] = [
  {
    id: 'cost-1001',
    orderId: 'ord-1001',
    materialCost: 110000, // in NGN
    laborCost: 45000,
    machineCost: 20000,
    overheadCost: 15000,
    totalCost: 190000,
    proposedPrice: 320000,
    profitMargin: 40.6,
    breakdown: {
      materials: [
        { name: 'Woven Carbon Fiber Sheet', quantity: 2, unitCost: 18000, total: 36000 },
        { name: 'Sillicone Cushion Liner', quantity: 1, unitCost: 65000, total: 65000 },
        { name: 'Female Slide Adapter', quantity: 1, unitCost: 9000, total: 9000 }
      ],
      laborHours: 15,
      laborRate: 3000,
      machineHours: 4,
      machineRate: 5000
    }
  },
  {
    id: 'cost-1003',
    orderId: 'ord-1003',
    materialCost: 25000,
    laborCost: 18000,
    machineCost: 8000,
    overheadCost: 5000,
    totalCost: 560000,
    proposedPrice: 95000,
    profitMargin: 41.0,
    breakdown: {
      materials: [
        { name: 'Polypropylene Shell 4mm', quantity: 1, unitCost: 8500, total: 8500 },
        { name: 'POP Bandages Roll', quantity: 10, unitCost: 1200, total: 12000 },
        { name: 'M6 Screws alignment pack', quantity: 1, unitCost: 4500, total: 4500 }
      ],
      laborHours: 6,
      laborRate: 3000,
      machineHours: 2,
      machineRate: 4000
    }
  }
];

export const initialQualityChecks: QualityCheck[] = [
  {
    id: 'qc-1003',
    orderId: 'ord-1003',
    orderNumber: 'OF-2026-1003',
    inspectorId: 'usr-5',
    inspectorName: 'Dr. Taiwo Alao',
    passed: true,
    checklist: {
      measurementsVerification: true,
      alignmentCheck: true,
      structuralIntegrity: true,
      finishQuality: true,
      functionalTesting: true
    },
    notes: 'Rigid solid AFO fits standard casting perfectly. Surface sanding completed smoothly. Load testing approved.',
    photos: ['https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?q=80&w=200&auto=format&fit=crop'],
    createdAt: '2026-06-11T07:45:00Z'
  }
];

export const initialShipments: Shipment[] = [
  {
    id: 'sh-1003',
    orderId: 'ord-1003',
    orderNumber: 'OF-2026-1003',
    courier: 'GIG Logistics (GIGL)',
    trackingNumber: 'GIGL-LXS-903125',
    status: 'Ready',
    shippingLabelUrl: '#label-pdf',
    packingList: ['Custom Polypropylene Solid AFO (Patient: Chinedu Eze)', 'Calf strap pads (installed)', 'Clinical prosthetic diagnostic guide sheet'],
    createdAt: '2026-06-11T08:00:00Z'
  }
];

export const initialPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-001',
    supplierId: 'sup-1',
    supplierName: 'Afri-Prosthetics Orthotics Ltd',
    items: [
      { itemId: 'inv-1', itemName: 'Woven Carbon Fiber Sheet', quantity: 15, costPerUnit: 18000 },
      { itemId: 'inv-2', itemName: 'Laminating Acrylic Resin', quantity: 6, costPerUnit: 14500 }
    ],
    totalAmount: 357000,
    status: 'Received',
    createdAt: '2026-05-10',
    expectedDelivery: '2026-05-15'
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-002',
    supplierId: 'sup-2',
    supplierName: 'Ottobock South Africa',
    items: [
      { itemId: 'inv-4', itemName: 'Sillicone Cushion Gel Liner', quantity: 5, costPerUnit: 65000 },
      { itemId: 'inv-6', itemName: 'Polycentric Knee Joint', quantity: 2, costPerUnit: 155000 }
    ],
    totalAmount: 635000,
    status: 'Ordered',
    createdAt: '2026-06-03',
    expectedDelivery: '2026-06-15'
  }
];

export const initialNotifications: Notification[] = [
  { id: 'not-1', title: 'Low Inventory Alert', message: 'Mechanical Knee Joint (3R15) is below dangerous minimum stock levels! Only 1 unit left.', type: 'alert', read: false, createdAt: '2026-06-11T07:00:00Z' },
  { id: 'not-2', title: 'Low Inventory Alert', message: 'Silicon Liner (Size 28) stock level is critical: only 4 remaining.', type: 'warning', read: false, createdAt: '2026-06-11T06:30:00Z' },
  { id: 'not-3', title: 'Schedule Alert', message: 'Order OF-2026-1004 (Fatima Umar, KAFO Brace) has breached its due date: Urgent action required.', type: 'warning', read: true, createdAt: '2026-06-11T00:00:00Z' },
  { id: 'not-4', title: 'QC Verification Passed', message: 'Order OF-2026-1003 has successfully passed QC inspection under Dr. Taiwo Alao.', type: 'success', read: false, createdAt: '2026-06-11T07:46:00Z' }
];

export function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data) as DatabaseSchema;
    }
  } catch (error) {
    console.error('Error reading DB file, reinitializing', error);
  }

  // If file doesn't exist, build schema and save
  const schema: DatabaseSchema = {
    users: initialUsers,
    clinics: initialClinics,
    patients: initialPatients,
    orders: initialOrders,
    inventory: initialInventory,
    suppliers: initialSuppliers,
    purchaseOrders: initialPurchaseOrders,
    qualityChecks: initialQualityChecks,
    shipments: initialShipments,
    costEstimations: initialCostEstimations,
    notifications: initialNotifications
  };

  saveDatabase(schema);
  return schema;
}

export function saveDatabase(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save backend state:', error);
  }
}
