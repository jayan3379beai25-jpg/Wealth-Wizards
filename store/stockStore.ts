import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WatchlistItem {
  symbol: string;
  shortName: string;
}

export interface StockStore {
  selectedSymbol: string | null;
  selectedName: string | null;
  watchlist: WatchlistItem[];
  theme: 'dark' | 'light';
  setSelectedStock: (symbol: string, name: string) => void;
  addToWatchlist: (item: WatchlistItem) => void;
  removeFromWatchlist: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
  toggleTheme: () => void;
}

export const useStockStore = create<StockStore>()(
  persist(
    (set, get) => ({
      selectedSymbol: 'RELIANCE.NS',
      selectedName: 'Reliance Industries Ltd.',
      watchlist: [
        { symbol: 'RELIANCE.NS', shortName: 'Reliance Industries' },
        { symbol: 'TCS.NS', shortName: 'Tata Consultancy Services' },
        { symbol: 'HDFCBANK.NS', shortName: 'HDFC Bank' },
        { symbol: 'INFY.NS', shortName: 'Infosys' },
        { symbol: 'ICICIBANK.NS', shortName: 'ICICI Bank' },
      ],
      theme: 'dark',

      setSelectedStock: (symbol, name) => set({ selectedSymbol: symbol, selectedName: name }),

      addToWatchlist: (item) => set((state) => {
        if (state.watchlist.find(w => w.symbol === item.symbol)) return state;
        return { watchlist: [...state.watchlist, item] };
      }),

      removeFromWatchlist: (symbol) => set((state) => ({
        watchlist: state.watchlist.filter(w => w.symbol !== symbol),
      })),

      isInWatchlist: (symbol) => get().watchlist.some(w => w.symbol === symbol),

      toggleTheme: () => set((state) => ({
        theme: state.theme === 'dark' ? 'light' : 'dark',
      })),
    }),
    {
      name: 'wealthwizard-india-v1',
      partialize: (state) => ({ watchlist: state.watchlist, theme: state.theme }),
    }
  )
);
