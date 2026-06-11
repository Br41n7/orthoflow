import React, { useState } from 'react';
import { Bot, RefreshCw, AlertCircle, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';
import { Order, InventoryItem } from '../types.js';

interface AIProps {
  orders: Order[];
  inventory: InventoryItem[];
  role: string;
}

export function AISmartHub({ orders, inventory, role }: AIProps) {
  // States of three AI utilities
  
  // 1. Defect Risk predictor state
  const [deviceSpec, setDeviceSpec] = useState('Trans-tibial carbon fiber socket prosthesis, silicone gel suspension, quick lock ankle.');
  const [deviceType, setDeviceType] = useState('Prosthesis');
  const [defectRiskLoading, setDefectRiskLoading] = useState(false);
  const [defectRiskResult, setDefectRiskResult] = useState<{
    failureRiskPercentage: number;
    specificLaminateAdvice: string;
    primaryInspectionFocus: string;
  } | null>(null);

  // 2. Pre-fabrication Cost predictive pricing state
  const [pricingBrief, setPricingBrief] = useState('Bilateral child AFO thermoplastic braces, rear entry calf padded strap.');
  const [pricingType, setPricingType] = useState('Orthosis');
  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingResult, setPricingResult] = useState<any | null>(null);

  // 3. Workflow optimization state (already aggregated)
  const [optimizations, setOptimizations] = useState<string[]>([
    '⚡ **Load Balancing Required**: Technician Kabiru Yusuf is overallocated on 2 complex high-priority Prosthetic laminations. Temporarily reassign incoming Orthotic cases to Blessing Okon.',
    '📦 **Expedite Purchase Order PO-2026-002**: Silicone Cushion Liners are below trigger threshold (only 4 units left). Touch base with Ottobock South Africa.',
    '🌐 **Digital Workflow Advantage**: For Syme cases with 3D Scans, skip manual Plaster casting completely. Direct fabrication teams to 3D mill/print to shave 4.5 hours off curing time.',
    '🔧 **Oven & Vacuum Station Scheduler**: High carbon lamination schedules may bottleneck thermoforming. Stagger curing operations starting at 8:00 AM daily.'
  ]);
  const [optLoading, setOptLoading] = useState(false);

  // Trigger Defect Predict
  const triggerDefectPrediction = async () => {
    setDefectRiskLoading(true);
    try {
      const res = await fetch('/api/ai/defect-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prescriptionDetails: deviceSpec, deviceType })
      });
      const data = await res.json();
      setDefectRiskResult(data);
    } catch (e) {
      console.error(e);
    }
    setDefectRiskLoading(false);
  };

  // Trigger Price Prediction
  const triggerPricePrediction = async () => {
    setPricingLoading(true);
    try {
      const res = await fetch('/api/ai/cost-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceType: pricingType, specification: pricingBrief })
      });
      const data = await res.json();
      setPricingResult(data);
    } catch (e) {
      console.error(e);
    }
    setPricingLoading(false);
  };

  // Trigger Factory Optimization Recommendation
  const triggerWorkflowOptimizer = async () => {
    setOptLoading(true);
    try {
      const res = await fetch('/api/ai/optimize-workflow');
      const data = await res.json();
      if (data.recommendations) {
        setOptimizations(data.recommendations);
      }
    } catch (e) {
      console.error(e);
    }
    setOptLoading(false);
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION HEADERBANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 p-5 rounded-2xl flex flex-col md:flex-row items-center gap-4 shadow-xl">
        <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/25 shrink-0">
          <Bot className="w-8 h-8 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            OrthoFlow Smart AI Hub
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/35">
              Live Gemini-3.5-Flash Node
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Real-time neural algorithms analyze laminating tensions, inventory bottlenecks, curing times, and prosthetic dimensions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* UTILITY 1: DEFECT & STRESS PREDICTOR */}
        <div className="bg-slate-900 border border-slate-805 rounded-xl p-5 shadow-lg space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-450" />
            AI Prescription Defect & Delamination Screener
          </h3>
          <p className="text-xs text-slate-400">
            Screen custom brace prescription texts and scans to pre-evaluate anatomical high-stress joint locations prone to fatigue failure.
          </p>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={`py-1.5 px-3 text-xs font-semibold rounded-md border text-center cursor-pointer ${deviceType === 'Prosthesis' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
                onClick={() => setDeviceType('Prosthesis')}
              >
                Prosthesis Lower Limb
              </button>
              <button
                type="button"
                className={`py-1.5 px-3 text-xs font-semibold rounded-md border text-center cursor-pointer ${deviceType === 'Orthosis' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
                onClick={() => setDeviceType('Orthosis')}
              >
                Orthosis / Spinal Brace
              </button>
            </div>

            <textarea
              value={deviceSpec}
              onChange={(e) => setDeviceSpec(e.target.value)}
              placeholder="Detail specific patient activity descriptors, anatomical dimensions, carbon weave layouts or joint locks..."
              className="w-full h-20 p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />

            <button
              onClick={triggerDefectPrediction}
              disabled={defectRiskLoading}
              className="w-full py-2 bg-indigo-700 hover:bg-indigo-600 font-bold text-white rounded-lg text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {defectRiskLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Generating Stress Diagnostic...
                </>
              ) : (
                'Predict Structural Defect & Strain Risk'
              )}
            </button>

            {/* Result Area */}
            {defectRiskResult && (
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <span className="font-bold text-amber-400">STRUCTURAL RISK SUMMARY</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">Predicted Fatigue Probability:</span>
                    <span className="font-mono font-bold text-sm text-rose-450">{defectRiskResult.failureRiskPercentage}%</span>
                  </div>
                </div>

                <div className="space-y-2 leading-relaxed">
                  <div>
                    <span className="font-bold text-slate-400 block mb-0.5 uppercase text-[9px]">Laminate Reinforcement Layout:</span>
                    <p className="text-slate-300 font-medium">{defectRiskResult.specificLaminateAdvice}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-400 block mb-0.5 uppercase text-[9px]">Inspector Focus Directive:</span>
                    <p className="text-slate-300 font-medium">{defectRiskResult.primaryInspectionFocus}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* UTILITY 2: PRE-FABRICATION COST ESTIMATOR */}
        <div className="bg-slate-900 border border-slate-805 rounded-xl p-5 shadow-lg space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            AI Cost Prediction & Clinic Quote Estimator
          </h3>
          <p className="text-xs text-slate-400">
            Formulate high-precision cost recommendations prior to plaster molding, modeling materials cost, technician hours and overhead machine charges.
          </p>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={`py-1.5 px-3 text-xs font-semibold rounded-md border text-center cursor-pointer ${pricingType === 'Prosthesis' ? 'bg-cyan-500/20 text-cyan-305 border-cyan-500/30' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
                onClick={() => setPricingType('Prosthesis')}
              >
                Prosthesis Device
              </button>
              <button
                type="button"
                className={`py-1.5 px-3 text-xs font-semibold rounded-md border text-center cursor-pointer ${pricingType === 'Orthosis' ? 'bg-cyan-500/20 text-cyan-305 border-cyan-500/30' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
                onClick={() => setPricingType('Orthosis')}
              >
                Orthosis Device
              </button>
            </div>

            <textarea
              value={pricingBrief}
              onChange={(e) => setPricingBrief(e.target.value)}
              placeholder="Outline raw component needs: carbon sheets, specific joints, liners..."
              className="w-full h-20 p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />

            <button
              onClick={triggerPricePrediction}
              disabled={pricingLoading}
              className="w-full py-2 bg-cyan-700 hover:bg-cyan-600 font-bold text-white rounded-lg text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {pricingLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Running Smart Estimate...
                </>
              ) : (
                'Generate Financial Breakdown Model'
              )}
            </button>

            {pricingResult && (
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3.5 text-xs">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <span className="font-bold text-cyan-400">FINANCIAL ESTIMATION</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">Recommended Margin:</span>
                    <span className="font-mono font-bold text-sm text-emerald-400">{pricingResult.profitMargin}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
                  <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">Materials</span>
                    <span className="text-xs text-slate-100 font-bold">₦{(pricingResult.materialCost || 0).toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">Labor</span>
                    <span className="text-xs text-slate-100 font-bold">₦{(pricingResult.laborCost || 0).toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">Overhead</span>
                    <span className="text-xs text-slate-100 font-bold">₦{(pricingResult.overheadCost || 0).toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-850 p-2 rounded text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">Sales Quote</span>
                    <span className="text-xs text-emerald-400 font-bold">₦{(pricingResult.proposedPrice || 0).toLocaleString()}</span>
                  </div>
                </div>

                {pricingResult.breakdown?.materials && pricingResult.breakdown.materials.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-slate-400 uppercase text-[9px]">Predicted Materials Breakdown:</span>
                    <ul className="divide-y divide-slate-900 text-[10px]">
                      {pricingResult.breakdown.materials.map((m: any, idx: number) => (
                        <li key={idx} className="py-1 flex justify-between">
                          <span className="text-slate-300">{m.name} (QTY: {m.quantity})</span>
                          <span className="text-slate-400 font-mono">₦{m.total.toLocaleString()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM CONTAINER: AI BOTTLENECK WORKFLOW OPTIMIZATION ADVISOR */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-805 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-205 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Dynamic Factory Workflow Optimization Advisories
            </h3>
            <button
              onClick={triggerWorkflowOptimizer}
              disabled={optLoading}
              className="text-xs px-3 py-1.5 bg-slate-950 border border-slate-800 text-slate-300 hover:text-indigo-400 hover:border-indigo-500 rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${optLoading ? 'animate-spin' : ''}`} />
              Run Bottleneck Advisor
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {optimizations.map((recommendation, idx) => {
              // Parse out bold tags if exist
              const cleanText = recommendation.replace(/\*\*/g, '');
              return (
                <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-850 hover:border-slate-800 transition flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 shrink-0 flex items-center justify-center font-bold text-[10px]">
                    {idx + 1}
                  </div>
                  <p className="text-slate-300 leading-relaxed font-medium">
                    {cleanText}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
