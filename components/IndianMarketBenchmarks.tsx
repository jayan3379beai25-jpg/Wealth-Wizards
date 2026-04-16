'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, BarChart2 } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';

interface BenchmarkData {
  symbol: string;
  label: string;
  price: number;
  change: number;
  percentChange: number;
}

const BENCHMARKS = [
  { symbol: '^NSEI', label: 'Nifty 50' },
  { symbol: '^BSESN', label: 'Sensex' },
];

function useBenchmark(symbol: string, label: string) {
  const [data, setData] = useState<BenchmarkData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch_ = async () => {
    try {
      const res = await fetch(`/api/quote?symbol=${encodeURIComponent(symbol)}`);
      const json = await res.json();
      if (json.data) {
        setData({
          symbol,
          label,
          price: json.data.currentPrice,
          change: json.data.change,
          percentChange: json.data.percentChange,
        });
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetch_();
    const id = setInterval(fetch_, 60_000); // refresh every minute
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]);

  return { data, loading };
}

function BenchmarkPill({
  symbol,
  label,
  isDark,
  onClick,
}: {
  symbol: string;
  label: string;
  isDark: boolean;
  onClick?: () => void;
}) {
  const { data, loading } = useBenchmark(symbol, label);

  if (loading) {
    return (
      <div className={`animate-pulse h-9 w-44 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-100'}`} />
    );
  }

  if (!data) return null;

  const isUp = data.percentChange >= 0;
  const color = isUp ? 'text-emerald-400' : 'text-red-400';
  const bg = isUp
    ? isDark ? 'bg-emerald-500/8 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'
    : isDark ? 'bg-red-500/8 border-red-500/20' : 'bg-red-50 border-red-200';

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-all hover:scale-[1.02] active:scale-[0.98] ${bg}`}
    >
      <div className="flex flex-col items-start">
        <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          {label}
        </span>
        <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {data.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
      <div className={`flex items-center gap-1 text-xs font-bold ${color}`}>
        {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
        <span>{isUp ? '+' : ''}{data.percentChange.toFixed(2)}%</span>
      </div>
    </button>
  );
}

export function IndianMarketBenchmarks({ isDark }: { isDark: boolean }) {
  const { setSelectedStock } = useStockStore();

  return (
    <div className={`rounded-2xl border px-5 py-3.5 flex items-center gap-4 flex-wrap ${
      isDark
        ? 'bg-[#0d0d1a] border-white/8'
        : 'bg-white border-gray-100 shadow-sm'
    }`}>
      {/* Label */}
      <div className="flex items-center gap-2 mr-1">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow shadow-blue-500/30">
          <BarChart2 className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <p className={`text-xs font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Indian Market</p>
          <p className={`text-[10px] ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>Live Benchmarks</p>
        </div>
      </div>

      <div className="w-px h-8 bg-white/8 hidden sm:block" />

      {/* Benchmark pills */}
      {BENCHMARKS.map(b => (
        <BenchmarkPill
          key={b.symbol}
          symbol={b.symbol}
          label={b.label}
          isDark={isDark}
          onClick={() => setSelectedStock(b.symbol, b.label)}
        />
      ))}

      {/* Live indicator */}
      <div className="ml-auto flex items-center gap-1.5 hidden sm:flex">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className={`text-[10px] font-medium ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>Live · refreshes every 60s</span>
      </div>
    </div>
  );
}
