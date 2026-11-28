import { ExtensionEvent } from '../types';

export type EventBridgeListener = (event: ExtensionEvent) => void | Promise<void>;

export class EventBridge {
  private static instance: EventBridge;
  private listeners: Map<string, Set<EventBridgeListener>> = new Map();
  private wildcardListeners: Set<EventBridgeListener> = new Set();

  private constructor() {}

  public static getInstance(): EventBridge {
    if (!EventBridge.instance) {
      EventBridge.instance = new EventBridge();
    }
    return EventBridge.instance;
  }

  public subscribe(eventType: string, listener: EventBridgeListener): () => void {
    if (eventType === '*') {
      this.wildcardListeners.add(listener);
      return () => {
        this.wildcardListeners.delete(listener);
      };
    }

    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }

    const set = this.listeners.get(eventType)!;
    set.add(listener);

    return () => {
      set.delete(listener);
      if (set.size === 0) {
        this.listeners.delete(eventType);
      }
    };
  }

  public emit(event: ExtensionEvent): void {
    // 1. Notify specific listeners
    const set = this.listeners.get(event.type);
    if (set) {
      for (const listener of set) {
        this.safelyNotify(listener, event);
      }
    }

    // 2. Notify wildcard listeners
    for (const listener of this.wildcardListeners) {
      this.safelyNotify(listener, event);
    }
  }

  private safelyNotify(listener: EventBridgeListener, event: ExtensionEvent): void {
    try {
      const result = listener(event);
      if (result instanceof Promise) {
        result.catch(err => {
          console.error(`[EventBridge] Async listener error for event "${event.type}" from "${event.source}":`, err);
        });
      }
    } catch (err) {
      console.error(`[EventBridge] Sync listener error for event "${event.type}" from "${event.source}":`, err);
    }
  }

  public clear(): void {
    this.listeners.clear();
    this.wildcardListeners.clear();
  }
}
