'use client';
import { useState } from 'react';
import { BrainCircuit, Sparkles, Loader2 } from 'lucide-react';
import { useAccessibility } from '@/hooks/useAccessibility';

export function AiExplainerPanel({ symbol, simResults, riskProfile, investment, duration, isDark }: any) {
  const [insight, setInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { isVoiceMode, speak } = useAccessibility();

  const fetchInsight = async () => {
    if (!simResults) return;
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol,
          simResults: {
            expected: simResults.finalExpected,
            best: simResults.finalBest,
            worst: simResults.finalWorst,
            volatility: simResults.volatility
          },
          riskProfile,
          investment,
          duration
        })
      });

      const data = await response.json();
      if (data.text) {
        setInsight(data.text);
        if (isVoiceMode) {
          // Strip HTML tags for clean speech
          speak(data.text.replace(/<[^>]*>?/gm, ''));
        }
      } else {
        setInsight("Unable to generate insights right now. Please try again.");
      }
    } catch (e) {
      setInsight("Unable to generate insights right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`p-5 rounded-2xl border flex flex-col transition-all animate-[fade-in-up_1s_ease-out] ${isDark ? 'bg-[#0d0d1a] border-white/5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)]' : 'bg-white border-gray-200 shadow-sm'}`}>
      <div className="flex items-center justify-between mb-4">
         <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-500 flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-violet-500" />
            AI Portfolio Explainer
         </h3>
      </div>

      {!simResults ? (
        <div className="flex flex-col items-center justify-center flex-1 py-6 opacity-50 text-center">
          <Sparkles className="w-8 h-8 mb-2 text-gray-400" />
          <p className="text-sm">Run a simulation to unlock AI insights.</p>
        </div>
      ) : insight ? (
        <div className={`p-4 rounded-xl text-sm leading-relaxed ${isDark ? 'bg-violet-900/10 text-violet-100 border border-violet-500/20' : 'bg-violet-50 text-violet-900 border border-violet-100'}`}>
          <div dangerouslySetInnerHTML={{ __html: insight.replace(/\n/g, '<br />') }} />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center flex-1 py-6 text-center">
          <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Ready to analyze your simulation and explain the risks mathematically.
          </p>
          <button
            onClick={fetchInsight}
            disabled={isLoading}
            className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isLoading ? 'Generating Analysis...' : 'Get AI Explanation'}
          </button>
        </div>
      )}
    </div>
  );
}
