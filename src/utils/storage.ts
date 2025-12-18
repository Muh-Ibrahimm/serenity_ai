/**
 * Unified storage utility for Chrome extension and fallback to localStorage
 * Provides consistent API across environments with caching support
 */

type StorageValue = string | number | boolean | object | null;
type StorageItems = Record<string, StorageValue>;

// In-memory cache to reduce storage I/O
const cache = new Map<string, { value: any; timestamp: number }>();
const CACHE_TTL = 60000; // 1 minute cache

class StorageManager {
  private isChrome = typeof chrome !== 'undefined' && chrome.storage;

  /**
   * Get items from storage with optional caching
   */
  async get<T extends StorageItems>(keys: string[], useCache = true): Promise<Partial<T>> {
    if (useCache) {
      const cached = this.getFromCache<T>(keys);
      if (cached && Object.keys(cached).length === keys.length) {
        return cached;
      }
    }

    const result = await this.getFromStorage<T>(keys);
    
    if (useCache && result) {
      this.setCache(result as StorageItems);
    }
    
    return result;
  }

  /**
   * Set items in storage and update cache
   */
  async set(items: StorageItems): Promise<void> {
    await this.setToStorage(items);
    this.setCache(items);
  }

  /**
   * Remove items from storage and cache
   */
  async remove(keys: string[]): Promise<void> {
    if (this.isChrome) {
      await chrome.storage.local.remove(keys);
    } else {
      keys.forEach(key => localStorage.removeItem(key));
    }
    
    keys.forEach(key => cache.delete(key));
  }

  /**
   * Clear all storage and cache
   */
  async clear(): Promise<void> {
    if (this.isChrome) {
      await chrome.storage.local.clear();
    } else {
      localStorage.clear();
    }
    cache.clear();
  }

  /**
   * Clear expired cache entries
   */
  clearExpiredCache(): void {
    const now = Date.now();
    for (const [key, entry] of cache.entries()) {
      if (now - entry.timestamp > CACHE_TTL) {
        cache.delete(key);
      }
    }
  }

  /**
   * Invalidate specific cache keys
   */
  invalidateCache(keys: string[]): void {
    keys.forEach(key => cache.delete(key));
  }

  private async getFromStorage<T extends StorageItems>(keys: string[]): Promise<Partial<T>> {
    if (this.isChrome) {
      return new Promise((resolve) => {
        chrome.storage.local.get(keys, resolve as any);
      });
    } else {
      const result: Partial<T> = {};
      keys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value !== null) {
          try {
            (result as any)[key] = JSON.parse(value);
          } catch {
            (result as any)[key] = value;
          }
        }
      });
      return result;
    }
  }

  private async setToStorage(items: StorageItems): Promise<void> {
    if (this.isChrome) {
      return new Promise<void>((resolve) => {
        chrome.storage.local.set(items, resolve);
      });
    } else {
      Object.entries(items).forEach(([key, value]) => {
        localStorage.setItem(key, JSON.stringify(value));
      });
    }
  }

  private getFromCache<T extends StorageItems>(keys: string[]): Partial<T> | null {
    const now = Date.now();
    const result: Partial<T> = {};
    let allFound = true;

    for (const key of keys) {
      const cached = cache.get(key);
      if (!cached || now - cached.timestamp > CACHE_TTL) {
        allFound = false;
        break;
      }
      (result as any)[key] = cached.value;
    }

    return allFound ? result : null;
  }

  private setCache(items: StorageItems): void {
    const timestamp = Date.now();
    Object.entries(items).forEach(([key, value]) => {
      cache.set(key, { value, timestamp });
    });
  }
}

// Singleton instance
export const storage = new StorageManager();

// Auto-cleanup expired cache every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => storage.clearExpiredCache(), 300000);
}
