import React, { useState } from 'react';
import { InventoryItem, PurchaseOrder, Supplier } from '../types.js';
import { Package, Plus, Search, RefreshCw, AlertTriangle, Check, ArrowRight } from 'lucide-react';

interface InventoryProps {
  inventory: InventoryItem[];
  purchaseOrders: PurchaseOrder[];
  suppliers: Supplier[];
  onCreatePO: (po: any) => void;
  onReceivePO: (poId: string) => void;
  role: string;
}

export function InventoryManagement({
  inventory,
  purchaseOrders,
  suppliers,
  onCreatePO,
  onReceivePO,
  role
}: InventoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [barcodeSearch, setBarcodeSearch] = useState('');
  
  // New PO drafting state
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [poItems, setPoItems] = useState<{ itemId: string; quantity: number }[]>([]);
  const [draftingPO, setDraftingPO] = useState(false);

  // Supplier selections find helper
  const availableItemsForSupplier = inventory.filter(item => item.supplierId === selectedSupplierId);

  // Filtered Inventory
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.barcode.includes(searchTerm) ||
                          item.qrCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeSearch) return;
    setSearchTerm(barcodeSearch);
    setBarcodeSearch('');
  };

  const handleCreateDraftPO = () => {
    if (!selectedSupplierId) return;
    const selectedSupplier = suppliers.find(s => s.id === selectedSupplierId);
    if (!selectedSupplier) return;

    const finalItems = poItems
      .filter(p => p.quantity > 0)
      .map(p => {
        const item = inventory.find(i => i.id === p.itemId);
        return {
          itemId: p.itemId,
          itemName: item ? item.name : 'Unknown Material',
          quantity: p.quantity,
          costPerUnit: item ? item.costPerUnit : 1000
        };
      });

    if (finalItems.length === 0) return;

    const totalAmount = finalItems.reduce((acc, current) => acc + (current.costPerUnit * current.quantity), 0);

    onCreatePO({
      supplierId: selectedSupplierId,
      supplierName: selectedSupplier.name,
      items: finalItems,
      totalAmount,
      expectedDelivery: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]
    });

    // Reset Drafting state
    setPoItems([]);
    setSelectedSupplierId('');
    setDraftingPO(false);
  };

  const addPOItemRow = () => {
    if (availableItemsForSupplier.length > 0) {
      setPoItems([...poItems, { itemId: availableItemsForSupplier[0].id, quantity: 1 }]);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER CONTROLS */}
      <div className="flex flex-col lg:flex-row justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div id="material-scanners" className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search components or barcode..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-64 text-sm"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Categories</option>
            <option value="Carbon Fiber">Carbon Fiber</option>
            <option value="Resins">Resins</option>
            <option value="Plastics">Plastics</option>
            <option value="Liners">Liners</option>
            <option value="Joints">Joints</option>
            <option value="Pylons">Pylons</option>
            <option value="Adapters">Adapters</option>
            <option value="Screws">Screws</option>
            <option value="Consumables">Consumables</option>
          </select>
        </div>

        {/* QR & Barcode quick search */}
        <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Simulate Mobile Barcode Scan ID..."
            value={barcodeSearch}
            onChange={(e) => setBarcodeSearch(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 hover:text-cyan-400 transition text-xs font-semibold rounded-lg text-slate-300"
          >
            Scan Check
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* INVENTORY STOCK TABLE */}
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-805 rounded-xl overflow-hidden shadow-md">
            <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Package className="w-4 h-4 text-cyan-400" />
                Raw Materials Stock Levels
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Showing {filteredInventory.length} components
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="px-5 py-3">Material & Code</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Stock Level</th>
                    <th className="px-5 py-3">Unit Cost</th>
                    <th className="px-5 py-3 text-right">Reorder Threshold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {filteredInventory.map((item) => {
                    const isLow = item.stockLevel <= item.minStockLevel;
                    const stockPercentage = Math.min(100, (item.stockLevel / (item.minStockLevel * 2.5)) * 100);

                    return (
                      <tr key={item.id} className="hover:bg-slate-800/40 transition">
                        <td className="px-5 py-3.5">
                          <div>
                            <div className="font-semibold text-slate-200">{item.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                              UPC: {item.barcode} | QR: {item.qrCode}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 hidden sm:table-cell">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-850 text-slate-400 font-medium border border-slate-800">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`font-mono font-bold ${isLow ? 'text-rose-450' : 'text-slate-200'}`}>
                                {item.stockLevel}
                              </span>
                              <span className="text-xs text-slate-400">{item.unit}</span>
                              {isLow && (
                                <span className="flex items-center gap-0.5 text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/10 animate-pulse">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  LOW STK
                                </span>
                              )}
                            </div>
                            <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isLow ? 'bg-rose-500' : 'bg-cyan-505'}`}
                                style={{ width: `${stockPercentage}%`, backgroundColor: isLow ? '#ef4444' : '#06b6d4' }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-slate-300 font-medium">
                          ₦{item.costPerUnit.toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 text-right text-xs">
                          <div className="font-mono text-slate-400 font-medium">Alert Level: {item.minStockLevel} {item.unit}</div>
                          {role !== 'Clinic Portal' && role !== 'Technician' && isLow && (
                            <button
                              onClick={() => {
                                setDraftingPO(true);
                                setSelectedSupplierId(item.supplierId);
                                setPoItems([{ itemId: item.id, quantity: item.minStockLevel * 2 }]);
                              }}
                              className="mt-1 text-[10px] font-bold text-cyan-400 hover:underline cursor-pointer"
                            >
                              Draft Urgent PO
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* PURCHASE ORDER & PROCUREMENT CONTROLLER */}
        <div className="space-y-6">
          {/* DRAFT PO AREA */}
          {role !== 'Clinic Portal' && role !== 'Technician' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
              <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                Draft Purchase Order (Procurement)
              </h3>

              {!draftingPO ? (
                <button
                  onClick={() => setDraftingPO(true)}
                  className="w-full py-2.5 border-2 border-dashed border-slate-800 text-slate-405 hover:text-cyan-400 hover:border-cyan-500 transition text-xs font-semibold rounded-lg flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Initiate New PO
                </button>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Select Supplier</label>
                    <select
                      value={selectedSupplierId}
                      onChange={(e) => {
                        setSelectedSupplierId(e.target.value);
                        setPoItems([]);
                      }}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">-- Choose Supplier --</option>
                      {suppliers.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  {selectedSupplierId && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-semibold text-slate-400 uppercase">PO Items</label>
                        <button
                          onClick={addPOItemRow}
                          className="text-[10px] font-bold text-cyan-400 hover:underline"
                        >
                          + Add Item Row
                        </button>
                      </div>

                      {poItems.map((poRow, idx) => (
                        <div key={idx} className="flex gap-2">
                          <select
                            value={poRow.itemId}
                            onChange={(e) => {
                              const updated = [...poItems];
                              updated[idx].itemId = e.target.value;
                              setPoItems(updated);
                            }}
                            className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs"
                          >
                            {availableItemsForSupplier.map(i => (
                              <option key={i.id} value={i.id}>{i.name}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Qty"
                            value={poRow.quantity}
                            onChange={(e) => {
                              const updated = [...poItems];
                              updated[idx].quantity = Number(e.target.value);
                              setPoItems(updated);
                            }}
                            className="w-16 px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs font-mono text-center"
                            min="1"
                          />
                        </div>
                      ))}

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => setDraftingPO(false)}
                          className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleCreateDraftPO}
                          className="flex-1 py-2 bg-cyan-700 hover:bg-cyan-600 text-white font-semibold rounded-lg text-xs"
                        >
                          Submit Order
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* PO LOG / RECENT ORDERS STATUS */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              Procurement & Reorders Log
            </h3>
            <div className="space-y-3">
              {purchaseOrders.map((po) => {
                const isPending = po.status === 'Ordered';
                return (
                  <div key={po.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="text-xs font-bold text-slate-350">{po.poNumber}</div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isPending ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'}`}>
                        {po.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate font-semibold">{po.supplierName}</div>
                    <div className="text-[11px] text-slate-500 shrink-0 flex justify-between font-mono">
                      <span>Total: ₦{po.totalAmount.toLocaleString()}</span>
                      <span>Delivery: {po.expectedDelivery}</span>
                    </div>

                    {isPending && role !== 'Clinic Portal' && role !== 'Technician' && (
                      <button
                        onClick={() => onReceivePO(po.id)}
                        className="w-full mt-1 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Acknowledge Delivery (Receipt)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
