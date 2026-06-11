import React from 'react';

interface ChartProps {
  data: {
    monthlyRevenue: number;
    avgProductionTimeHours: number;
    defectRatePercentage: number;
    productionStagesDistribution: { stage: string; count: number }[];
    defectRateHistory: { month: string; rate: number }[];
    technicianWorkloads: { technicianName: string; activeCount: number; efficiency: number }[];
    profitMarginsByDevice: { type: string; margin: number }[];
  } | null;
}

export function DashboardCharts({ data }: ChartProps) {
  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <p>Loading analytics visualizations...</p>
      </div>
    );
  }

  // Calculate coordinates for Defect Rate SVG Line Chart
  const svgWidth = 500;
  const svgHeight = 150;
  const history = data.defectRateHistory || [];
  const maxRate = Math.max(...history.map(h => h.rate), 10);
  const points = history.map((h, i) => {
    const x = (i / (history.length - 1)) * (svgWidth - 60) + 30;
    const y = svgHeight - (h.rate / maxRate) * (svgHeight - 40) - 20;
    return { x, y, month: h.month, rate: h.rate };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${svgHeight - 20} L ${points[0].x} ${svgHeight - 20} Z`
    : '';

  // Calculate coordinates for Production Stage Distribution Donut
  const stages = data.productionStagesDistribution || [];
  const totalStagesCount = stages.reduce((sum, s) => sum + s.count, 0) || 1;
  let accumulatedAngle = 0;
  const donutCenter = 100;
  const donutRadius = 60;

  const donutSlices = stages.map((s, idx) => {
    const percentage = s.count / totalStagesCount;
    const angle = percentage * 360;
    const startAngle = accumulatedAngle;
    accumulatedAngle += angle;

    // Convert degrees to radians
    const radStart = ((startAngle - 90) * Math.PI) / 180;
    const radEnd = (((startAngle + angle) - 90) * Math.PI) / 180;

    const x1 = donutCenter + donutRadius * Math.cos(radStart);
    const y1 = donutCenter + donutRadius * Math.sin(radStart);
    const x2 = donutCenter + donutRadius * Math.cos(radEnd);
    const y2 = donutCenter + donutRadius * Math.sin(radEnd);

    const largeArcFlag = angle > 180 ? 1 : 0;
    const pathData = `
      M ${donutCenter} ${donutCenter}
      L ${x1} ${y1}
      A ${donutRadius} ${donutRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}
      Z
    `;

    // Modern color array
    const colors = [
      '#06b6d4', // Cyan (New)
      '#6366f1', // Indigo (Assessment)
      '#3b82f6', // Blue (Design)
      '#ec4899', // Pink (Fabrication)
      '#f59e0b', // Amber (Assembly)
      '#10b981', // Emerald (Quality Check)
      '#84cc16', // Lime (Ready for Shipment)
      '#14b8a6'  // Teal (Delivered)
    ];

    return {
      path: pathData,
      color: colors[idx % colors.length],
      stage: s.stage,
      count: s.count,
      percentage: (percentage * 100).toFixed(1)
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {/* CARD 1: Production Stage Bottleneck Allocation */}
      <div id="card-stage-distribution" className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-4">
          Production Stage Distribution
        </h3>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <svg className="w-48 h-48 drop-shadow-md">
            {donutSlices.map((slice, i) => (
              <path
                key={i}
                d={slice.path}
                fill={slice.color}
                className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                title={`${slice.stage}: ${slice.count}`}
              />
            ))}
            {/* Donut mask cut-out */}
            <circle cx={donutCenter} cy={donutCenter} r="35" fill="#0f172a" />
            <text x={donutCenter} y={donutCenter + 5} textAnchor="middle" className="fill-slate-100 font-bold text-sm">
              {totalStagesCount} Jobs
            </text>
          </svg>

          <div className="flex-1 space-y-2 text-xs">
            {donutSlices.map((slice, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }}></span>
                <span className="text-slate-400 font-medium truncate max-w-[120px]">{slice.stage}</span>
                <span className="text-slate-200 ml-auto font-mono font-semibold">{slice.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CARD 2: Active Defect & Rework Rates */}
      <div id="card-defect-rates" className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-4">
          Defect Rate History (%)
        </h3>
        <div className="space-y-4">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-36">
            {/* Shaded Area */}
            {areaPath && <path d={areaPath} fill="url(#defect-gradient)" opacity="0.15" />}
            {/* The line */}
            {linePath && <path d={linePath} fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />}
            
            {/* Horizontal guidelines */}
            <line x1="30" y1="20" x2={svgWidth - 30} y2="20" stroke="#334155" strokeDasharray="3 3" />
            <line x1="30" y1={svgHeight / 2} x2={svgWidth - 30} y2={svgHeight / 2} stroke="#334155" strokeDasharray="3 3" />
            <line x1="30" y1={svgHeight - 20} x2={svgWidth - 30} y2={svgHeight - 20} stroke="#334155" strokeWidth="0.5" />

            {/* Points & Labels */}
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="5" fill="#f43f5e" className="hover:r-7 cursor-pointer" />
                <text x={p.x} y={p.y - 8} textAnchor="middle" className="fill-slate-100 font-mono text-[10px] font-bold">
                  {p.rate}%
                </text>
                <text x={p.x} y={svgHeight - 4} textAnchor="middle" className="fill-slate-400 text-[10px]">
                  {p.month}
                </text>
              </g>
            ))}

            {/* Gradients */}
            <defs>
              <linearGradient id="defect-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          <div className="flex justify-between items-center bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <span className="text-xs text-slate-400">Current Defect Rate</span>
            <span className="text-sm font-bold text-rose-400 font-mono">
              {data.defectRatePercentage}%
            </span>
            <span className="text-[10px] text-emerald-400 font-medium px-1.5 py-0.5 rounded bg-emerald-500/10">
              -1.2% this mo
            </span>
          </div>
        </div>
      </div>

      {/* CARD 3: Active Technician Workload & Efficiency */}
      <div id="card-technician-workload" className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-4">
          Technician Allocation & Efficiency
        </h3>
        <div className="space-y-4">
          {data.technicianWorkloads.map((tech, idx) => {
            const efficiencyColor = tech.efficiency >= 90 ? 'text-emerald-400' : 'text-amber-400';
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{tech.technicianName}</span>
                  <span className={`${efficiencyColor} font-mono font-bold`}>{tech.efficiency}% eff.</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (tech.activeCount / 4) * 100)}%` }}
                    />
                  </div>
                  <span className="text-slate-100 font-mono text-xs font-bold shrink-0">{tech.activeCount} jobs</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
