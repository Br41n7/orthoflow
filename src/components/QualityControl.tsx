import React, { useState } from 'react';
import { QualityCheck, Order } from '../types.js';
import { CheckSquare, AlertCircle, CheckCircle, Smartphone, Camera, RefreshCw } from 'lucide-react';

interface QCProps {
  orders: Order[];
  qualityChecks: QualityCheck[];
  onSubmitQC: (qc: any) => void;
  role: string;
}

export function QualityControl({ orders, qualityChecks, onSubmitQC, role }: QCProps) {
  // Filters or selected order for QC
  const [selectedOrderId, setSelectedOrderId] = useState('');
  
  // Checklist states
  const [checklist, setChecklist] = useState({
    measurementsVerification: false,
    alignmentCheck: false,
    structuralIntegrity: false,
    finishQuality: false,
    functionalTesting: false
  });
  const [notes, setNotes] = useState('');
  const [passed, setPassed] = useState(true);
  const [reworkRequiredStatus, setReworkRequiredStatus] = useState<'Assessment' | 'Design' | 'Fabrication' | 'Assembly'>('Fabrication');

  // Find orders eligible for QC (In status Quality Check)
  const qcEligibleOrders = orders.filter(o => o.status === 'Quality Check');

  const handleCheckboxChange = (name: keyof typeof checklist) => {
    const updated = { ...checklist, [name]: !checklist[name] };
    setChecklist(updated);
    
    // Automatically flag "passed" as true only if ALL check boxes are checked!
    const allChecked = Object.values(updated).every(val => val === true);
    setPassed(allChecked);
  };

  const handleQCSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) return;
    const order = orders.find(o => o.id === selectedOrderId);
    if (!order) return;

    onSubmitQC({
      orderId: selectedOrderId,
      orderNumber: order.orderNumber,
      passed,
      checklist,
      notes,
      reworkRequiredStatus: passed ? undefined : reworkRequiredStatus,
      // Default placeholder clinic upload photo
      photos: ['https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=200&auto=format&fit=crop']
    });

    // Reset Form
    setSelectedOrderId('');
    setChecklist({
      measurementsVerification: false,
      alignmentCheck: false,
      structuralIntegrity: false,
      finishQuality: false,
      functionalTesting: false
    });
    setNotes('');
    setPassed(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* COLUMN 1: NEW INSPECTION SUBMISSION CARD */}
      <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <CheckSquare className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-205">Register QC Log Criteria</h3>
        </div>

        {role === 'Clinic Portal' || role === 'Technician' || role === 'Inventory Officer' || role === 'Shipping Officer' ? (
          <div className="text-xs text-slate-400 bg-slate-950 p-4 rounded-lg border border-slate-805 leading-relaxed">
            🔓 View Privilege Only. Submitting a manufacturing QC certification requires <b>Quality Inspector</b> or <b>Super Admin</b> credentials.
          </div>
        ) : qcEligibleOrders.length === 0 ? (
          <div className="text-xs text-slate-400 text-center py-8">
            🌿 Zero devices are currently queued for inspection. Orders must transition to <b>Quality Check</b> first!
          </div>
        ) : (
          <form onSubmit={handleQCSubmit} className="space-y-4 text-xs select-none">
            
            {/* Select Order */}
            <div>
              <label className="block font-semibold text-slate-450 uppercase mb-1.5">Select Device For Audit</label>
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-805 rounded-lg text-slate-100 font-semibold focus:outline-none focus:border-cyan-500"
                required
              >
                <option value="">-- Choose Actively Queued Device --</option>
                {qcEligibleOrders.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.orderNumber} - {o.patientName} ({o.deviceType})
                  </option>
                ))}
              </select>
            </div>

            {selectedOrderId && (
              <div className="space-y-4 pt-2">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Verification Checklist</span>
                  
                  {/* Item 1 */}
                  <label className="flex items-center gap-3 py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.measurementsVerification}
                      onChange={() => handleCheckboxChange('measurementsVerification')}
                      className="rounded border-slate-800 p-2 text-emerald-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-slate-300 font-medium">Measurements Verification (Tolerance &lt; 2mm)</span>
                  </label>

                  {/* Item 2 */}
                  <label className="flex items-center gap-3 py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.alignmentCheck}
                      onChange={() => handleCheckboxChange('alignmentCheck')}
                      className="rounded border-slate-800 p-2 text-emerald-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-slate-300 font-medium">Alignment Check (Clinically Verified Angle)</span>
                  </label>

                  {/* Item 3 */}
                  <label className="flex items-center gap-3 py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.structuralIntegrity}
                      onChange={() => handleCheckboxChange('structuralIntegrity')}
                      className="rounded border-slate-800 p-2 text-emerald-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-slate-300 font-medium">Structural Integrity (Load Wetting Cert)</span>
                  </label>

                  {/* Item 4 */}
                  <label className="flex items-center gap-3 py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.finishQuality}
                      onChange={() => handleCheckboxChange('finishQuality')}
                      className="rounded border-slate-800 p-2 text-emerald-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-slate-300 font-medium">Finish Quality (No sharp edges / blisters)</span>
                  </label>

                  {/* Item 5 */}
                  <label className="flex items-center gap-3 py-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist.functionalTesting}
                      onChange={() => handleCheckboxChange('functionalTesting')}
                      className="rounded border-slate-800 p-2 text-emerald-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-slate-300 font-medium">Functional Testing (Mechanical Joint Lock)</span>
                  </label>
                </div>

                {/* PASS / FAIL OUTCOME RADIO */}
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                  <div className="font-bold text-slate-400 uppercase text-[10px]">Audit Certification Status</div>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer font-bold">
                      <input
                        type="radio"
                        checked={passed === true}
                        onChange={() => setPassed(true)}
                        className="text-emerald-505 focus:ring-0 w-4 h-4"
                      />
                      <span className="text-emerald-400">PASSED (Ready for Client)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-bold">
                      <input
                        type="radio"
                        checked={passed === false}
                        onChange={() => setPassed(false)}
                        className="text-rose-505 focus:ring-0 w-4 h-4"
                      />
                      <span className="text-rose-400">FAILED (Defect detected)</span>
                    </label>
                  </div>
                </div>

                {/* If Failed -> Select rework destination */}
                {!passed && (
                  <div className="bg-rose-950/20 border border-rose-900/30 p-3 rounded-lg space-y-2">
                    <label className="block text-slate-400 font-bold text-[10px] uppercase">Rework Route Destination</label>
                    <select
                      value={reworkRequiredStatus}
                      onChange={(e: any) => setReworkRequiredStatus(e.target.value)}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-850 rounded-md text-rose-300 focus:outline-none"
                    >
                      <option value="Fabrication">Fabrication (Re-lamination / Mold thermoform)</option>
                      <option value="Assessment">Assessment (Repose joint parameters)</option>
                      <option value="Design">Design (Redo CAD 3D Alignment)</option>
                      <option value="Assembly">Assembly (Reset straps / joint lock hardware)</option>
                    </select>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block font-semibold text-slate-450 uppercase mb-1">Inspector Notes</label>
                  <textarea
                    placeholder="Enter audit micro-findings, structural anomalies, alignment variances, etc."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-16 p-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none"
                  />
                </div>

                {/* Photo Simulation */}
                <div className="flex items-center gap-3 text-slate-500 border border-slate-850 bg-slate-950 p-2.5 rounded-lg border-dashed">
                  <Camera className="w-5 h-5 text-slate-400" />
                  <span>Attach Verification Photo (Automatic placeholder appended)</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-cyan-700 hover:bg-cyan-600 transition text-white font-bold rounded-lg cursor-pointer"
                >
                  Submit Final Report
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {/* COLUMN 2 & 3: COMPLETED INSPECTIONS LOG & AUDIT LOG */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-slate-900 border border-slate-805 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyan-400" />
            Historic QA Logs Feed ({qualityChecks.length})
          </h3>
          <div className="divide-y divide-slate-800">
            {qualityChecks.map((qc) => {
              const checkedKeys = Object.keys(qc.checklist).filter(key => qc.checklist[key as keyof typeof qc.checklist]);
              const uncheckedKeys = Object.keys(qc.checklist).filter(key => !qc.checklist[key as keyof typeof qc.checklist]);

              return (
                <div key={qc.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row gap-4 items-start">
                  {/* Photo Thumbnail */}
                  {qc.photos && qc.photos.length > 0 && (
                    <img
                      src={qc.photos[0]}
                      alt="QC diagnostic check"
                      className="w-20 h-20 object-cover rounded-lg bg-slate-950 p-0.5 border border-slate-800"
                    />
                  )}
                  {/* Audit description */}
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2 justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200 text-sm">{qc.orderNumber}</span>
                        <span className="text-slate-500">|</span>
                        <span className="text-slate-400 font-semibold font-mono">ID: {qc.id}</span>
                      </div>
                      <span className={`flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full border ${qc.passed ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' : 'bg-rose-500/10 text-rose-450 border-rose-500/10 animate-pulse'}`}>
                        {qc.passed ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            APPROVED
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5" />
                            REWORK REQUIRED ({qc.reworkRequiredStatus})
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-slate-350 italic bg-slate-950 p-2 rounded border border-slate-850 font-medium">
                      &ldquo;{qc.notes || 'No detailed audit comments compiled.'}&rdquo;
                    </p>

                    <div className="text-[10px] text-slate-500 flex justify-between">
                      <span>Auditor: <b className="text-slate-400">{qc.inspectorName}</b></span>
                      <span>Verified: {new Date(qc.createdAt).toLocaleDateString()}</span>
                    </div>

                    {/* Detailed checklist metrics */}
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {checkedKeys.map(key => (
                        <span key={key} className="text-[9px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-1.5 py-0.5 rounded">
                          ✓ {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                      ))}
                      {uncheckedKeys.map(key => (
                        <span key={key} className="text-[9px] font-bold text-rose-400 bg-rose-500/5 border border-rose-500/10 px-1.5 py-0.5 rounded">
                          ✗ {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
