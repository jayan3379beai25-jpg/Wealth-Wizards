import { NextResponse } from 'next/server';
import { yahooFinance } from '@/lib/apiClients';
import { cache } from '@/lib/cache';
import type { BatchQuote } from '@/app/api/quotes/route';

// How long to cache a single quote (5 minutes — generous to avoid Yahoo rate-limits)
const QUOTE_TTL = 300;

function batchToQuote(bq: BatchQuote, symbol: string) {
  const price = bq.price ?? 0;
  const prevClose = price - (bq.change ?? 0);
  return {
    symbol: bq.symbol ?? symbol,
    shortName: symbol.replace(/\.(NS|BO)$/, ''),
    currentPrice: price,
    percentChange: bq.changePercent ?? 0,
    change: bq.change ?? 0,
    marketState: 'REGULAR' as const, // batch route doesn't track this
    high: bq.dayHigh,
    low: bq.dayLow,
    open: bq.open,
    volume: bq.volume,
    marketCap: bq.marketCap,
    fiftyTwoWeekHigh: bq.fiftyTwoWeekHigh,
    fiftyTwoWeekLow: bq.fiftyTwoWeekLow,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');

  if (!symbol) {
    return NextResponse.json({ error: 'Missing parameter symbol' }, { status: 400 });
  }

  const upper = symbol.toUpperCase();
  const ownKey   = `quote_${upper}`;
  const batchKey = `batchquote_${upper}`;

  // 1. Check own cache first
  const ownCached = cache.get(ownKey);
  if (ownCached) {
    return NextResponse.json({ data: ownCached, source: 'cache' });
  }

  // 2. Check the shared batch-quote cache (populated by /api/quotes)
  const batchCached = cache.get<BatchQuote>(batchKey);
  if (batchCached && batchCached.price !== null) {
    const formatted = batchToQuote(batchCached, upper);
    cache.set(ownKey, formatted, QUOTE_TTL);
    return NextResponse.json({ data: formatted, source: 'batch-cache' });
  }

  // 3. Fetch fresh from Yahoo Finance
  try {
    const quote = await yahooFinance.quote(symbol);

    const currentPrice = quote.regularMarketPrice ?? quote.postMarketPrice ?? 0;
    const previousClose = quote.regularMarketPreviousClose ?? currentPrice;
    const percentChange = previousClose ? ((currentPrice - previousClose) / previousClose) * 100 : 0;

    const formattedData = {
      symbol: quote.symbol ?? upper,
      shortName: quote.shortName ?? quote.longName ?? upper.replace(/\.(NS|BO)$/, ''),
      currentPrice,
      percentChange,
      change: currentPrice - previousClose,
      marketState: quote.marketState ?? 'CLOSED',
      high: quote.regularMarketDayHigh ?? null,
      low: quote.regularMarketDayLow ?? null,
      open: quote.regularMarketOpen ?? null,
      volume: quote.regularMarketVolume ?? null,
      marketCap: quote.marketCap ?? null,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh ?? null,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow ?? null,
    };

    // Store in both caches so /api/quote and /api/quotes share data
    cache.set(ownKey, formattedData, QUOTE_TTL);
    cache.set<BatchQuote>(batchKey, {
      symbol: upper,
      price: currentPrice,
      change: formattedData.change,
      changePercent: percentChange,
      volume: quote.regularMarketVolume ?? null,
      marketCap: quote.marketCap ?? null,
      dayHigh: quote.regularMarketDayHigh ?? null,
      dayLow: quote.regularMarketDayLow ?? null,
      open: quote.regularMarketOpen ?? null,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh ?? null,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow ?? null,
    }, QUOTE_TTL);

    return NextResponse.json({ data: formattedData, source: 'api' });
  } catch (error) {
    console.error('Quote API Error:', error);

    // 4. Graceful degradation — return stale batch data rather than 500
    if (batchCached) {
      const stale = batchToQuote(batchCached, upper);
      return NextResponse.json({ data: stale, source: 'stale-cache' });
    }

    return NextResponse.json({ error: 'Failed to fetch quote. Try again shortly.' }, { status: 503 });
  }
}
