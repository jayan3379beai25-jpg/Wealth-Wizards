import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface MonteCarloChartProps {
  data: any[];
  isDark: boolean;
  isVoiceMode?: boolean;
}

export function MonteCarloChart({ data, isDark, isVoiceMode }: MonteCarloChartProps) {
  if (!data || data.length === 0) {
    return (
      <div 
        className="w-full h-full flex flex-col items-center justify-center opacity-40 focus:outline-none" 
        tabIndex={0} 
        aria-live="polite"
      >
        <div className="w-16 h-16 border-2 border-dashed border-gray-400 rounded-full mb-4 animate-[spin_4s_linear_infinite]" aria-hidden="true" />
        <p className="text-sm font-medium">Click "Run Simulation" to generate paths.</p>
      </div>
    );
  }

  const finalNode = data[data.length - 1];

  if (isVoiceMode) {
    return (
      <div 
        className={`w-full h-full flex flex-col justify-center p-6 rounded-xl border ${isDark ? 'bg-violet-900/10 border-violet-500/20' : 'bg-violet-50 border-violet-200'}`}
        tabIndex={0}
        aria-live="polite"
      >
        <h3 className="font-bold text-lg mb-4 text-violet-500">Accessible Data Summary</h3>
        <ul className="space-y-3 font-medium text-lg" aria-label="Simulation Final Results">
          <li>The expected average return is <span className="font-bold">${finalNode.expected.toLocaleString()}</span>.</li>
          <li>In the best case, it could reach <span className="text-emerald-500">${finalNode.bestCase.toLocaleString()}</span>.</li>
          <li>In the worst case, it could drop to <span className="text-red-500">${finalNode.worstCase.toLocaleString()}</span>.</li>
        </ul>
      </div>
    );
  }

  const textColor = isDark ? '#9ca3af' : '#6b7280';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  const formatYAxis = (tickItem: number) => {
    return `$${(tickItem / 1000).toFixed(0)}k`;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{
          top: 10,
          right: 30,
          left: 0,
          bottom: 0,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis 
          dataKey="month" 
          stroke={textColor} 
          fontSize={12} 
          tickLine={false} 
          axisLine={false}
          minTickGap={30}
        />
        <YAxis 
          stroke={textColor} 
          fontSize={12} 
          tickLine={false} 
          axisLine={false}
          tickFormatter={formatYAxis}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: isDark ? '#121226' : '#ffffff',
            borderColor: isDark ? '#ffffff10' : '#e5e7eb',
            borderRadius: '12px',
            color: isDark ? '#fff' : '#000'
          }}
          formatter={(value: number) => [`$${value.toLocaleString()}`, undefined]}
        />
        <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
        
        <Line 
          type="monotone" 
          name="Best Case (90th %)" 
          dataKey="bestCase" 
          stroke="#10b981" 
          strokeWidth={2} 
          dot={false}
          strokeOpacity={0.8}
        />
        <Line 
          type="monotone" 
          name="Expected Avg" 
          dataKey="expected" 
          stroke="#8b5cf6" 
          strokeWidth={3} 
          dot={false} 
        />
        <Line 
          type="monotone" 
          name="Worst Case (10th %)" 
          dataKey="worstCase" 
          stroke="#f43f5e" 
          strokeWidth={2} 
          dot={false}
          strokeOpacity={0.8}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
