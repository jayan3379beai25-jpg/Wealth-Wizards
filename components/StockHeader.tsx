'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Star, StarOff, BarChart3 } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';

interface QuoteData {
  symbol: string;
  shortName: string;
  currentPrice: number;
  percentChange: number;
  change: number;
  marketState: string;
  high: number;
  low: number;
  open: number;
  volume: number;
  marketCap: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
}

/* ── Indian number formatter: Cr / L / plain ── */
function formatMarketCap(n: number): string {
  if (!n) return '--';
  if (n >= 1_00_00_00_00_000) return `₹${(n / 1_00_00_00_00_000).toFixed(2)} L Cr`;
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(2)} L`;
  if (n >= 1_000) return `₹${(n / 1_000).toFixed(2)} K`;
  return `₹${n.toLocaleString('en-IN')}`;
}

function formatVolume(n: number): string {
  if (!n) return '--';
  if (n >= 1_00_00_000) return `${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (n >= 1_00_000) return `${(n / 1_00_000).toFixed(2)} L`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(2)} K`;
  return n.toLocaleString('en-IN');
}

/* ── Derive exchange badge from symbol ── */
function getExchangeBadge(symbol: string): { label: string; className: string } | null {
  if (!symbol) return null;
  if (symbol.endsWith('.NS'))
    return { label: 'NSE Listed', className: 'bg-blue-500/15 text-blue-400 border border-blue-500/25' };
  if (symbol.endsWith('.BO'))
    return { label: 'BSE Listed', className: 'bg-orange-500/15 text-orange-400 border border-orange-500/25' };
  if (symbol.startsWith('^'))
    return { label: 'Index', className: 'bg-violet-500/15 text-violet-400 border border-violet-500/25' };
  return { label: 'NSE', className: 'bg-blue-500/15 text-blue-400 border border-blue-500/25' };
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/5 ${className}`} />;
}

export function StockHeader() {
  const { selectedSymbol, selectedName, addToWatchlist, removeFromWatchlist, isInWatchlist, theme } = useStockStore();
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [loading, setLoading] = useState(false);
  const isDark = theme === 'dark';
  const inWatchlist = selectedSymbol ? isInWatchlist(selectedSymbol) : false;

  useEffect(() => {
    if (!selectedSymbol) return;
    let isMounted = true;
    const fetchQuote = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/quote?symbol=${selectedSymbol}`);
        const json = await res.json();
        if (isMounted) setQuote(json.data);
      } catch {
        // silent fail
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchQuote();
    // Auto-refresh every 30s
    const interval = setInterval(fetchQuote, 30_000);
    return () => { isMounted = false; clearInterval(interval); };
  }, [selectedSymbol]);

  const isPositive = (quote?.percentChange ?? 0) >= 0;
  const changeColor = isPositive ? 'text-emerald-400' : 'text-red-400';
  const changeBg = isPositive ? 'bg-emerald-400/10' : 'bg-red-400/10';

  const exchangeBadge = getExchangeBadge(quote?.symbol ?? selectedSymbol ?? '');

  const getMarketStateBadge = () => {
    if (!quote) return null;
    const ms = quote.marketState;
    if (ms === 'REGULAR') return <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">● Market Open</span>;
    if (ms === 'PRE') return <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">● Pre-Market</span>;
    if (ms === 'POST') return <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">● After Hours</span>;
    return <span className="text-xs bg-gray-500/20 text-gray-400 px-2 py-0.5 rounded-full">● Market Closed</span>;
  };

  // Format ₹ price
  const fmtPrice = (v: number | undefined) =>
    v !== undefined && v !== null ? `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '--';

  return (
    <div className={`rounded-2xl border p-5 ${isDark ? 'bg-[#0d0d1a] border-white/8' : 'bg-white border-gray-200'}`}>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex flex-col gap-1">
          {/* Symbol + name + badges */}
          <div className="flex items-center gap-3 flex-wrap">
            {loading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <h2 className={`text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {/* Strip suffix for cleaner display */}
                  {(quote?.symbol ?? selectedSymbol ?? '').replace(/\.(NS|BO)$/, '')}
                </h2>
                {/* Exchange badge */}
                {exchangeBadge && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${exchangeBadge.className}`}>
                    {exchangeBadge.label}
                  </span>
                )}
                {getMarketStateBadge()}
              </>
            )}
          </div>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{quote?.shortName ?? selectedName}</p>
        </div>

        {/* Watchlist button */}
        <button
          onClick={() => {
            if (!selectedSymbol) return;
            if (inWatchlist) removeFromWatchlist(selectedSymbol);
            else addToWatchlist({ symbol: selectedSymbol, shortName: quote?.shortName ?? selectedName ?? '' });
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${inWatchlist
            ? isDark ? 'border-violet-500/50 text-violet-400 bg-violet-500/10 hover:bg-violet-500/20' : 'border-violet-400 text-violet-600 bg-violet-50'
            : isDark ? 'border-white/10 text-gray-400 hover:border-violet-500/50 hover:text-violet-400' : 'border-gray-200 text-gray-500 hover:border-violet-400 hover:text-violet-600'
          }`}
        >
          {inWatchlist ? <Star className="w-4 h-4 fill-current" /> : <StarOff className="w-4 h-4" />}
          {inWatchlist ? 'Watchlisted' : 'Add to Watchlist'}
        </button>
      </div>

      {/* Price Row */}
      <div className="mt-4 flex items-end gap-4 flex-wrap">
        {loading ? (
          <>
            <Skeleton className="h-12 w-36" />
            <Skeleton className="h-7 w-28" />
          </>
        ) : quote ? (
          <>
            <span className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {fmtPrice(quote.currentPrice)}
            </span>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold ${changeBg} ${changeColor}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {isPositive ? '+' : ''}₹{Math.abs(quote.change).toFixed(2)} ({isPositive ? '+' : ''}{quote.percentChange.toFixed(2)}%)
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-500">Select a stock to see pricing</p>
        )}
      </div>

      {/* Stats Grid */}
      {quote && !loading && (
        <div className={`mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
          {[
            { label: 'Open', value: fmtPrice(quote.open) },
            { label: 'High', value: fmtPrice(quote.high) },
            { label: 'Low', value: fmtPrice(quote.low) },
            { label: 'Volume', value: formatVolume(quote.volume) },
            { label: 'Market Cap', value: formatMarketCap(quote.marketCap) },
            { label: '52W High', value: fmtPrice(quote.fiftyTwoWeekHigh) },
            { label: '52W Low', value: fmtPrice(quote.fiftyTwoWeekLow) },
            {
              label: 'Exchange',
              value: quote.symbol.endsWith('.NS') ? 'NSE' : quote.symbol.endsWith('.BO') ? 'BSE' : 'IDX',
            },
          ].map(s => (
            <div key={s.label} className={`rounded-xl p-3 ${isDark ? 'bg-white/3' : 'bg-gray-50'}`}>
              <p className={`text-xs mb-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{s.label}</p>
              <p className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
