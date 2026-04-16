'use client';
import { useState, useEffect } from 'react';
import { MonteCarloChart } from '@/components/RiskSimulator/MonteCarloChart';
import { LossProbabilityMeter } from '@/components/RiskSimulator/LossProbabilityMeter';
import { AiExplainerPanel } from '@/components/RiskSimulator/AiExplainerPanel';
import { FearScoreForm } from '@/components/RiskSimulator/FearScoreForm';
import { AlertTriangle, Play, RefreshCcw, TrendingUp, Mic, MicOff, Accessibility } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';
import { useAccessibility } from '@/hooks/useAccessibility';

export function RiskSandbox() {
  const { selectedSymbol, selectedName, theme } = useStockStore();
  const isDark = theme === 'dark';
  
  const { isVoiceMode, toggleVoiceMode, speak, listen, isListening, transcript, clearTranscript } = useAccessibility();

  const [investment, setInvestment] = useState(10000);
  const [duration, setDuration] = useState(5); // years
  const [scenario, setScenario] = useState<'stable' | 'bull' | 'crash'>('stable');
  const [riskProfile, setRiskProfile] = useState<'averse' | 'balanced' | 'taking'>('balanced');
  
  const [simResults, setSimResults] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Voice Command Engine
  useEffect(() => {
    if (!transcript) return;
    const lower = transcript.toLowerCase();
    
    if (lower.includes('simulate') || lower.includes('run')) {
      runSimulation();
      speak(`Running simulation for ${duration} years with $${investment}.`);
      clearTranscript();
    } else if (lower.includes('crash')) {
      setScenario('crash');
      speak("Market crash scenario selected. High risk parameters set.");
      clearTranscript();
    } else if (lower.includes('bull') || lower.includes('growth')) {
      setScenario('bull');
      speak("Bull run scenario selected. High growth parameters set.");
      clearTranscript();
    }
  }, [transcript]);

  const runSimulation = () => {
    setIsSimulating(true);
    // Simulate simple Monte-Carlo abstraction
    setTimeout(() => {
      let drift = 0.08; // 8% base drift
      let volatility = 0.2; // 20% vol

      if (scenario === 'bull') {
        drift = 0.15;
        volatility = 0.25;
      } else if (scenario === 'crash') {
        drift = -0.05;
        volatility = 0.35;
      }

      // Generate paths
      const paths = [];
      for (let month = 0; month <= duration * 12; month++) {
        const timeFactor = month / 12;
        
        // Simplifying the GBM (Geometric Brownian Motion) math for UI viz
        const expected = investment * Math.exp(drift * timeFactor);
        const upVol = expected * Math.exp(volatility * Math.sqrt(timeFactor) * 1.5);
        const downVol = Math.max(0, expected * Math.exp(volatility * Math.sqrt(timeFactor) * -1.5));

        paths.push({
          month: month === 0 ? 'Now' : `Year ${(month/12).toFixed(1)}`,
          bestCase: Math.round(upVol),
          expected: Math.round(expected),
          worstCase: Math.round(downVol),
        });
      }

      const finalSimData = {
        paths,
        finalExpected: paths[paths.length - 1].expected,
        finalBest: paths[paths.length - 1].bestCase,
        finalWorst: paths[paths.length - 1].worstCase,
        drift,
        volatility
      };
      
      setSimResults(finalSimData);
      setIsSimulating(false);

      // Save to personal DB History
      const runHistoryId = Math.random().toString(36).substring(7);
      fetch('/api/user/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          simulations: [{
            id: runHistoryId,
            symbol: selectedSymbol,
            investment,
            duration,
            scenario,
            results: finalSimData
          }] 
        })
      }).catch(e => console.error("Could not save history", e));

    }, 800);
  };

  return (
    <div className="flex flex-col gap-6" role="region" aria-label="Risk Simulation Sandbox">
      {/* Top Banner */}
      <div className={`p-5 rounded-2xl border flex items-center justify-between ${isDark ? 'bg-violet-900/10 border-violet-500/20' : 'bg-violet-50 border-violet-200'}`}>
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2" id="sandbox-title">
            <AlertTriangle className="w-5 h-5 text-violet-500" aria-hidden="true" />
            Risk Simulation Sandbox
          </h2>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Test stress scenarios on <strong>{selectedSymbol} ({selectedName})</strong> without real money.
          </p>
        </div>
        
        {/* Accessibility Controls */}
        <div className="flex items-center gap-3">
          {isVoiceMode && (
            <button 
              onClick={listen}
              aria-label={isListening ? "Listening... click to stop" : "Click or press Spacebar to speak command"}
              className={`p-3 rounded-xl border flex items-center gap-2 font-medium transition-all ${isListening ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse' : (isDark ? 'bg-[#121226] border-white/10 hover:border-violet-500 text-gray-300' : 'bg-white border-gray-200 hover:border-violet-500')}`}
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              <span className="hidden sm:inline text-sm">{isListening ? 'Listening...' : 'Speak Command'}</span>
            </button>
          )}
          
          <button 
            onClick={toggleVoiceMode}
            aria-pressed={isVoiceMode}
            aria-label="Toggle Accessibility Mode"
            className={`p-3 rounded-xl border flex items-center justify-center transition-all focus:ring-4 focus:ring-violet-500 focus:outline-none ${isVoiceMode ? 'bg-violet-600 border-violet-500 text-white' : (isDark ? 'bg-[#121226] border-white/10 text-gray-400 hover:text-white' : 'bg-white border-gray-200 text-gray-500 hover:text-gray-900')}`}
            title="Toggle Accessibility/Voice Mode"
          >
            <Accessibility className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[300px_1fr] gap-6">
        
        {/* Left Column: Controls & Fear Score */}
        <div className="flex flex-col gap-5 animate-[fade-in-up_0.4s_ease-out]">
           <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#0d0d1a] border-white/5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)]' : 'bg-white border-gray-200 shadow-sm'}`}>
              <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-gray-500">Parameters</h3>
              
              <div className="space-y-4">
                <div className="group">
                  <label className="text-xs text-gray-500 block mb-1 group-focus-within:text-violet-500 transition-colors">Initial Investment ($)</label>
                  <input 
                    type="number" 
                    value={investment}
                    onChange={(e) => setInvestment(Math.max(10, Number(e.target.value)))}
                    min="10"
                    step="100"
                    className={`w-full px-4 py-3 rounded-xl text-sm border focus:ring-2 focus:ring-violet-500 outline-none transition-all ${isDark ? 'bg-[#121226] border-white/10 text-white hover:border-white/20' : 'bg-gray-50 border-gray-200 hover:border-gray-300'}`}
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 block mb-1">Time Horizon (Years)</label>
                  <input 
                    type="range" 
                    min="1" max="30" 
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                  <div className="text-right text-sm font-medium mt-1">{duration} Years</div>
                </div>

                <div>
                  <label className="text-xs text-gray-500 block mb-2">Stress Scenario</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['crash', 'stable', 'bull'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => setScenario(s)}
                        className={`py-2 px-1 text-xs font-semibold uppercase rounded-lg border transition-all ${
                          scenario === s
                            ? isDark ? 'bg-violet-500/20 border-violet-500 text-violet-300' : 'bg-violet-100 border-violet-500 text-violet-700'
                            : isDark ? 'border-white/10 hover:bg-white/5 text-gray-400' : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={runSimulation}
                  disabled={isSimulating}
                  className="w-full py-3 mt-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isSimulating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                  {isSimulating ? 'Simulating...' : 'Run Simulation'}
                </button>
              </div>
           </div>

           <FearScoreForm currentProfile={riskProfile} onProfileChange={setRiskProfile} isDark={isDark} />
        </div>

        {/* Right Column: Visuals & AI */}
        <div className="flex flex-col gap-5 animate-[fade-in-up_0.6s_ease-out]">
           
           <div className={`p-5 rounded-2xl border transition-all ${isDark ? 'bg-[#0d0d1a] border-white/5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)]' : 'bg-white border-gray-200 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-4">
                 <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-500">Projected Returns (Monte Carlo)</h3>
                 {simResults && (
                   <div className="text-sm font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                     <TrendingUp className="w-4 h-4" />
                     Avg. ${simResults.finalExpected.toLocaleString()}
                   </div>
                 )}
              </div>
              <div className="h-[300px] w-full">
                 <MonteCarloChart data={simResults?.paths || []} isDark={isDark} isVoiceMode={isVoiceMode} />
              </div>
              
              {/* Real-time Feedback Engine */}
              {simResults && (
                <div className={`mt-4 p-3 rounded-xl border flex items-start gap-3 ${isDark ? 'bg-violet-900/20 border-violet-500/30 text-violet-200' : 'bg-violet-50 border-violet-200 text-violet-800'}`}>
                  <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold mb-0.5">Real-Time Suggestion</h4>
                    <p className="text-xs opacity-90">
                      {scenario === 'crash' && "High risk detected due to 'Market Crash' parameters. Consider diversifying this asset with robust bonds or low-beta ETFs."}
                      {scenario === 'bull' && "Strong growth projected. To protect against unexpected downturns, remember to rebalance your portfolio periodically."}
                      {scenario === 'stable' && riskProfile === 'averse' ? "With your cautious profile, ensure this asset does not exceed 10% of your total portfolio weight." : ""}
                      {scenario === 'stable' && riskProfile !== 'averse' ? "Your simulation parameters indicate standard market conditions. Good entry setup!" : ""}
                    </p>
                  </div>
                </div>
              )}
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <LossProbabilityMeter volatility={simResults?.volatility || 0.2} duration={duration} isDark={isDark} />
              <AiExplainerPanel 
                symbol={selectedSymbol} 
                simResults={simResults} 
                riskProfile={riskProfile}
                investment={investment}
                duration={duration}
                isDark={isDark} 
              />
           </div>

        </div>
      </div>
    </div>
  );
}
