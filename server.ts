import express from 'express';
import cors from 'cors';
import * as path from 'path';
import * as fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load ecosystem configs
dotenv.config();

// Dual-compliant path resolution (silences esbuild CommonJS warner)
let myDirname = '';
try {
  myDirname = __dirname;
} catch (e) {
  myDirname = path.dirname(fileURLToPath(import.meta.url));
}

import { loadDatabase, saveDatabase } from './src/server/db.js';
import {
  forecastOrderProduction,
  predictDeviceCost,
  getWorkflowRecommendations,
  predictDefectRisk
} from './src/server/gemini.js';
import {
  Order,
  InventoryItem,
  CostEstimation,
  PurchaseOrder,
  QualityCheck,
  Shipment,
  Notification,
  User,
  OrderStatus
} from './src/types.js';

const app = express();
const PORT = 3000;

// Config Express to handle substantial payloads (e.g. 3D scan STL or image records)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// Middleware to log requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Helper function to push in-app / push notification
function addNotification(title: string, message: string, type: 'info' | 'warning' | 'success' | 'alert') {
  const db = loadDatabase();
  const newNotif: Notification = {
    id: `notif-${Date.now()}`,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.unshift(newNotif);
  saveDatabase(db);
}

// -------------------------------------------------------------
// REST API ENDPOINTS
// -------------------------------------------------------------

// USERS & AUTH SIMULATOR
app.get('/api/users', (req, res) => {
  const db = loadDatabase();
  res.json(db.users);
});

// GET ACTIVE SIMULATED USER
let currentSessionUser: User = {
  id: 'usr-1',
  name: 'Olanrewaju Cole',
  email: 'lanre@orthoflow.com',
  role: 'Super Admin'
};

app.get('/api/auth/me', (req, res) => {
  res.json(currentSessionUser);
});

app.post('/api/auth/login', (req, res) => {
  const { userId } = req.body;
  const db = loadDatabase();
  const found = db.users.find(u => u.id === userId);
  if (found) {
    currentSessionUser = found;
    res.json(currentSessionUser);
  } else {
    res.status(404).json({ error: 'User not found in system' });
  }
});


// ORDERS ENDPOINTS
app.get('/api/orders', (req, res) => {
  const db = loadDatabase();
  // Assemble full order structure with cost, qc and shipment details if missing
  const filledOrders = db.orders.map(order => {
    const cost = db.costEstimations.find(c => c.orderId === order.id);
    const qc = db.qualityChecks.find(q => q.orderId === order.id);
    const shipment = db.shipments.find(s => s.orderId === order.id);
    return {
      ...order,
      costEstimation: cost,
      qualityCheck: qc,
      shipment
    };
  });
  res.json(filledOrders);
});

app.get('/api/orders/:id', (req, res) => {
  const db = loadDatabase();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  const cost = db.costEstimations.find(c => c.orderId === order.id);
  const qc = db.qualityChecks.find(q => q.orderId === order.id);
  const shipment = db.shipments.find(s => s.orderId === order.id);
  res.json({
    ...order,
    costEstimation: cost,
    qualityCheck: qc,
    shipment
  });
});

app.post('/api/orders', async (req, res) => {
  try {
    const db = loadDatabase();
    const orderData = req.body;

    const nextId = `ord-${1000 + db.orders.length + 1}`;
    const newOrder: Order = {
      id: nextId,
      orderNumber: `OF-2026-${1000 + db.orders.length + 1}`,
      patientId: orderData.patientId || 'pat-1',
      patientName: orderData.patientName || 'Anonymous Patient',
      clinicId: orderData.clinicId || 'clinic-1',
      clinicName: orderData.clinicName || 'Lagoon Hospitals',
      deviceType: orderData.deviceType || 'Prosthesis',
      prosthesisType: orderData.prosthesisType || '',
      orthosisType: orderData.orthosisType || '',
      prescriptionDetails: orderData.prescriptionDetails || 'Custom production order',
      attachments: orderData.attachments || [],
      dueDate: orderData.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      priority: orderData.priority || 'Medium',
      assignedTechnicianId: orderData.assignedTechnicianId || '',
      assignedTechnicianName: orderData.assignedTechnicianName || '',
      status: 'New',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      productionLog: [
        {
          id: `log-${Date.now()}`,
          stage: 'New',
          technicianId: currentSessionUser.id,
          technicianName: currentSessionUser.name,
          action: 'logged',
          timestamp: new Date().toISOString(),
          notes: 'Order registered in system.'
        }
      ],
      timerState: {
        totalElapsedMs: 0,
        isRunning: false
      }
    };

    db.orders.push(newOrder);
    saveDatabase(db);

    addNotification(
      'New Order Registered',
      `Order ${newOrder.orderNumber} for patient ${newOrder.patientName} submitted.`,
      'info'
    );

    res.status(201).json(newOrder);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE ORDER STATUS / DETAILS / ASSIGNMENT
app.put('/api/orders/:id', (req, res) => {
  const db = loadDatabase();
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const oldOrder = db.orders[idx];
  const { status, priority, assignedTechnicianId, assignedTechnicianName, prescriptionDetails, prosthesisType, orthosisType, dueDate } = req.body;

  let originalStatus = oldOrder.status;
  const updatedOrder = {
    ...oldOrder,
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  // If status is shifting, append log info
  if (status && status !== originalStatus) {
    updatedOrder.productionLog.push({
      id: `log-${Date.now()}`,
      stage: status as OrderStatus,
      technicianId: currentSessionUser.id,
      technicianName: currentSessionUser.name,
      action: 'started',
      timestamp: new Date().toISOString(),
      notes: `Status transitioned from ${originalStatus} to ${status}`
    });
    
    addNotification(
      'Order Status Advanced',
      `Order ${oldOrder.orderNumber} advanced from ${originalStatus} to ${status}`,
      'success'
    );
  }

  // If technician is changing, append log info
  if (req.body.assignedTechnicianId !== undefined && req.body.assignedTechnicianId !== oldOrder.assignedTechnicianId) {
    updatedOrder.productionLog.push({
      id: `log-assign-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      stage: updatedOrder.status,
      technicianId: currentSessionUser.id,
      technicianName: currentSessionUser.name,
      action: 'assigned',
      timestamp: new Date().toISOString(),
      notes: req.body.assignedTechnicianName 
        ? `Technician assigned: ${req.body.assignedTechnicianName}`
        : 'Technician assignment cleared.'
    });

    addNotification(
      'Technician Allocated',
      `Order ${oldOrder.orderNumber} allocated to ${req.body.assignedTechnicianName || 'Unassigned'}`,
      'info'
    );
  }

  // If new note is being appended
  if (req.body.newNote && typeof req.body.newNote === 'string' && req.body.newNote.trim() !== '') {
    updatedOrder.productionLog.push({
      id: `log-note-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      stage: updatedOrder.status,
      technicianId: currentSessionUser.id,
      technicianName: currentSessionUser.name,
      action: 'note',
      timestamp: new Date().toISOString(),
      notes: req.body.newNote.trim()
    });
  }

  db.orders[idx] = updatedOrder;
  saveDatabase(db);
  res.json(updatedOrder);
});

// START TIMER FOR ORDER FABRICATION STEP
app.post('/api/orders/:id/timer/start', (req, res) => {
  const db = loadDatabase();
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  const order = db.orders[idx];
  const currentTimer = order.timerState || { totalElapsedMs: 0, isRunning: false };

  if (currentTimer.isRunning) {
    return res.json(order); // Already running
  }

  order.timerState = {
    startedAt: new Date().toISOString(),
    totalElapsedMs: currentTimer.totalElapsedMs,
    isRunning: true
  };

  order.productionLog.push({
    id: `log-${Date.now()}`,
    stage: order.status,
    technicianId: currentSessionUser.id,
    technicianName: currentSessionUser.name,
    action: 'started',
    timestamp: new Date().toISOString(),
    notes: 'Technician triggered fabrication timer.'
  });

  db.orders[idx] = order;
  saveDatabase(db);
  res.json(order);
});

// PAUSE/STOP TIMER
app.post('/api/orders/:id/timer/stop', (req, res) => {
  const db = loadDatabase();
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  const order = db.orders[idx];
  const currentTimer = order.timerState;

  if (!currentTimer || !currentTimer.isRunning || !currentTimer.startedAt) {
    return res.status(400).json({ error: 'Timer is not currently active' });
  }

  const durationMs = Date.now() - new Date(currentTimer.startedAt).getTime();
  const totalElapsedMs = currentTimer.totalElapsedMs + durationMs;

  order.timerState = {
    totalElapsedMs,
    isRunning: false
  };

  order.productionLog.push({
    id: `log-${Date.now()}`,
    stage: order.status,
    technicianId: currentSessionUser.id,
    technicianName: currentSessionUser.name,
    action: 'paused',
    timestamp: new Date().toISOString(),
    notes: 'Technician paused manufacturing timer.',
    elapsedMs: durationMs
  });

  db.orders[idx] = order;
  saveDatabase(db);
  res.json(order);
});


// INVENTORY ENDPOINTS
app.get('/api/inventory', (req, res) => {
  const db = loadDatabase();
  res.json(db.inventory);
});

app.post('/api/inventory', (req, res) => {
  const db = loadDatabase();
  const item = req.body;
  const newItem: InventoryItem = {
    id: `inv-${Date.now()}`,
    name: item.name,
    category: item.category,
    stockLevel: Number(item.stockLevel || 0),
    minStockLevel: Number(item.minStockLevel || 0),
    unit: item.unit || 'pcs',
    barcode: item.barcode || String(Math.floor(100000000000 + Math.random() * 900000000000)),
    qrCode: item.qrCode || `QR-MAT-${Date.now().toString().slice(-4)}`,
    costPerUnit: Number(item.costPerUnit || 0),
    supplierId: item.supplierId || 'sup-1',
    lastRestocked: new Date().toISOString().split('T')[0]
  };
  db.inventory.push(newItem);
  saveDatabase(db);
  res.status(201).json(newItem);
});

app.put('/api/inventory/:id', (req, res) => {
  const db = loadDatabase();
  const idx = db.inventory.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });

  const oldItem = db.inventory[idx];
  db.inventory[idx] = {
    ...oldItem,
    ...req.body,
    stockLevel: req.body.stockLevel !== undefined ? Number(req.body.stockLevel) : oldItem.stockLevel,
    minStockLevel: req.body.minStockLevel !== undefined ? Number(req.body.minStockLevel) : oldItem.minStockLevel,
  };

  // Check if stock has dropped below alert line
  if (db.inventory[idx].stockLevel <= db.inventory[idx].minStockLevel) {
    addNotification(
      'Critically Low Stock Alert',
      `${db.inventory[idx].name} has fallen to ${db.inventory[idx].stockLevel} ${db.inventory[idx].unit} (Safety reorder level: ${db.inventory[idx].minStockLevel})`,
      'alert'
    );
  }

  saveDatabase(db);
  res.json(db.inventory[idx]);
});


// PURCHASE ORDERS
app.get('/api/purchase-orders', (req, res) => {
  const db = loadDatabase();
  res.json(db.purchaseOrders);
});

app.post('/api/purchase-orders', (req, res) => {
  const db = loadDatabase();
  const po = req.body;
  const newPO: PurchaseOrder = {
    id: `po-${Date.now()}`,
    poNumber: `PO-2026-${100 + db.purchaseOrders.length + 1}`,
    supplierId: po.supplierId,
    supplierName: po.supplierName,
    items: po.items || [],
    totalAmount: po.totalAmount || 0,
    status: 'Ordered',
    createdAt: new Date().toISOString().split('T')[0],
    expectedDelivery: po.expectedDelivery || new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]
  };

  db.purchaseOrders.unshift(newPO);
  saveDatabase(db);
  res.status(201).json(newPO);
});

// RECEIVE PO -> INCREMENTS STOCK QUANTITIES AUTOMATICALLY!
app.post('/api/purchase-orders/:id/receive', (req, res) => {
  const db = loadDatabase();
  const poIdx = db.purchaseOrders.findIndex(p => p.id === req.params.id);
  if (poIdx === -1) return res.status(404).json({ error: 'PO not found' });

  const po = db.purchaseOrders[poIdx];
  if (po.status === 'Received') {
    return res.status(400).json({ error: 'Purchase order is already received and stocked.' });
  }

  po.status = 'Received';
  
  // Increment items in inventory!
  po.items.forEach(orderedItem => {
    const invItemIdx = db.inventory.findIndex(i => i.id === orderedItem.itemId);
    if (invItemIdx !== -1) {
      db.inventory[invItemIdx].stockLevel += orderedItem.quantity;
      db.inventory[invItemIdx].lastRestocked = new Date().toISOString().split('T')[0];
    }
  });

  db.purchaseOrders[poIdx] = po;
  saveDatabase(db);

  addNotification(
    'Purchase Order Received',
    `PO ${po.poNumber} material shipment verified. Stock levels updated successfully.`,
    'success'
  );

  res.json(po);
});




// QUALITY INSPECTIONS
app.get('/api/quality-checks', (req, res) => {
  const db = loadDatabase();
  res.json(db.qualityChecks);
});

app.post('/api/quality-checks', (req, res) => {
  const db = loadDatabase();
  const qcData = req.body;

  const newQC: QualityCheck = {
    id: `qc-${Date.now()}`,
    orderId: qcData.orderId,
    orderNumber: qcData.orderNumber,
    inspectorId: currentSessionUser.id,
    inspectorName: currentSessionUser.name,
    passed: qcData.passed,
    checklist: {
      measurementsVerification: !!qcData.checklist?.measurementsVerification,
      alignmentCheck: !!qcData.checklist?.alignmentCheck,
      structuralIntegrity: !!qcData.checklist?.structuralIntegrity,
      finishQuality: !!qcData.checklist?.finishQuality,
      functionalTesting: !!qcData.checklist?.functionalTesting
    },
    notes: qcData.notes || '',
    photos: qcData.photos || ['https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=200&auto=format&fit=crop'],
    reworkRequiredStatus: qcData.reworkRequiredStatus || undefined,
    createdAt: new Date().toISOString()
  };

  db.qualityChecks.unshift(newQC);

  // Update corresponding order status based on inspection report
  const ordIdx = db.orders.findIndex(o => o.id === qcData.orderId);
  if (ordIdx !== -1) {
    const order = db.orders[ordIdx];
    if (newQC.passed) {
      order.status = 'Ready for Shipment';
      
      // OPTIONAL LOGISTICS PREPARATION: Pre-generate shipping schedule
      const shipExists = db.shipments.some(s => s.orderId === order.id);
      if (!shipExists) {
        db.shipments.push({
          id: `sh-${Date.now()}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          courier: 'GIG Logistics (GIGL)',
          trackingNumber: `GIGL-LXS-${Math.floor(100000 + Math.random() * 900000)}`,
          status: 'Ready',
          shippingLabelUrl: '#label-pdf',
          packingList: [`Custom ${order.deviceType} device (${order.prosthesisType || order.orthosisType})`, 'Technical instruction catalog'],
          createdAt: new Date().toISOString()
        });
      }

      // AUTOMATICALLY DEDUCT INVENTORY ON SUCCESSFUL DEPARTURE (When fabrication completes and satisfies QC!)
      const cost = db.costEstimations.find(c => c.orderId === order.id);
      if (cost && cost.breakdown && cost.breakdown.materials) {
        cost.breakdown.materials.forEach(matNeeded => {
          // Find closest name match or simple matching
          const itemIdx = db.inventory.findIndex(inv => 
            inv.name.toLowerCase().includes(matNeeded.name.toLowerCase()) || 
            matNeeded.name.toLowerCase().includes(inv.name.toLowerCase())
          );
          if (itemIdx !== -1) {
            db.inventory[itemIdx].stockLevel = Math.max(0, db.inventory[itemIdx].stockLevel - matNeeded.quantity);
            // Trigger alerts if low
            if (db.inventory[itemIdx].stockLevel <= db.inventory[itemIdx].minStockLevel) {
              addNotification(
                'Low Stock Alert (Consumption)',
                `${db.inventory[itemIdx].name} stock is depleted to ${db.inventory[itemIdx].stockLevel} upon fulfilling order ${order.orderNumber}.`,
                'alert'
              );
            }
          }
        });
      }

      addNotification(
        'Quality Check Passed',
        `Order ${order.orderNumber} successfully passed final inspections. Transferred to Shipping.`,
        'success'
      );
    } else {
      // Revert Order to specified rework stage
      order.status = newQC.reworkRequiredStatus || 'Fabrication';
      addNotification(
        'QC DEFECT REPORTED',
        `Order ${order.orderNumber} failed quality criteria and is routed back to ${order.status}.`,
        'alert'
      );
    }
    
    order.productionLog.push({
      id: `log-${Date.now()}`,
      stage: order.status,
      technicianId: currentSessionUser.id,
      technicianName: currentSessionUser.name,
      action: newQC.passed ? 'completed' : 'paused',
      timestamp: new Date().toISOString(),
      notes: `QC checklist inspection complete. Checked by ${currentSessionUser.name}. Passed: ${newQC.passed}. Notes: ${newQC.notes}`
    });
    db.orders[ordIdx] = order;
  }

  saveDatabase(db);
  res.status(201).json(newQC);
});



// SHIPPING ENDPOINTS
app.get('/api/shipments', (req, res) => {
  const db = loadDatabase();
  res.json(db.shipments);
});

app.put('/api/shipments/:id', (req, res) => {
  const db = loadDatabase();
  const sIdx = db.shipments.findIndex(s => s.id === req.params.id);
  if (sIdx === -1) return res.status(404).json({ error: 'Shipment not found' });

  const oldShip = db.shipments[sIdx];
  const { status, courier, trackingNumber } = req.body;

  const updatedShip = {
    ...oldShip,
    ...req.body,
    shippedAt: status === 'Shipped' ? new Date().toISOString() : oldShip.shippedAt,
    deliveredAt: status === 'Delivered' ? new Date().toISOString() : oldShip.deliveredAt
  };

  db.shipments[sIdx] = updatedShip;

  // Let's also sync order status if status changed!
  // Ready -> Packed -> Shipped -> Delivered
  const ordIdx = db.orders.findIndex(o => o.id === oldShip.orderId);
  if (ordIdx !== -1) {
    const order = db.orders[ordIdx];
    if (status === 'Delivered') {
      order.status = 'Delivered';
      order.productionLog.push({
        id: `log-${Date.now()}`,
        stage: 'Delivered',
        technicianId: currentSessionUser.id,
        technicianName: currentSessionUser.name,
        action: 'completed',
        timestamp: new Date().toISOString(),
        notes: `Delivery finalized via courier ${courier || oldShip.courier}`
      });
      addNotification(
        'Order Delivered Successfully',
        `OrthoFlow shipment ${oldShip.orderNumber} is delivered to clinical destination.`,
        'success'
      );
    } else if (status === 'Shipped') {
      order.status = 'Ready for Shipment';
      addNotification(
        'Order Handed to Courier',
        `Shipment ${oldShip.orderNumber} is on its way via ${courier || oldShip.courier} (Tracking: ${trackingNumber || oldShip.trackingNumber})`,
        'info'
      );
    }
    db.orders[ordIdx] = order;
  }

  saveDatabase(db);
  res.json(updatedShip);
});


// COST ESTIMATION ENDPOINTS
app.get('/api/cost-estimations', (req, res) => {
  const db = loadDatabase();
  res.json(db.costEstimations);
});

app.post('/api/cost-estimations', (req, res) => {
  const db = loadDatabase();
  const item = req.body;
  const existIdx = db.costEstimations.findIndex(c => c.orderId === item.orderId);

  const newCost: CostEstimation = {
    id: existIdx !== -1 ? db.costEstimations[existIdx].id : `cost-${Date.now()}`,
    orderId: item.orderId,
    materialCost: Number(item.materialCost || 0),
    laborCost: Number(item.laborCost || 0),
    machineCost: Number(item.machineCost || 0),
    overheadCost: Number(item.overheadCost || 0),
    totalCost: Number(item.materialCost || 0) + Number(item.laborCost || 0) + Number(item.machineCost || 0) + Number(item.overheadCost || 0),
    proposedPrice: Number(item.proposedPrice || 0),
    profitMargin: Number(item.profitMargin || 0),
    breakdown: item.breakdown || { materials: [], laborHours: 0, laborRate: 0, machineHours: 0, machineRate: 0 }
  };

  if (existIdx !== -1) {
    db.costEstimations[existIdx] = newCost;
  } else {
    db.costEstimations.push(newCost);
  }

  saveDatabase(db);
  res.status(201).json(newCost);
});


// NOTIFICATIONS
app.get('/api/notifications', (req, res) => {
  const db = loadDatabase();
  res.json(db.notifications);
});

app.post('/api/notifications/:id/read', (req, res) => {
  const db = loadDatabase();
  const idx = db.notifications.findIndex(n => n.id === req.params.id);
  if (idx !== -1) {
    db.notifications[idx].read = true;
    saveDatabase(db);
  }
  res.json({ success: true });
});

app.post('/api/notifications/mark-all-read', (req, res) => {
  const db = loadDatabase();
  db.notifications.forEach(n => { n.read = true; });
  saveDatabase(db);
  res.json({ success: true });
});




// -------------------------------------------------------------
// CORE AI INTEGRATION ROUTERS (Gemini SDK powered)
// -------------------------------------------------------------

// AI PRODUCTION FORECAST
app.get('/api/ai/forecast/:orderId', async (req, res) => {
  try {
    const db = loadDatabase();
    const order = db.orders.find(o => o.id === req.params.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const prediction = await forecastOrderProduction(order, db.inventory);
    res.json(prediction);
  } catch (error: any) {
    console.error('API /api/ai/forecast error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// AI COST PREDICTION PRE-FABRICATION
app.post('/api/ai/cost-predict', async (req, res) => {
  try {
    const { deviceType, specification } = req.body;
    if (!deviceType || !specification) {
      return res.status(400).json({ error: 'deviceType and specification are required parameters' });
    }

    const estimatedCosts = await predictDeviceCost(deviceType, specification);
    res.json(estimatedCosts);
  } catch (error: any) {
    console.error('API /api/ai/cost-predict error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// AI FACTORY WORKFLOW OPTIMIZATION
app.get('/api/ai/optimize-workflow', async (req, res) => {
  try {
    const db = loadDatabase();
    
    // Summarize order counts & bottlenecks
    const activeOrders = db.orders.filter(o => o.status !== 'Delivered' && o.status !== 'New');
    const orderStrings = activeOrders.map(o => `Order ${o.orderNumber} - Patient ${o.patientName} (${o.deviceType}) under assigned Tech: ${o.assignedTechnicianName || 'None'} has priority ${o.priority} and status ${o.status}.`).join('\n');
    
    // Alert inventory list
    const alerts = db.inventory.filter(i => i.stockLevel <= i.minStockLevel).map(i => `${i.name} category: ${i.category}. Current stock: ${i.stockLevel} ${i.unit}.`).join('\n');

    const directives = await getWorkflowRecommendations(
      orderStrings || "All production queues are clear. Standard workload profiles.",
      alerts || "Zero materials below safety threshold."
    );

    res.json({ recommendations: directives });
  } catch (error: any) {
    console.error('API /api/ai/optimize-workflow error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// AI DEFECT & STRESS PREDICTION
app.post('/api/ai/defect-predict', async (req, res) => {
  try {
    const { prescriptionDetails, deviceType } = req.body;
    if (!prescriptionDetails) {
      return res.status(400).json({ error: 'prescriptionDetails is required' });
    }

    const report = await predictDefectRisk(prescriptionDetails, deviceType || 'Prosthesis');
    res.json(report);
  } catch (error: any) {
    console.error('API /api/ai/defect-predict error:', error.message);
    res.status(500).json({ error: error.message });
  }
});


// -------------------------------------------------------------
// ANALYTICS CONSOLIDATION
// -------------------------------------------------------------
app.get('/api/analytics', (req, res) => {
  const db = loadDatabase();
  
  const totalOrders = db.orders.length;
  const ordersInProduction = db.orders.filter(o => o.status !== 'New' && o.status !== 'Delivered').length;
  
  // High Priority + delayed checklist
  const todayMs = Date.now();
  const delayedOrders = db.orders.filter(o => {
    if (o.status === 'Delivered') return false;
    const dueTime = new Date(o.dueDate).getTime();
    return dueTime < todayMs;
  });
  const delayedOrdersCount = delayedOrders.length;
  
  const inventoryAlertsCount = db.inventory.filter(i => i.stockLevel <= i.minStockLevel).length;

  // Revenue estimation
  const monthlyRevenue = db.costEstimations.reduce((sum, cost) => sum + (cost.proposedPrice || 0), 0);

  // Avg production time (simulated or parsed from production stages logs)
  let sumHours = 0;
  let completionsCount = 0;
  db.orders.forEach(o => {
    const timeMs = o.timerState?.totalElapsedMs || 0;
    if (timeMs > 0) {
      sumHours += (timeMs / 3600000);
      completionsCount++;
    }
  });
  const avgProductionTimeHours = completionsCount > 0 ? parseFloat((sumHours / completionsCount).toFixed(1)) : 14.5;

  const totalInspected = db.qualityChecks.length;
  const defectCount = db.qualityChecks.filter(q => !q.passed).length;
  const defectRatePercentage = totalInspected > 0 ? parseFloat(((defectCount / totalInspected) * 100).toFixed(1)) : 5.8;

  // Workloads
  const activeTechWorkloads = db.users.filter(u => u.role === 'Technician').map(tech => {
    const ordersMatched = db.orders.filter(o => o.assignedTechnicianId === tech.id && o.status !== 'Delivered' && o.status !== 'New');
    return {
      technicianName: tech.name,
      activeCount: ordersMatched.length,
      efficiency: ordersMatched.length > 2 ? 78 : 95
    };
  });

  // Material usage
  const materialConsumptionSummary = [
    { materialName: 'Woven Carbon Fiber Sheet', amountConsumed: 14, unit: 'sqm' },
    { materialName: 'Laminating Acrylic Resin', amountConsumed: 6, unit: 'kg' },
    { materialName: 'Polypropylene Ortho Sheet', amountConsumed: 12, unit: 'sheet' },
    { materialName: 'Sillicone Cushion Gel Liner', amountConsumed: 4, unit: 'pcs' },
    { materialName: 'Titanium Pylon', amountConsumed: 8, unit: 'pcs' }
  ];

  const defectRateHistory = [
    { month: 'Jan', rate: 7.2 },
    { month: 'Feb', rate: 6.5 },
    { month: 'Mar', rate: 5.9 },
    { month: 'Apr', rate: 5.1 },
    { month: 'May', rate: 6.0 },
    { month: 'Jun', rate: defectRatePercentage }
  ];

  const stageCountsMap: { [key: string]: number } = {
    'New': 0, 'Assessment': 0, 'Design': 0, 'Fabrication': 0, 'Assembly': 0, 'Quality Check': 0, 'Ready for Shipment': 0, 'Delivered': 0
  };
  db.orders.forEach(o => {
    if (stageCountsMap[o.status] !== undefined) {
      stageCountsMap[o.status]++;
    }
  });

  const productionStagesDistribution = Object.keys(stageCountsMap).map(key => ({
    stage: key,
    count: stageCountsMap[key]
  }));

  const profitMarginsByDevice = [
    { type: 'Prosthesis devices', margin: 44.5 },
    { type: 'Orthosis braces', margin: 41.0 }
  ];

  res.json({
    totalOrders,
    ordersInProduction,
    delayedOrdersCount,
    inventoryAlertsCount,
    monthlyRevenue,
    avgProductionTimeHours,
    defectRatePercentage,
    technicianWorkloads: activeTechWorkloads,
    materialConsumptionSummary,
    defectRateHistory,
    productionStagesDistribution,
    profitMarginsByDevice
  });
});


// -------------------------------------------------------------
// VITE SPA DEVELOPMENT INTEGRATION / PRODUCTION ASSETS SERVING
// -------------------------------------------------------------
async function startServer() {
  // -------------------------------------------------------------
  // VITE SPA DEVELOPMENT INTEGRATION / PRODUCTION ASSETS SERVING
  // -------------------------------------------------------------
  if (process.env.NODE_ENV === 'production') {
    // Serve built client from VITE build dist output
    app.use(express.static(path.join(myDirname, 'dist')));
    
    // All other router actions default back to loading the client package
    app.get('*', (req, res) => {
      res.sendFile(path.join(myDirname, 'dist', 'index.html'));
    });
  } else {
    // Vite Dev server setup for HMR environment
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    
    // Proxy unknown requests to Vite's dev server middleware
    app.use(vite.middlewares);
  }

  // Start full-stack OrthoFlow ERP server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 OrthoFlow ERP Full-Stack SaaS active at: http://0.0.0.0:${PORT}`);
  });
}

startServer();
