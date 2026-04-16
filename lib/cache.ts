import NodeCache from 'node-cache';

// Create a singleton instance of the cache
// stdTTL is the default time-to-live in seconds (e.g. 60 seconds)
const globalCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

export const cache = {
  get: <T>(key: string): T | undefined => {
    return globalCache.get<T>(key);
  },
  set: <T>(key: string, value: T, ttl?: number): boolean => {
    if (ttl) {
      return globalCache.set(key, value, ttl);
    }
    return globalCache.set(key, value);
  },
  has: (key: string): boolean => {
    return globalCache.has(key);
  },
  del: (key: string): number => {
    return globalCache.del(key);
  }
};
