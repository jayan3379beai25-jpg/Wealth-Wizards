import { Activity } from 'lucide-react';

export function LossProbabilityMeter({ volatility, duration, isDark }: { volatility: number, duration: number, isDark: boolean }) {
  // Simplified math for loss probability based on vol/duration
  // Higher volatility increases loss probability, longer duration decreases it.
  const rawProb = Math.max(1, Math.min(99, (volatility * 100) - (duration * 2)));
  
  let riskLevel = 'Low Risk';
  let colorClass = 'text-emerald-500';
  let bgClass = 'bg-emerald-500';
  
  if (rawProb > 25) {
    riskLevel = 'Medium Risk';
    colorClass = 'text-yellow-500';
    bgClass = 'bg-yellow-500';
  }
  if (rawProb > 45) {
    riskLevel = 'High Risk';
    colorClass = 'text-red-500';
    bgClass = 'bg-red-500';
  }

  return (
    <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all animate-[fade-in-up_0.8s_ease-out] ${isDark ? 'bg-[#0d0d1a] border-white/5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)]' : 'bg-white border-gray-200 shadow-sm'}`}>
      <div>
         <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-500 mb-1 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Loss Probability
         </h3>
         <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Statistical chance of losing initial capital.
         </p>
      </div>

      <div className="flex items-end justify-between mt-6">
         <div>
            <div className={`text-4xl font-black ${colorClass}`}>
              {rawProb.toFixed(1)}%
            </div>
            <div className={`text-sm font-semibold mt-1 ${colorClass}`}>
              {riskLevel}
            </div>
         </div>

         {/* Visual Gauge */}
         <div className="w-24 h-12 relative overflow-hidden flex items-end justify-center">
            {/* Half circle track */}
            <div className={`absolute top-0 w-24 h-24 rounded-full border-8 border-t-transparent border-l-transparent rotate-45 ${isDark ? 'border-white/10' : 'border-gray-200'}`} />
            {/* Actual fill */}
            <div 
              className={`absolute top-0 w-24 h-24 rounded-full border-8 border-t-transparent border-l-transparent flex items-end justify-center transition-transform duration-1000 ${bgClass.replace('bg-', 'border-')}`}
              style={{ transform: `rotate(${45 + (180 * (rawProb / 100))}deg)` }}
            />
            {/* Inner circle mask */}
            <div className={`absolute bottom-0 w-16 h-8 rounded-t-full ${isDark ? 'bg-[#0d0d1a]' : 'bg-white'}`} />
         </div>
      </div>
    </div>
  );
}
