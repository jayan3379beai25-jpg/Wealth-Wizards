import { NextResponse } from 'next/server';
import { yahooFinance } from '@/lib/apiClients';
import { cache } from '@/lib/cache';
import { subDays, subMonths, subYears } from 'date-fns';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');
  const range = searchParams.get('range') || '1M'; // 1D, 1W, 1M, 1Y, 5Y, MAX

  if (!symbol) {
    return NextResponse.json({ error: 'Missing parameter symbol' }, { status: 400 });
  }

  const cacheKey = `history_${symbol.toUpperCase()}_${range}`;
  const cachedData = cache.get(cacheKey);

  if (cachedData) {
    return NextResponse.json({ data: cachedData, source: 'cache' });
  }

  const now = new Date();
  let period1: Date;
  let interval: '1m' | '5m' | '15m' | '1d' | '1wk' | '1mo' = '1d';

  switch (range) {
    case '1D':
      period1 = subDays(now, 1);
      interval = '5m'; // Intraday
      break;
    case '1W':
      period1 = subDays(now, 7);
      interval = '15m'; 
      break;
    case '1M':
      period1 = subMonths(now, 1);
      interval = '1d';
      break;
    case '1Y':
      period1 = subYears(now, 1);
      interval = '1d';
      break;
    case '5Y':
      period1 = subYears(now, 5);
      interval = '1wk';
      break;
    case 'MAX':
      period1 = new Date('1970-01-01'); // Long time ago
      interval = '1mo';
      break;
    default:
      period1 = subMonths(now, 1);
      interval = '1d';
  }

  try {
    const result = await yahooFinance.historical(symbol, {
      period1,
      period2: now,
      interval,
    });

    
    // Format for lightweight-charts (time needs to be a unix timestamp in seconds for lightweight-charts, or string)
    // Actually, lightweight charts accepts YYYY-MM-DD for daily or Unix Timestamp for intraday.
    interface HistoricalRow {
      date: Date;
      open: number;
      high: number;
      low: number;
      close: number;
      volume: number;
    }
    const formattedData = (result as HistoricalRow[]).map((item: HistoricalRow) => {
      const time = Math.floor(item.date.getTime() / 1000);
      return {
        time,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        value: item.close,
        volume: item.volume,
      };
    }).filter((item: { close: number | null | undefined }) => item.close !== null && item.close !== undefined);

    // Cache logic: 1D caches for 1 min, others for an hour or more
    const ttl = range === '1D' ? 60 : 3600; 
    cache.set(cacheKey, formattedData, ttl); 

    return NextResponse.json({ data: formattedData, source: 'api' });
  } catch (error: any) {
    console.error('History API Error:', error.message || error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}
