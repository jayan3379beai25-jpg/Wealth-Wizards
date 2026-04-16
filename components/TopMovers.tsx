'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Flame } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';

interface MoverStock {
  symbol: string;
  shortName: string;
  price: number;
  percentChange: number;
}

/* ── Helper: derive exchange label from symbol suffix ── */
function getExchangeLabel(symbol: string): { label: string; color: string } {
  if (symbol.endsWith('.NS')) return { label: 'NSE', color: 'text-blue-400 bg-blue-400/10' };
  if (symbol.endsWith('.BO')) return { label: 'BSE', color: 'text-orange-400 bg-orange-400/10' };
  return { label: 'IDX', color: 'text-violet-400 bg-violet-400/10' };
}

/* ── Indian NSE blue-chip gainers ── */
const TOP_GAINERS_SYMBOLS = [
  'RELIANCE.NS',
  'TCS.NS',
  'HDFCBANK.NS',
  'INFY.NS',
  'WIPRO.NS',
];

/* ── Indian NSE stocks for losers section ── */
const TOP_LOSERS_SYMBOLS = [
  'ADANIENT.NS',
  'COALINDIA.NS',
  'HINDUNILVR.NS',
  'TATAMOTORS.NS',
  'BAJFINANCE.NS',
];

/* ── Format price in Indian number system ── */
function formatINR(v: number): string {
  if (v >= 1_00_00_000) return `₹${(v / 1_00_00_000).toFixed(2)} Cr`;
  if (v >= 1_00_000) return `₹${(v / 1_00_000).toFixed(2)} L`;
  return `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function MoverCard({ symbol, isGainer }: { symbol: string; isGainer: boolean }) {
  const [data, setData] = useState<MoverStock | null>(null);
  const { setSelectedStock, theme } = useStockStore();
  const isDark = theme === 'dark';
  const exch = getExchangeLabel(symbol);

  useEffect(() => {
    fetch(`/api/quote?symbol=${symbol}`)
      .then(r => r.json())
      .then(j => {
        if (j.data) setData({
          symbol: j.data.symbol,
          shortName: j.data.shortName,
          price: j.data.currentPrice,
          percentChange: j.data.percentChange,
        });
      })
      .catch(() => {});
  }, [symbol]);

  if (!data) return (
    <div className={`animate-pulse rounded-xl p-3 ${isDark ? 'bg-white/3' : 'bg-gray-100'} h-16`} />
  );

  const change = data.percentChange;
  const color = change >= 0 ? 'text-emerald-400' : 'text-red-400';
  const bg = change >= 0 ? 'bg-emerald-400/10' : 'bg-red-400/10';

  // Display just the base name (strip .NS / .BO)
  const displaySymbol = data.symbol.replace(/\.(NS|BO)$/, '');

  return (
    <div
      onClick={() => setSelectedStock(data.symbol, data.shortName)}
      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${bg}`}>
        {change >= 0 ? <TrendingUp className={`w-4 h-4 ${color}`} /> : <TrendingDown className={`w-4 h-4 ${color}`} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{displaySymbol}</p>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${exch.color}`}>{exch.label}</span>
        </div>
        <p className={`text-xs truncate ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{formatINR(data.price)}</p>
      </div>
      <span className={`text-sm font-bold ${color}`}>
        {change >= 0 ? '+' : ''}{change.toFixed(2)}%
      </span>
    </div>
  );
}

export function TopMovers() {
  const { theme } = useStockStore();
  const isDark = theme === 'dark';

  return (
    <div className={`rounded-2xl border p-5 ${isDark ? 'bg-[#0d0d1a] border-white/8' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center gap-2 mb-1">
        <Flame className="w-4 h-4 text-orange-400" />
        <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Top Movers</h3>
        <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-semibold ${isDark ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-blue-600'}`}>
          Indian Market
        </span>
      </div>
      <p className={`text-[11px] mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>NSE &amp; BSE Listed</p>

      <div className="mb-3">
        <p className="text-xs font-medium text-emerald-400 mb-2 flex items-center gap-1">
          <TrendingUp className="w-3 h-3" /> Gainers
        </p>
        <div className="flex flex-col gap-1">
          {TOP_GAINERS_SYMBOLS.map(s => <MoverCard key={s} symbol={s} isGainer={true} />)}
        </div>
      </div>

      <div className={`h-px my-3 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`} />

      <div>
        <p className="text-xs font-medium text-red-400 mb-2 flex items-center gap-1">
          <TrendingDown className="w-3 h-3" /> Losers
        </p>
        <div className="flex flex-col gap-1">
          {TOP_LOSERS_SYMBOLS.map(s => <MoverCard key={s} symbol={s} isGainer={false} />)}
        </div>
      </div>
    </div>
  );
}
