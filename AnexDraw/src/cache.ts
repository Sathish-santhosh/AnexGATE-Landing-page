/**
 * Equivalent to com.mxgraph.online.CacheFacade
 * In-memory TTL cache (default 300 seconds, matching Ehcache 3.8.1 configuration).
 */
interface CacheEntry {
  value: string;
  expiresAt: number;
}

export class TtlCache {
  private store = new Map<string, CacheEntry>();
  private ttlMs: number;

  constructor(ttlSeconds = 300) {
    this.ttlMs = ttlSeconds * 1000;
  }

  get(key: string): string | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  put(key: string, value: string): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  putIfAbsent(key: string, value: string): boolean {
    if (this.get(key) !== undefined) {
      return false;
    }
    this.put(key, value);
    return true;
  }

  remove(key: string): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

export const tokenCache = new TtlCache(300);
