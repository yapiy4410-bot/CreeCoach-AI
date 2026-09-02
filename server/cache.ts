import crypto from 'crypto';

interface CacheEntry<T> {
  key: string;
  data: T;
  createdAt: number;
  expiresAt: number;
  hits: number;
}

class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private hitCount = 0;
  private missCount = 0;

  // Default TTL: 30 days in milliseconds
  private readonly DEFAULT_TTL = 30 * 24 * 60 * 60 * 1000;

  public generateHash(prefix: string, payload: any): string {
    const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const hash = crypto.createHash('sha256').update(serialized).digest('hex');
    return `${prefix}:${hash}`;
  }

  public get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      this.missCount++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.missCount++;
      return null;
    }

    entry.hits++;
    this.hitCount++;
    return entry.data as T;
  }

  public set<T>(key: string, data: T, ttlMs: number = this.DEFAULT_TTL): void {
    const now = Date.now();
    this.cache.set(key, {
      key,
      data,
      createdAt: now,
      expiresAt: now + ttlMs,
      hits: 0,
    });
  }

  public getStats() {
    const totalRequests = this.hitCount + this.missCount;
    const hitRate = totalRequests > 0 ? (this.hitCount / totalRequests) * 100 : 0;
    return {
      totalEntries: this.cache.size,
      hitCount: this.hitCount,
      missCount: this.missCount,
      hitRate: Math.round(hitRate * 10) / 10,
    };
  }

  public clear(): void {
    this.cache.clear();
    this.hitCount = 0;
    this.missCount = 0;
  }
}

export const aiCache = new CacheService();
