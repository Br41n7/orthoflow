import React, { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  Timer,
  CheckSquare,
  Package,
  Truck,
  TrendingUp,
  Bot,
  Smartphone,
  Search,
  Plus,
  Clock,
  ArrowRight,
  MapPin,
  User,
  CheckCircle,
  AlertCircle,
  Filter,
  Activity,
  FileText,
  BarChart2,
  RefreshCw,
  AlertTriangle,
  Download,
  ExternalLink,
  ChevronRight,
  Play,
  Pause,
  Printer,
  ChevronDown
} from 'lucide-react';

import { Order, InventoryItem, Supplier, PurchaseOrder, QualityCheck, Shipment, User as DBUser, OrderStatus } from './types.js';

// Modular import declarations (without extension as supported by Vite resolving)
import { DashboardCharts } from './components/DashboardCharts';
import { InventoryManagement } from './components/InventoryManagement';
import { QualityControl } from './components/QualityControl';
import { AISmartHub } from './components/AISmartHub';

export default function App() {
  // Global States
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'production' | 'inventory' | 'quality' | 'shipping' | 'ai'>('dashboard');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [qualityChecks, setQualityChecks] = useState<QualityCheck[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  // Active Session Role Simulators
  const [users, setUsers] = useState<DBUser[]>([]);
  const [currentUser, setCurrentUser] = useState<DBUser>({
    id: 'usr-1',
    name: 'Olanrewaju Cole',
    email: 'lanre@orthoflow.com',
    role: 'Super Admin'
  });

  // Offline Engine Indicator
  const [offlineMode, setOfflineMode] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Order Details active selection / modal state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [displayLayout, setDisplayLayout] = useState<'kanban' | 'table'>('kanban');
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [tempNoteText, setTempNoteText] = useState('');

  // Active Order Creation form states
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState(30);
  const [newPatientGender, setNewPatientGender] = useState('Male');
  const [newPatientDiagnosis, setNewPatientDiagnosis] = useState('');
  const [newDeviceType, setNewDeviceType] = useState<'Prosthesis' | 'Orthosis'>('Prosthesis');
  const [newProsthesisType, setNewProsthesisType] = useState('Trans-tibial (TTA)');
  const [newOrthosisType, setNewOrthosisType] = useState('');
  const [newPrescription, setNewPrescription] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newPriority, setNewPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
  const [newClinicId, setNewClinicId] = useState('clinic-1');

  // Interactive Live Timer countdown states
  const [activeTimingOrderId, setActiveTimingOrderId] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);

  // Universal Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // AI Active Predict details modal
  const [aiPredicting, setAiPredicting] = useState(false);
  const [aiPredictionResult, setAiPredictionResult] = useState<any | null>(null);

  // Fetch full data set from Express server
  const loadWorkspaceData = async () => {
    setRefreshing(true);
    try {
      const usersRes = await fetch('/api/users');
      const ordersRes = await fetch('/api/orders');
      const invRes = await fetch('/api/inventory');
      const poRes = await fetch('/api/purchase-orders');
      const suppliersRes = await fetch('/api/orders'); // mock fetching suppliers or mock-local
      const qcRes = await fetch('/api/quality-checks');
      const shipRes = await fetch('/api/shipments');
      const notifRes = await fetch('/api/notifications');
      const analRes = await fetch('/api/analytics');
      const authRes = await fetch('/api/auth/me');

      if (usersRes.ok) setUsers(await usersRes.json());
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (invRes.ok) setInventory(await invRes.json());
      if (poRes.ok) setPurchaseOrders(await poRes.json());
      if (qcRes.ok) setQualityChecks(await qcRes.json());
      if (shipRes.ok) setShipments(await shipRes.json());
      if (notifRes.ok) setNotifications(await notifRes.json());
      if (analRes.ok) setAnalytics(await analRes.json());
      if (authRes.ok) setCurrentUser(await authRes.json());

      // Static Suppliers definition lookup
      setSuppliers([
        { id: 'sup-1', name: 'Afri-Prosthetics Orthotics Ltd', contactName: 'Niyi Adebayo', email: 'info@afri-po.com', phone: '+234 805 777 8888', materialsSupplied: ['Carbon Fiber', 'Resins', 'Pylons', 'Adapters'] },
        { id: 'sup-2', name: 'Ottobock South Africa (Pty) Ltd', contactName: 'Gary Thompson', email: 'orders@ottobock.co.za', phone: '+27 11 444 5555', materialsSupplied: ['Liners', 'Joints', 'Screws', 'Consumables'] },
        { id: 'sup-3', name: 'Lagos Ortho-Plastics Depot', contactName: 'Innocent Obi', email: 'plastics@lagosortho.com', phone: '+234 812 999 0000', materialsSupplied: ['Plastics', 'Consumables'] }
      ]);

      setOfflineMode(false);
    } catch (e) {
      console.warn('Network unreachable, mounting offline sync engine...', e);
      setOfflineMode(true);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  // Sync Timer ticks (for the fabrication stopwatch)
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (activeTimingOrderId) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTimingOrderId]);

  // Handle active user switching simulation
  const handleUserRoleChange = async (userId: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      if (res.ok) {
        const u = await res.json();
        setCurrentUser(u);
        // Reset permissions views triggers reload
        loadWorkspaceData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Order Integration
  const handleSubmitNewOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName || !newPrescription) return;

    try {
      const activeClinicIndex = newClinicId === 'clinic-1' ? 'Lagoon Hospitals' : 'National Orthopaedic Hospital, Igbobi';
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: newPatientName,
          patientId: `pat-${Math.floor(10 + Math.random() * 90)}`,
          clinicId: newClinicId,
          clinicName: activeClinicIndex,
          deviceType: newDeviceType,
          prosthesisType: newDeviceType === 'Prosthesis' ? newProsthesisType : '',
          orthosisType: newDeviceType === 'Orthosis' ? newOrthosisType : '',
          prescriptionDetails: newPrescription,
          priority: newPriority,
          dueDate: newDueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
          attachments: [
            { id: `att-${Date.now()}`, name: '3d_clinical_scan.stl', type: '3d-scan', url: '#icon-3d', size: '12.4 MB', uploadedAt: new Date().toISOString().split('T')[0] }
          ]
        })
      });

      if (response.ok) {
        setCreatingOrder(false);
        setNewPatientName('');
        setNewPrescription('');
        loadWorkspaceData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Move Order status transition triggered via Kanban / assignment controls
  const handleOrderStatusSync = async (orderId: string, targetStatus: OrderStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus })
      });
      if (response.ok) {
        loadWorkspaceData();
        if (selectedOrder && selectedOrder.id === orderId) {
          const updatedDetails = await fetch(`/api/orders/${orderId}`).then(r => r.json());
          setSelectedOrder(updatedDetails);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Allocate order to Technician
  const handleAssignTechnician = async (orderId: string, techId: string, techName: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedTechnicianId: techId,
          assignedTechnicianName: techName,
          status: 'Assessment' // Move to assessment on technician assignment
        })
      });
      if (response.ok) {
        loadWorkspaceData();
        if (selectedOrder && selectedOrder.id === orderId) {
          const updatedDetails = await fetch(`/api/orders/${orderId}`).then(r => r.json());
          setSelectedOrder(updatedDetails);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit a new manually added custom comment/note to the order log
  const handleAddOrderNote = async (orderId: string, noteText: string) => {
    if (!noteText.trim()) return;
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newNote: noteText
        })
      });
      if (response.ok) {
        setTempNoteText('');
        loadWorkspaceData();
        if (selectedOrder && selectedOrder.id === orderId) {
          const updatedDetails = await fetch(`/api/orders/${orderId}`).then(r => r.json());
          setSelectedOrder(updatedDetails);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Fabricator timers start/stop endpoints
  const toggleFabricationTimer = async (order: Order) => {
    const isRunning = order.timerState?.isRunning;
    const endpoint = isRunning ? 'stop' : 'start';

    try {
      const res = await fetch(`/api/orders/${order.id}/timer/${endpoint}`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        if (endpoint === 'start') {
          setActiveTimingOrderId(order.id);
        } else {
          setActiveTimingOrderId(null);
        }
        loadWorkspaceData();
        setSelectedOrder(updated);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit QC checklist
  const handleSubmitQCOutcome = async (qcPayload: any) => {
    try {
      const res = await fetch('/api/quality-checks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(qcPayload)
      });
      if (res.ok) {
        loadWorkspaceData();
        // Clear active selection focused
        setSelectedOrder(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Create PO
  const handleDraftPurchaseOrder = async (poPayload: any) => {
    try {
      const res = await fetch('/api/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(poPayload)
      });
      if (res.ok) {
        loadWorkspaceData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Receive PO
  const handleReceivePOStocking = async (poId: string) => {
    try {
      const res = await fetch(`/api/purchase-orders/${poId}/receive`, { method: 'POST' });
      if (res.ok) {
        loadWorkspaceData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Shipment advancing: Ready -> Packed -> Shipped -> Delivered
  const handleShipmentProgress = async (shipmentId: string, nextStatus: 'Packed' | 'Shipped' | 'Delivered') => {
    try {
      const res = await fetch(`/api/shipments/${shipmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        loadWorkspaceData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Trigger server-side Gemini AI Production Forecasting
  const triggerOrderAIForecast = async (orderId: string) => {
    setAiPredicting(true);
    setAiPredictionResult(null);
    try {
      const res = await fetch(`/api/ai/forecast/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setAiPredictionResult(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiPredicting(false);
    }
  };

  // Filter components computation
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = o.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (o.prosthesisType && o.prosthesisType.toLowerCase().includes(searchTerm.toLowerCase())) ||
                            (o.orthosisType && o.orthosisType.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || o.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [orders, searchTerm, statusFilter, priorityFilter]);

  // Export spreadsheet downloader
  const downloadReportCSV = () => {
    const headers = 'Order Number,Patient Name,Device Type,Spec,Priority,Status,Due Date\n';
    const rows = filteredOrders.map(o => 
      `"${o.orderNumber}","${o.patientName}","${o.deviceType}","${o.prosthesisType || o.orthosisType}","${o.priority}","${o.status}","${o.dueDate}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `OrthoFlow_Orders_Report_${new Date().toISOString().split('T')[0]}.csv`);
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* 1. TOP DOCK PANEL */}
      <header className="bg-slate-900 border-b border-slate-800 shrink-0 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* LOGO */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-cyan-550 to-indigo-600 rounded-lg shadow-lg shadow-cyan-500/10">
              <Layers className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                OrthoFlow ERP
              </h1>
              <span className="text-[10px] text-slate-400 font-bold block -mt-1 leading-none uppercase tracking-widest">
                Lab Fabrication Hub
              </span>
            </div>
          </div>

          {/* STATUS INTEGRATIONS ENGINE */}
          <div className="flex flex-wrap items-center gap-3 text-xs w-full sm:w-auto justify-end">
            
            {/* Sync trigger */}
            <button
              onClick={loadWorkspaceData}
              className={`p-2 bg-slate-800 hover:bg-slate-705 text-slate-300 rounded-lg cursor-pointer ${refreshing ? 'animate-spin text-cyan-405' : ''}`}
              title="Refresh Synced cloud data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {/* Offline Node */}
            <div className={`px-2.5 py-1 rounded-full border flex items-center gap-1.5 font-bold text-[10px] ${offlineMode ? 'bg-rose-500/10 text-rose-450 border-rose-550/20' : 'bg-cyan-500/10 text-cyan-405 border-cyan-500/20'}`}>
              <span className="w-2 h-2 rounded-full bg-current animate-ping"></span>
              {offlineMode ? 'OFFLINE SYNC NODE Active' : 'LAGOS LAB SERVED'}
            </div>

            {/* Simulated Live Dropdown selection */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-500 pl-2">Role:</span>
              <select
                value={currentUser.id}
                onChange={(e) => handleUserRoleChange(e.target.value)}
                className="bg-transparent border-0 text-slate-200 font-bold focus:outline-none focus:ring-0 rounded text-xs py-0.5 cursor-pointer"
              >
                {users.map(u => (
                  <option key={u.id} value={u.id} className="bg-slate-900 text-slate-200">
                    {u.role} ({u.name})
                  </option>
                ))}
              </select>
            </div>

            {/* IN-APP NOTIFICATIONS TRAY TRIGGER */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 relative cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-slate-900" />
                )}
              </button>

              {/* Notification card panel overlay */}
              {showNotifications && (
                <div className="absolute right-0 mt-2.5 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-4 space-y-3 z-50 animate-in fade-in slide-in-from-top-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="font-bold text-slate-200">Logistics Alerts</span>
                    <button
                      onClick={async () => {
                        await fetch('/api/notifications/mark-all-read', { method: 'POST' });
                        loadWorkspaceData();
                      }}
                      className="text-[10px] text-cyan-400 hover:underline"
                    >
                      Clear unchecked
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2.5 text-xs">
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-2 rounded-lg border leading-relaxed ${n.read ? 'bg-slate-950/40 border-slate-850 text-slate-400' : 'bg-slate-950 border-slate-800 text-slate-205'}`}>
                        <div className="font-bold text-[10px] uppercase text-amber-500 mb-0.5">{n.title}</div>
                        <p>{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* 2. MAIN GRID LAYOUT */}
      <div className="flex-grow flex flex-col md:flex-row max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        
        {/* SIDE NAV MENU (ROLE RESTRICTED GATES INDICATED) */}
        <aside className="w-full md:w-56 shrink-0 flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-1 pb-2 md:pb-0 font-medium">
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'dashboard' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <Activity className="w-4 h-4" />
            Control Dashboard
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'orders' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <Plus className="w-4 h-4" />
            Clinics Order Panel
          </button>

          <button
            onClick={() => setActiveTab('production')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'production' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <Timer className="w-4 h-4" />
            Lamination Tracking
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'inventory' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <Package className="w-4 h-4" />
            Materials & POs
          </button>

          <button
            onClick={() => setActiveTab('quality')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'quality' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <CheckSquare className="w-4 h-4" />
            Quality Control
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'shipping' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <Truck className="w-4 h-4" />
            Shipping Logistics
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-bold transition w-full text-left shrink-0 cursor-pointer ${activeTab === 'ai' ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-505/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'}`}
          >
            <Bot className="w-4 h-4" />
            Neural AI Hub
          </button>

        </aside>

        {/* TAB CONTENTS CORE HUB WINDOW */}
        <main className="flex-1 min-w-0 bg-slate-950">
          
          {/* TAB 1: DASHBOARD STATS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* KEY STATS ROW DECORATIVE CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-805 p-4 rounded-xl flex flex-col justify-between shadow-lg">
                  <span className="text-xs text-slate-400 uppercase font-semibold">Total Orders</span>
                  <div className="flex justify-between items-baseline mt-2">
                    <span className="text-2xl font-bold font-mono text-slate-100">{analytics?.totalOrders || orders.length}</span>
                    <span className="text-emerald-450 text-xs font-bold font-mono">+11%</span>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-805 p-4 rounded-xl flex flex-col justify-between shadow-lg">
                  <span className="text-xs text-slate-400 uppercase font-semibold">In Production</span>
                  <div className="flex justify-between items-baseline mt-2">
                    <span className="text-2xl font-bold font-mono text-cyan-400">
                      {analytics?.ordersInProduction || orders.filter(o => o.status !== 'Delivered' && o.status !== 'New').length}
                    </span>
                    <span className="text-slate-500 text-xs font-bold">Active</span>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-805 p-4 rounded-xl flex flex-col justify-between shadow-lg">
                  <span className="text-xs text-rose-450 uppercase font-semibold">Schedules Delayed</span>
                  <div className="flex justify-between items-baseline mt-2">
                    <span className="text-2xl font-bold font-mono text-rose-400">
                      {analytics?.delayedOrdersCount || orders.filter(o => o.status !== 'Delivered' && new Date(o.dueDate).getTime() < Date.now()).length}
                    </span>
                    <span className="text-slate-400 text-xs font-bold font-mono">Unfulfilled</span>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl flex flex-col justify-between shadow-lg">
                  <span className="text-xs text-slate-400 uppercase font-semibold">Monthly Turnover (Est.)</span>
                  <div className="flex justify-between items-baseline mt-2">
                    <span className="text-lg font-bold font-mono text-slate-100">₦{(analytics?.monthlyRevenue || 1245000).toLocaleString()}</span>
                    <span className="text-[10px] text-emerald-400 font-bold">Lagos region</span>
                  </div>
                </div>
              </div>

              {/* DYNAMIC PURE-SVG CHART SUBCOMPONENT */}
              <DashboardCharts data={analytics} />

              {/* RECENTLY COMMITTED CLINICAL JOBS TABLE */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
                <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-slate-200">Active Industrial Fabrication Pipelines</h3>
                  <button
                    onClick={downloadReportCSV}
                    className="px-3 py-1 bg-slate-950 border border-slate-800 text-slate-400 hover:text-cyan-400 transition text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV Report
                  </button>
                </div>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-950 text-slate-500 uppercase tracking-widest font-bold">
                        <th className="px-5 py-3">Order Code</th>
                        <th className="px-5 py-3">Patient Detail</th>
                        <th className="px-5 py-3">Device Target</th>
                        <th className="px-5 py-3">Priority</th>
                        <th className="px-5 py-3">Due Date</th>
                        <th className="px-5 py-3">Step Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {orders.slice(0, 4).map((o) => (
                        <tr key={o.id} className="hover:bg-slate-800/40 transition">
                          <td className="px-5 py-3.5 font-bold text-slate-200 font-mono">{o.orderNumber}</td>
                          <td className="px-5 py-3.5">
                            <div>
                              <div className="font-semibold text-slate-200">{o.patientName}</div>
                              <div className="text-[10px] text-slate-405">{o.clinicName}</div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-bold text-slate-350">{o.deviceType}</span>
                            <span className="text-slate-500 block text-[10px]">{o.prosthesisType || o.orthosisType}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${o.priority === 'Urgent' ? 'bg-rose-500/10 text-rose-400' : o.priority === 'High' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-850 text-slate-400'}`}>
                              {o.priority}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-400 font-medium">{o.dueDate}</td>
                          <td className="px-5 py-3.5">
                            <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-405 text-xs font-bold border border-cyan-500/20">
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: ORDER CENTER & SUBMISSION */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              
              {/* FILTERS & VIEWS TOGGLING ROW */}
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search patient, order..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 pr-4 py-2 bg-slate-950 border border-slate-801 rounded-lg text-slate-200 placeholder-slate-450 focus:outline-none focus:border-cyan-500 w-64 text-xs"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-805 rounded-lg text-slate-300 text-xs focus:outline-none"
                  >
                    <option value="All">All Stages</option>
                    <option value="New">New</option>
                    <option value="Assessment">Assessment</option>
                    <option value="Design">Design</option>
                    <option value="Fabrication">Fabrication</option>
                    <option value="Assembly">Assembly</option>
                    <option value="Quality Check">Quality Check</option>
                    <option value="Ready for Shipment">Ready for Shipment</option>
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-300 text-xs focus:outline-none"
                  >
                    <option value="All">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div className="flex gap-2.5">
                  <button
                    onClick={() => setDisplayLayout('kanban')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${displayLayout === 'kanban' ? 'bg-cyan-500/20 text-cyan-305 border border-cyan-500/20' : 'bg-slate-900 text-slate-450'}`}
                  >
                    Kanban Stages
                  </button>
                  <button
                    onClick={() => setDisplayLayout('table')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${displayLayout === 'table' ? 'bg-cyan-500/20 text-cyan-305 border border-cyan-500/20' : 'bg-slate-900 text-slate-450'}`}
                  >
                    Tabular Sheet
                  </button>
                  <button
                    onClick={() => setCreatingOrder(true)}
                    className="px-4 py-1.5 bg-cyan-705 hover:bg-cyan-600 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Register Case
                  </button>
                </div>
              </div>

              {/* MODAL: SUBMIT NEW ORDER */}
              {creatingOrder && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl text-xs animate-in zoom-in-95">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <h3 className="font-bold text-slate-100 text-sm">Register Clinic Prescription</h3>
                      <button onClick={() => setCreatingOrder(false)} className="text-slate-450 text-base font-bold cursor-pointer">×</button>
                    </div>

                    <form onSubmit={handleSubmitNewOrder} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-400 uppercase font-semibold mb-1">Patient Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Adeyemi Ojo"
                            value={newPatientName}
                            onChange={(e) => setNewPatientName(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 uppercase font-semibold mb-1">Clinic Portal Source</label>
                          <select
                            value={newClinicId}
                            onChange={(e) => setNewClinicId(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                          >
                            <option value="clinic-1">Lagoon Hospitals (Lagos)</option>
                            <option value="clinic-2">National Orthopaedic (Igbobi)</option>
                            <option value="clinic-3">Primus Super Speciality (Abuja)</option>
                          </select>
                        </div>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 grid grid-cols-3 gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="device_type"
                            checked={newDeviceType === 'Prosthesis'}
                            onChange={() => setNewDeviceType('Prosthesis')}
                            className="text-cyan-500 focus:ring-0"
                          />
                          <span className="font-semibold text-slate-300">PROSTHESIS</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="device_type"
                            checked={newDeviceType === 'Orthosis'}
                            onChange={() => setNewDeviceType('Orthosis')}
                            className="text-cyan-500 focus:ring-0"
                          />
                          <span className="font-semibold text-slate-300">ORTHOSIS</span>
                        </label>
                      </div>

                      {newDeviceType === 'Prosthesis' ? (
                        <div>
                          <label className="block text-slate-400 uppercase font-semibold mb-1">Prosthesis Type</label>
                          <select
                            value={newProsthesisType}
                            onChange={(e) => setNewProsthesisType(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                          >
                            <option value="Trans-tibial (TTA)">Trans-tibial Prosthesis (Below Knee)</option>
                            <option value="Trans-femoral (TFA)">Trans-femoral Prosthesis (Above Knee)</option>
                            <option value="Ankle Disarticulation (Syme)">Syme Ankle Disarticulation</option>
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-slate-400 uppercase font-semibold mb-1">Orthosis Type</label>
                          <select
                            value={newOrthosisType}
                            onChange={(e) => setNewOrthosisType(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                          >
                            <option value="">-- Choose Orthosis Target --</option>
                            <option value="Ankle Foot Orthosis (AFO)">Ankle Foot Orthosis (AFO)</option>
                            <option value="Knee Ankle Foot Orthosis (KAFO)">Knee Ankle Foot Orthosis (KAFO)</option>
                            <option value="TLSO Back Brace">TLSO Spinal Back Brace</option>
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="block text-slate-400 uppercase font-semibold mb-1">Prescription Directives</label>
                        <textarea
                          required
                          placeholder="Provide detailed structural instruction (e.g., rigid carbon frame laminate with multi-axial ankle or polycentric lock knee parameters...)"
                          value={newPrescription}
                          onChange={(e) => setNewPrescription(e.target.value)}
                          className="w-full h-20 p-2 text-slate-100 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-400 uppercase font-semibold mb-1">Target Due Date</label>
                          <input
                            type="date"
                            required
                            value={newDueDate}
                            onChange={(e) => setNewDueDate(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 uppercase font-semibold mb-1">Urgency Priority</label>
                          <select
                            value={newPriority}
                            onChange={(e: any) => setNewPriority(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-804 rounded-lg text-slate-100"
                          >
                            <option value="Low">Low Priority</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Urgent">Urgent priority</option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setCreatingOrder(false)}
                          className="px-4 py-2 bg-slate-805 text-slate-350 hover:bg-slate-700 rounded-lg font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg font-bold"
                        >
                          Submit Case Order
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* KANBAN BOARD STAGE COLUMNS */}
              {displayLayout === 'kanban' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4 overflow-x-auto pb-4">
                  
                  {/* Map defined statuses */}
                  {(['New', 'Assessment', 'Design', 'Fabrication', 'Assembly', 'Quality Check', 'Ready for Shipment', 'Delivered'] as OrderStatus[]).map((stage) => {
                    const stageOrders = filteredOrders.filter(o => o.status === stage);
                    
                    return (
                      <div key={stage} className="min-w-[220px] bg-slate-900 border border-slate-805 rounded-xl p-3 space-y-3 shrink-0">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                          <span className="font-bold text-xs text-slate-350">{stage}</span>
                          <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded-full bg-slate-950 text-slate-404">
                            {stageOrders.length}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {stageOrders.map((order) => {
                            const isDelayed = new Date(order.dueDate).getTime() < Date.now() && order.status !== 'Delivered';
                            return (
                              <div
                                key={order.id}
                                onClick={() => setSelectedOrder(order)}
                                className={`bg-slate-950 p-3 rounded-lg border border-slate-800 hover:border-cyan-500 transition cursor-pointer select-none space-y-2 relative`}
                              >
                                {isDelayed && (
                                  <span className="absolute top-1 right-2 text-[9px] font-extrabold text-rose-450 bg-rose-500/10 px-1 rounded animate-pulse">
                                    DELAYED
                                  </span>
                                )}
                                <div>
                                  <div className="text-[10px] font-bold text-slate-405 font-mono">{order.orderNumber}</div>
                                  <div className="font-semibold text-xs text-slate-205 truncate">{order.patientName}</div>
                                </div>
                                <div className="text-[10px] text-slate-404 tracking-wide font-bold">
                                  {order.deviceType} | {order.prosthesisType || order.orthosisType}
                                </div>
                                
                                {order.assignedTechnicianName ? (
                                  <div className="flex items-center gap-1 text-[9px] text-slate-500 font-medium">
                                    <User className="w-3 h-3 text-cyan-404" />
                                    <span className="truncate max-w-[120px]">{order.assignedTechnicianName}</span>
                                  </div>
                                ) : (
                                  <div className="text-[9px] font-bold text-amber-504 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/10 w-fit">
                                    UNASSIGNED
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* TABULAR SHEET VIEW */
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 py-3 font-bold uppercase select-none">
                          <th className="px-5 py-3">Order Number</th>
                          <th className="px-5 py-3">Patient Detail</th>
                          <th className="px-5 py-3">Assigned Tech</th>
                          <th className="px-5 py-3">Priority</th>
                          <th className="px-5 py-3">Current Step</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-sm">
                        {filteredOrders.map(order => (
                          <tr key={order.id} className="hover:bg-slate-850/50 transition">
                            <td className="px-5 py-3.5 font-bold text-slate-200 font-mono">{order.orderNumber}</td>
                            <td className="px-5 py-3.5">
                              <span className="font-semibold text-slate-200 block">{order.patientName}</span>
                              <span className="text-[10px] text-slate-450 block">{order.prosthesisType || order.orthosisType}</span>
                            </td>
                            <td className="px-5 py-3.5 text-slate-350">{order.assignedTechnicianName || 'No Assignee'}</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${order.priority === 'Urgent' ? 'bg-rose-500/15 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                                {order.priority}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="px-2 py-0.5 rounded-full bg-cyan-700/15 text-cyan-305 text-xs font-bold font-mono">
                                {order.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="px-2.5 py-1 bg-slate-950 text-slate-300 hover:text-cyan-404 border border-slate-805 hover:border-cyan-500 rounded text-xs font-semibold cursor-pointer"
                              >
                                View Pipeline
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* OVERLAY DETAILS PIPELINE & TIMELINE & TIMER LOG */}
              {selectedOrder && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-5xl w-full max-h-[95vh] overflow-y-auto space-y-6 shadow-2xl animate-in zoom-in-95">
                    
                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-450 font-mono">{selectedOrder.orderNumber}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${selectedOrder.priority === 'Urgent' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                            {selectedOrder.priority}
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-slate-100">{selectedOrder.patientName}</h2>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/orders/${selectedOrder.id}`);
                            alert('Link copied to clipboard! (African Offline Engine Sync node ready)');
                          }}
                          className="px-2.5 py-1 bg-slate-955 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          Copy Link
                        </button>
                        <button onClick={() => setSelectedOrder(null)} className="text-slate-400 text-lg font-bold cursor-pointer">×</button>
                      </div>
                    </div>

                    {/* THREE COLUMN GRID LAYOUT */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                      {/* Left Block: Device Spec & Assignment Controls (2 cols on large screen) */}
                      <div className="lg:col-span-2 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          
                          {/* Unit 1: Clinical Specs */}
                          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2 text-xs">
                            <span className="font-bold text-slate-455 uppercase text-[9px] tracking-wider block">Clinical Specifications</span>
                            <div className="space-y-2 text-slate-200">
                              <div>
                                <span className="font-semibold text-slate-450 block">Device Target: </span>
                                <span className="text-slate-100 font-bold">{selectedOrder.deviceType} ({selectedOrder.prosthesisType || selectedOrder.orthosisType})</span>
                              </div>
                              <div>
                                <span className="font-semibold text-slate-450 block">Prescription Details: </span>
                                <p className="text-slate-300 italic mt-1 leading-relaxed bg-slate-900/40 p-2 rounded border border-slate-850">{selectedOrder.prescriptionDetails}</p>
                              </div>
                              <div className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-850">
                                <span className="font-semibold text-slate-400">Target Completion: </span>
                                <span className="text-amber-400 font-mono font-bold text-xs">{selectedOrder.dueDate}</span>
                              </div>
                            </div>
                            
                            {/* Simulated WhatsApp Alerts next to clinical phone number */}
                            <div className="pt-2 border-t border-slate-850 flex justify-between items-center text-xs">
                              <span className="text-slate-500 text-[10px]">Lagos Clinic: Lagoon Hosp.</span>
                              <a
                                href={`https://wa.me/2348031112222?text=OrthoFlow%20Alert%3A%20Your%20prosthetic%20device%20order%20${selectedOrder.orderNumber}%20is%20currently%20in%20hydration%20assembly%2520stage.`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2 py-1 bg-emerald-705/15 hover:bg-emerald-705/30 text-emerald-400 font-bold text-[9px] rounded flex items-center gap-1 border border-emerald-500/20 underline transition cursor-pointer"
                              >
                                Clinical WhatsApp Status
                              </a>
                            </div>
                          </div>

                          {/* Unit 2: Assignment & Controls */}
                          <div className="space-y-4 text-xs">
                            {currentUser.role === 'Super Admin' || currentUser.role === 'Factory Manager' ? (
                              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                                <span className="font-bold text-slate-450 block uppercase text-[9px] tracking-wider">Procurement Tech Allocation</span>
                                <div className="space-y-2">
                                  <label className="text-[10px] text-slate-400 block font-medium">Select Lead Fabricator:</label>
                                  <select
                                    defaultValue={selectedOrder.assignedTechnicianId || ''}
                                    onChange={(e) => {
                                      const op = e.target.selectedOptions[0];
                                      handleAssignTechnician(selectedOrder.id, op.value, op.text);
                                    }}
                                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-805 text-slate-205 rounded-lg text-xs focus:ring-1 focus:ring-cyan-500"
                                  >
                                    <option value="">-- Choose Lead Fabricator --</option>
                                    <option value="usr-3">Kabiru Yusuf (Prosthetics specialist)</option>
                                    <option value="usr-4">Blessing Okon (Orthotics specialist)</option>
                                  </select>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                                <span className="font-bold text-slate-455 block uppercase text-[9px] tracking-wider">Lead Fabricator</span>
                                <div className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                                  <div className="w-7 h-7 rounded-full bg-cyan-705/20 border border-cyan-500/20 flex items-center justify-center text-cyan-404 font-bold text-xs uppercase shrink-0">
                                    {(selectedOrder.assignedTechnicianName || 'U')[0]}
                                  </div>
                                  <div>
                                    <div className="font-bold text-slate-200 text-xs">{selectedOrder.assignedTechnicianName || 'Unassigned'}</div>
                                    <div className="text-[9px] text-slate-500 font-medium">Procurement & Fabrication</div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* LIVE TIMER COMPONENT FOR ACTIVE LAB TECHNICIAN */}
                            {selectedOrder.assignedTechnicianId === currentUser.id || currentUser.role === 'Super Admin' ? (
                              <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-850 rounded-xl p-4 space-y-3 shadow-lg">
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-cyan-405 text-[9.5px] uppercase tracking-wider flex items-center gap-1">
                                    <Timer className="w-3.5 h-3.5 animate-spin" />
                                    Active Curing stopwatch timer
                                  </span>
                                  <span className="text-[10px] bg-slate-850 px-2 py-0.5 rounded text-slate-400 uppercase font-bold font-mono">
                                    STAGE: {selectedOrder.status}
                                  </span>
                                </div>

                                <div className="flex justify-between items-center">
                                  <div className="font-mono text-base font-bold bg-slate-955 px-3 py-1.5 rounded-lg border border-slate-850 shadow-inner text-cyan-300">
                                    {Math.floor((selectedOrder.timerState?.totalElapsedMs || 0) / 3600000)}h :{' '}
                                    {Math.floor(((selectedOrder.timerState?.totalElapsedMs || 0) % 3600000) / 60000)}m :{' '}
                                    {Math.floor(((selectedOrder.timerState?.totalElapsedMs || 0) % 60000) / 1000)}s
                                  </div>

                                  <button
                                    onClick={() => toggleFabricationTimer(selectedOrder)}
                                    className={`px-3 py-1.5 text-[11px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition ${selectedOrder.timerState?.isRunning ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-700 hover:bg-emerald-600 text-white'}`}
                                  >
                                    {selectedOrder.timerState?.isRunning ? (
                                      <>
                                        <Pause className="w-3 h-3" />
                                        Pause Chrono
                                      </>
                                    ) : (
                                      <>
                                        <Play className="w-3 h-3" />
                                        Start Curing
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            ) : null}
                          </div>

                        </div>

                        {/* THE CHROME AI FORECAST MODULE SUMMARY WINDOW */}
                        <div className="bg-slate-950 border border-indigo-505/15 p-4 rounded-xl space-y-3 shadow-lg text-xs">
                          <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                            <span className="font-bold text-indigo-400 flex items-center gap-1 text-[10px] uppercase tracking-wider">
                              <Bot className="w-4 h-4 text-indigo-400" />
                              AI Delivery Forecast Predictions
                            </span>
                            <button
                              onClick={() => triggerOrderAIForecast(selectedOrder.id)}
                              disabled={aiPredicting}
                              className="text-[10px] font-bold text-indigo-400 hover:underline cursor-pointer"
                            >
                              {aiPredicting ? 'Querying Gemini...' : 'Analyze bottleneck risks'}
                            </button>
                          </div>

                          {aiPredictionResult ? (
                            <div className="space-y-2 text-xs leading-relaxed">
                              <div className="flex justify-between font-mono bg-slate-900 p-2 rounded border border-slate-850">
                                <span className="text-slate-400 font-semibold">Predicted Arrival:</span>
                                <span className="text-indigo-305 font-bold">{aiPredictionResult.predictedDeliveryDate}</span>
                              </div>
                              <div className="flex justify-between font-mono p-1">
                                <span className="text-slate-400 font-semibold">Delay Probability:</span>
                                <span className="text-rose-455 font-bold font-mono">{(aiPredictionResult.delayProbability * 100).toFixed(0)}%</span>
                              </div>
                              <div className="flex justify-between font-mono p-1">
                                <span className="text-slate-400 font-semibold">Delay Risk Severity:</span>
                                <span className={`font-bold ${aiPredictionResult.delayRiskLevel === 'High' ? 'text-rose-400' : 'text-emerald-400'}`}>{aiPredictionResult.delayRiskLevel}</span>
                              </div>
                              <div>
                                <span className="font-bold text-slate-450 block text-[9px] uppercase mb-0.5">Bottleneck Risk Context:</span>
                                <p className="text-slate-350 italic">&ldquo;{aiPredictionResult.delayReason}&rdquo;</p>
                              </div>
                              <div>
                                <span className="font-bold text-slate-450 block text-[9px] uppercase mb-1">Recommended expedited actions:</span>
                                <ul className="space-y-1">
                                  {aiPredictionResult.recommendedWorkflowSteps?.slice(0, 2).map((st: string, idx: number) => (
                                    <li key={idx} className="flex gap-1.5 items-start text-indigo-305 font-medium">
                                      <span>⚡</span>
                                      <span>{st}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ) : (
                            <div className="text-slate-500 italic text-[10px] text-center pt-2">
                              No predictive timeline cached. Select button to leverage Gemini and outline carbon-sheet cure schedules.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Block: Interactive 'Activity Trail' Sidebar (1 col on large screens) */}
                      <div className="lg:col-span-1 bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col h-[460px] lg:h-[510px]">
                        <div className="border-b border-slate-805 pb-2 mb-3 flex justify-between items-center">
                          <div className="flex items-center gap-1.5 animate-pulse">
                            <Activity className="w-4 h-4 text-cyan-404" />
                            <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px]">Activity Trail</span>
                          </div>
                          <span className="bg-slate-900 border border-slate-800/80 text-cyan-404 font-bold px-2 py-0.5 rounded text-[10px] font-mono">
                            {selectedOrder.productionLog?.length || 0} logs
                          </span>
                        </div>

                        {/* Interactive annotated scrollable trail */}
                        <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[290px] lg:max-h-[350px] scrollbar-thin scrollbar-thumb-slate-800">
                          {selectedOrder.productionLog && selectedOrder.productionLog.length > 0 ? (
                            selectedOrder.productionLog.slice().reverse().map((lg) => {
                              // Identify icon and colors based on action type
                              let iconObj = <Activity className="w-3 h-3 text-cyan-400" />;
                              let bgBadge = "bg-cyan-500/10 border-cyan-500/20 text-cyan-450";
                              let actionText = "Status Update";

                              if (lg.action === 'assigned') {
                                iconObj = <User className="w-3 h-3 text-amber-400" />;
                                bgBadge = "bg-amber-500/10 border-amber-500/20 text-amber-400";
                                actionText = "Assignment Change";
                              } else if (lg.action === 'note') {
                                iconObj = <FileText className="w-3 h-3 text-indigo-400" />;
                                bgBadge = "bg-indigo-500/10 border-indigo-500/20 text-indigo-400";
                                actionText = "Technician Note";
                              } else if (lg.action === 'started') {
                                iconObj = <Clock className="w-3 h-3 text-emerald-400" />;
                                bgBadge = "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
                                actionText = "Timer Triggered";
                              } else if (lg.action === 'paused') {
                                iconObj = <Clock className="w-3 h-3 text-rose-455" />;
                                bgBadge = "bg-rose-500/10 border-rose-500/20 text-rose-400";
                                actionText = "Process Event";
                              } else if (lg.action === 'completed') {
                                iconObj = <CheckCircle className="w-3 h-3 text-emerald-400" />;
                                bgBadge = "bg-emerald-500/10 border-emerald-500/20 text-emerald-300";
                                actionText = "Inspection Loged";
                              }

                              // Format Date & Time cleanly with year, month, day, hour, min, sec
                              const parsedDate = new Date(lg.timestamp);
                              const friendlyDateString = parsedDate.toLocaleDateString(undefined, { 
                                month: 'short', 
                                day: 'numeric' 
                              });
                              const friendlyTimeString = parsedDate.toLocaleTimeString(undefined, { 
                                hour: '2-digit', 
                                minute: '2-digit', 
                                second: '2-digit' 
                              });

                              return (
                                <div key={lg.id} className="group relative pl-5 pb-1 border-l border-slate-800 last:border-l-0">
                                  {/* Dot indicator with custom icon */}
                                  <div className={`absolute -left-[13px] top-0.5 w-6 h-6 rounded-full border flex items-center justify-center bg-slate-950 ${bgBadge.split(' ')[0]} ${bgBadge.split(' ')[1]} shadow-sm group-hover:scale-105 transition-transform`}>
                                    {iconObj}
                                  </div>

                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center gap-1">
                                      <span className={`text-[8.5px] font-extrabold uppercase tracking-wide border px-1 rounded-sm ${bgBadge}`}>
                                        {actionText}
                                      </span>
                                      <span className="text-[8.5px] font-mono text-slate-500 text-right shrink-0">
                                        {friendlyDateString} &bull; {friendlyTimeString}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-300 font-medium leading-normal bg-slate-900/60 p-2 rounded border border-slate-850 select-text">
                                      {lg.notes || 'Status synchronized.'}
                                    </p>
                                    <div className="text-[8.5px] font-mono text-slate-500 flex justify-between items-center px-0.5">
                                      <span>By: <b className="text-slate-400">{lg.technicianName}</b></span>
                                      <span className="uppercase text-[7.5px] tracking-wider text-slate-500 font-sans border-b border-dotted border-slate-705 pb-0.5">{lg.stage}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="text-slate-500 italic text-[11px] text-center pt-8">
                              No logs recorded for this order yet.
                            </div>
                          )}
                        </div>

                        {/* Interactive Note Entry Form */}
                        <div className="pt-3 border-t border-slate-805 mt-2 space-y-2">
                          <span className="text-[9.5px] font-bold text-slate-450 block uppercase tracking-wider">Add Activity Note</span>
                          <div className="flex gap-1.5">
                            <textarea
                              rows={2}
                              value={tempNoteText}
                              onChange={(e) => setTempNoteText(e.target.value)}
                              placeholder={`Type a technician note or assembly comment here...`}
                              className="flex-1 min-h-[42px] max-h-[42px] bg-slate-900 border border-slate-800 rounded-lg p-2 text-[11px] text-slate-200 placeholder-slate-500 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none resize-none"
                            />
                            <button
                              onClick={() => handleAddOrderNote(selectedOrder.id, tempNoteText)}
                              disabled={!tempNoteText.trim()}
                              className="px-3 bg-indigo-700 hover:bg-indigo-600 disabled:opacity-30 disabled:hover:bg-indigo-705 text-white font-bold rounded-lg text-xs transition cursor-pointer flex items-center justify-center shrink-0"
                              title="Post note to Activity Trail"
                            >
                              Post
                            </button>
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* Footer advanced controls */}
                    <div className="pt-3 border-t border-slate-800 flex justify-between">
                      <span className="text-slate-500 text-[10px] font-mono">Synced on Lagos Port 3000</span>
                      <div className="flex gap-2">
                        {selectedOrder.status !== 'Quality Check' && selectedOrder.status !== 'Ready for Shipment' && selectedOrder.status !== 'Delivered' && (
                          <button
                            onClick={() => handleOrderStatusSync(selectedOrder.id, 'Quality Check')}
                            className="px-4 py-2 bg-indigo-700 hover:bg-indigo-600 text-white font-bold rounded-lg text-xs cursor-pointer"
                          >
                            Advance to QA Inspection
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="px-4 py-2 bg-slate-805 hover:bg-slate-700 text-slate-300 font-bold rounded-lg text-xs"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 3: LAMINATION Timer TRACKING */}
          {activeTab === 'production' && (
            <div className="space-y-6 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
              <div className="border-b border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cyan-404" />
                  Active Lamination Timers cockpit
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Technicians: start stopwatch timers below when placing Carbon sheets into vacuum heating ovens to calculate precise cooling shrinkage rates.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.filter(o => o.status !== 'Delivered').map((order) => {
                  const running = order.timerState?.isRunning;
                  return (
                    <div key={order.id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 hover:border-slate-800 transition space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="text-[10px] font-bold text-slate-550 font-mono">{order.orderNumber}</div>
                          <div className="font-bold text-slate-200 text-sm">{order.patientName}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-[10px] font-bold font-mono text-cyan-404 uppercase">
                          {order.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded select-text">
                        <b>Specification:</b> {order.prescriptionDetails.slice(0, 95)}...
                      </div>

                      <div className="flex justify-between items-center bg-slate-900/40 p-2 rounded-lg border border-slate-850 font-mono">
                        <div>
                          <span className="text-[9px] text-slate-500 block uppercase">Accumulated Action clock</span>
                          <span className="text-slate-105 font-bold">
                            {Math.floor((order.timerState?.totalElapsedMs || 0) / 3600000)}h :{' '}
                            {Math.floor(((order.timerState?.totalElapsedMs || 0) % 3600000) / 60000)}m :{' '}
                            {Math.floor(((order.timerState?.totalElapsedMs || 0) % 60000) / 1000)}s
                          </span>
                        </div>

                        <button
                          onClick={() => toggleFabricationTimer(order)}
                          className={`px-3.5 py-1.5 font-bold rounded-lg cursor-pointer flex items-center gap-1.5 ${running ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-700 hover:bg-emerald-600 text-white'}`}
                        >
                          {running ? (
                            <>
                              <Pause className="w-3 h-3" />
                              Pause Timer
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 animate-pulse" />
                              Start Timer
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: INVENTORY CONTROL (MODULAR COMPONENT) */}
          {activeTab === 'inventory' && (
            <InventoryManagement
              inventory={inventory}
              purchaseOrders={purchaseOrders}
              suppliers={suppliers}
              onCreatePO={handleDraftPurchaseOrder}
              onReceivePO={handleReceivePOStocking}
              role={currentUser.role}
            />
          )}

          {/* TAB 5: QUALITY CONTROL (MODULAR COMPONENT) */}
          {activeTab === 'quality' && (
            <QualityControl
              orders={orders}
              qualityChecks={qualityChecks}
              onSubmitQC={handleSubmitQCOutcome}
              role={currentUser.role}
            />
          )}

          {/* TAB 6: SHIPPING LOGISTICS */}
          {activeTab === 'shipping' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg border-b-4 border-b-cyan-550">
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-cyan-404" />
                  GIG Logistics (GIGL) Shipment Dispatches
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Organize domestic logistics handovers. Ready-packed client listings automatically sync custom diagnostic reports ahead of road transport dispatches.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 text-xs">
                {/* INCOMING ACTIVE ROAD SHIPMENTS */}
                <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
                  <span className="font-bold text-slate-350 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-cyan-400" />
                    Active Road Dispatches Log
                  </span>

                  <div className="divide-y divide-slate-800">
                    {shipments.map((sh) => {
                      const isReady = sh.status === 'Ready';
                      const isPacked = sh.status === 'Packed';
                      const isShipped = sh.status === 'Shipped';
                      const isDelivered = sh.status === 'Delivered';

                      return (
                        <div key={sh.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                          <div className="flex justify-between items-center flex-wrap gap-2">
                            <div>
                              <div className="font-bold text-sm text-slate-150">{sh.orderNumber}</div>
                              <div className="text-[10px] text-slate-500 font-mono">ID: {sh.id} | Courier: {sh.courier}</div>
                            </div>
                            
                            {/* Tracking stage badge */}
                            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-950 text-cyan-404 border border-cyan-500/25">
                              {sh.status}
                            </span>
                          </div>

                          <div className="bg-slate-950 p-2.5 rounded border border-slate-850">
                            <span className="font-bold text-slate-500 text-[10px] block uppercase mb-1">Items in crate</span>
                            <ul className="list-disc pl-4 space-y-0.5 text-slate-350">
                              {sh.packingList.map((pi, idx) => (
                                <li key={idx}>{pi}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                            <span>WAYBILL ID: {sh.trackingNumber}</span>
                            <span>Target: Lagos, NG</span>
                          </div>

                          {/* Logistics Progress action controls */}
                          {currentUser.role !== 'Clinic Portal' && currentUser.role !== 'Technician' && (
                            <div className="flex gap-2">
                              {isReady && (
                                <button
                                  onClick={() => handleShipmentProgress(sh.id, 'Packed')}
                                  className="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-600 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Pack & Tape Crate
                                </button>
                              )}
                              {isPacked && (
                                <button
                                  onClick={() => handleShipmentProgress(sh.id, 'Shipped')}
                                  className="px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Hand to Courier Truck
                                </button>
                              )}
                              {isShipped && (
                                <button
                                  onClick={() => handleShipmentProgress(sh.id, 'Delivered')}
                                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg cursor-pointer"
                                >
                                  Finalize Handover (Acknowledge)
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SIDEBAR: LABEL & PACK SHEET PREVIEWS */}
                <div className="bg-slate-900 border border-slate-805 rounded-xl p-5 shadow-lg space-y-4">
                  <span className="font-bold text-slate-350 flex items-center gap-1.5 uppercase tracking-widest text-[11px]">
                    <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                    Print labels & waybills
                  </span>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-4 text-center select-text">
                    <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-dashed border-slate-800 flex items-center justify-center mx-auto text-slate-500 text-xl font-bold font-mono">
                      ✉
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-300">Clinician Custom Waybill PDF</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Automatic packing list and custom courier barcodes compiled.</p>
                    </div>

                    <button
                      onClick={() => alert('Accessing local thermal label printer... Printed 4x6 packing document successfully.')}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 font-bold rounded-lg text-slate-300 text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Label Barcode
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: AI SMART HUB COMPONENT */}
          {activeTab === 'ai' && (
            <AISmartHub
              orders={orders}
              inventory={inventory}
              role={currentUser.role}
            />
          )}

        </main>
      </div>

      {/* FOOTER METADATA */}
      <footer className="bg-slate-900 border-t border-slate-800 shrink-0 py-4 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-[10px] text-slate-500 font-medium">
          <p>© 2026 OrthoFlow ERP - Clinical P&O Fabrication Node. Synced Cloud: Active on Lagos Port 3000</p>
        </div>
      </footer>

    </div>
  );
}
