/**
 * @file api-stream.ts
 * @description Centralized deduplicated request engine & EventBus stream manager.
 * Guarantees ONE DATA SOURCE -> ONE EVENT -> MULTIPLE SUBSCRIBERS.
 * Eliminates duplicate network requests during mount and lifecycle events.
 */

import { notifyAuthRequired } from "./auth-required";

const inFlightMap = new Map<string, Promise<any>>();
const cacheMap = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL_MS = 2500; // 2.5 second deduplication window for fast re-mounts

/**
 * Executes a deduplicated GET fetch request.
 * If an identical request is currently in flight, returns the existing Promise.
 * If a request was completed within CACHE_TTL_MS, returns cached response.
 */
export async function dedupedFetch<T = any>(url: string, forceFresh = false): Promise<T> {
  const now = Date.now();

  if (!forceFresh && cacheMap.has(url)) {
    const cached = cacheMap.get(url)!;
    if (now - cached.timestamp < CACHE_TTL_MS) {
      return cached.data as T;
    }
  }

  if (inFlightMap.has(url)) {
    return inFlightMap.get(url) as Promise<T>;
  }

  const fetchPromise = (async () => {
    try {
      // K5: kirim cookie session same-origin secara eksplisit supaya
      // request terotentikasi setelah login Google OAuth.
      const res = await fetch(url, { credentials: "same-origin" });
      if (res.status === 401) {
        // K5: belum login — beri sinyal ke UI (banner "login Google dulu"),
        // jangan diam-diam mengembalikan data kosong.
        notifyAuthRequired();
        const err = new Error(`HTTP 401: ${res.statusText}`) as Error & { code?: string };
        err.code = "AUTH_REQUIRED";
        throw err;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      cacheMap.set(url, { data, timestamp: Date.now() });
      return data;
    } finally {
      inFlightMap.delete(url);
    }
  })();

  inFlightMap.set(url, fetchPromise);
  return fetchPromise;
}

/**
 * Clears cached entries or forces invalidation for a specific endpoint.
 */
export function invalidateCache(url?: string): void {
  if (url) {
    cacheMap.delete(url);
    inFlightMap.delete(url);
  } else {
    cacheMap.clear();
    inFlightMap.clear();
  }
}

/**
 * EventStream Subscriber Engine for client-side multi-subscriber updates.
 */
type StreamListener<T = any> = (data: T) => void;

class ClientEventStreamBus {
  private static instance: ClientEventStreamBus;
  private listeners: Map<string, Set<StreamListener>> = new Map();

  public static getInstance(): ClientEventStreamBus {
    if (!ClientEventStreamBus.instance) {
      ClientEventStreamBus.instance = new ClientEventStreamBus();
    }
    return ClientEventStreamBus.instance;
  }

  public subscribe<T = any>(event: string, callback: StreamListener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(callback);

    return () => {
      set.delete(callback);
      if (set.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  public emit<T = any>(event: string, data: T): void {
    const set = this.listeners.get(event);
    if (set) {
      set.forEach((cb) => {
        try {
          cb(data);
        } catch (err) {
          console.error(`[ClientEventStreamBus] Listener error for ${event}:`, err);
        }
      });
    }
  }

  public getListenerCount(event?: string): number {
    if (event) {
      return this.listeners.get(event)?.size || 0;
    }
    let total = 0;
    this.listeners.forEach((set) => {
      total += set.size;
    });
    return total;
  }
}

export const eventStreamBus = ClientEventStreamBus.getInstance();
