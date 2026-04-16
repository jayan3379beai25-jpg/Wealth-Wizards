'use client';
import { useEffect, useRef, useState } from 'react';
import {
  createChart,
  ColorType,
  IChartApi,
  ISeriesApi,
  UTCTimestamp,
  AreaSeries,
  SeriesType,
} from 'lightweight-charts';
import { useStockStore } from '@/store/stockStore';

const TIME_FILTERS = ['1D', '1W', '1M', '1Y', '5Y', 'MAX'] as const;
type TimeFilter = typeof TIME_FILTERS[number];

interface HistoryPoint {
  time: number;
  value: number;
}

function Skeleton() {
  return <div className="animate-pulse rounded-lg bg-white/5 w-full h-full" />;
}

export function StockChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const areaSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);

  const [activeFilter, setActiveFilter] = useState<TimeFilter>('1M');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredPrice, setHoveredPrice] = useState<number | null>(null);
  const [hoveredTime, setHoveredTime] = useState<string | null>(null);

  const { selectedSymbol, theme } = useStockStore();
  const isDark = theme === 'dark';

  const colors = {
    bg: isDark ? '#0d0d1a' : '#ffffff',
    text: isDark ? '#9ca3af' : '#6b7280',
    grid: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)',
    crosshair: '#7c3aed',
    line: '#7c3aed',
    areaTop: 'rgba(124, 58, 237, 0.28)',
    areaBottom: 'rgba(124, 58, 237, 0.0)',
  };

  // Initialize chart once, re-init when theme changes
  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: colors.bg },
        textColor: colors.text,
        fontFamily: 'Inter, sans-serif',
        fontSize: 12,
      },
      grid: {
        vertLines: { color: colors.grid },
        horzLines: { color: colors.grid },
      },
      crosshair: {
        mode: 1,
        vertLine: { color: colors.crosshair, width: 1, style: 3, labelBackgroundColor: '#7c3aed' },
        horzLine: { color: colors.crosshair, width: 1, style: 3, labelBackgroundColor: '#7c3aed' },
      },
      rightPriceScale: { borderColor: 'transparent' },
      timeScale: {
        borderColor: 'transparent',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: { mouseWheel: true, pressedMouseMove: true },
      handleScale: { mouseWheel: true, pinch: true, axisPressedMouseMove: true },
    });

    // v5 API: chart.addSeries(AreaSeries, options)
    const series = chart.addSeries(AreaSeries, {
      lineColor: colors.line,
      topColor: colors.areaTop,
      bottomColor: colors.areaBottom,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
    });

    // Crosshair tooltip
    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData.size) {
        setHoveredPrice(null);
        setHoveredTime(null);
        return;
      }
      const d = param.seriesData.get(series) as { value: number } | undefined;
      if (d) {
        setHoveredPrice(d.value);
        const date = new Date((param.time as UTCTimestamp) * 1000);
        setHoveredTime(
          date.toLocaleString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })
        );
      }
    });

    chartRef.current = chart;
    areaSeriesRef.current = series;

    // Responsive resize
    const observer = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      areaSeriesRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDark]);

  // Fetch history data on symbol/filter change
  useEffect(() => {
    if (!selectedSymbol || !areaSeriesRef.current) return;

    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/history?symbol=${encodeURIComponent(selectedSymbol)}&range=${activeFilter}`,
          { signal: controller.signal }
        );
        const json = await res.json();
        if (!res.ok || !json.data) throw new Error(json.error || 'Failed to load chart data');

        const points: HistoryPoint[] = json.data;
        if (points.length === 0) throw new Error('No data available for this range');

        areaSeriesRef.current!.setData(
          points.map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
        );
        chartRef.current?.timeScale().fitContent();
      } catch (e: unknown) {
        if ((e as Error).name !== 'AbortError') {
          setError((e as Error).message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [selectedSymbol, activeFilter]);

  return (
    <div className={`rounded-2xl border p-5 ${isDark ? 'bg-[#0d0d1a] border-white/8' : 'bg-white border-gray-200'}`}>
      {/* Timeframe buttons + hover tooltip */}
      <div className="flex items-center gap-1.5 mb-4 flex-wrap">
        {TIME_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 ${
              activeFilter === f
                ? 'bg-violet-600 text-white shadow-md shadow-violet-500/30'
                : isDark
                ? 'text-gray-400 hover:bg-white/5 hover:text-white'
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
            }`}
          >
            {f}
          </button>
        ))}

        {hoveredPrice !== null && (
          <div className="ml-auto flex items-center gap-2">
            <span className="font-semibold text-sm text-violet-400">₹{hoveredPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            {hoveredTime && (
              <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{hoveredTime}</span>
            )}
          </div>
        )}
      </div>

      {/* Chart area */}
      <div className="relative h-72">
        {loading && (
          <div className="absolute inset-0 z-10">
            <Skeleton />
          </div>
        )}
        {error && !loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-red-400 mb-1">{error}</p>
              <p className="text-xs text-gray-500">Try selecting a different time range</p>
            </div>
          </div>
        )}
        <div
          ref={containerRef}
          className={`w-full h-full transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
        />
      </div>
    </div>
  );
}
