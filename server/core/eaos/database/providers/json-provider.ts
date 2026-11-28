/**
 * @file json-provider.ts
 * @description JSON Database Provider wrapping the existing app_db.json file persistence.
 * Implements DatabaseProvider interface securely with zero-dependency queries and transactions.
 *
 * @architecture Persistence Provider Adapter
 * @cohesion High - Strictly maps JSON local storage transactions and operations.
 */

import { DatabaseProvider } from '../database-provider';
import { getDB, saveDB, DatabaseStructure } from '../../../../db';
import fs from 'fs';
import path from 'path';

export class JsonDatabaseProvider implements DatabaseProvider {
  private static instance: JsonDatabaseProvider;
  private isConnected = false;
  private activeTransactions: Map<string, DatabaseStructure> = new Map();

  private constructor() {}

  public static getInstance(): JsonDatabaseProvider {
    if (!JsonDatabaseProvider.instance) {
      JsonDatabaseProvider.instance = new JsonDatabaseProvider();
    }
    return JsonDatabaseProvider.instance;
  }

  public async initialize(): Promise<void> {
    // Already bootstrapped by the server initialization
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  public async connect(): Promise<void> {
    this.isConnected = true;
  }

  public async disconnect(): Promise<void> {
    this.isConnected = false;
  }

  public async health(): Promise<{
    status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
    latencyMs: number;
    details?: Record<string, any>;
  }> {
    const start = Date.now();
    try {
      // Validate readability
      getDB();
      const latencyMs = Date.now() - start;
      return {
        status: 'HEALTHY',
        latencyMs,
        details: {
          connected: this.isConnected,
          dbSize: fs.existsSync(path.join(process.cwd(), 'data', 'app_db.json'))
            ? fs.statSync(path.join(process.cwd(), 'data', 'app_db.json')).size
            : 0
        }
      };
    } catch (err: any) {
      return {
        status: 'UNHEALTHY',
        latencyMs: Date.now() - start,
        details: { error: err.message }
      };
    }
  }

  public async beginTransaction(): Promise<string> {
    const txId = `tx_${Math.random().toString(36).substring(2, 11)}`;
    // Deep clone the DB state for transactional isolation
    const snapshot = JSON.parse(JSON.stringify(getDB()));
    this.activeTransactions.set(txId, snapshot);
    return txId;
  }

  public async commit(transactionId: string): Promise<void> {
    const snapshot = this.activeTransactions.get(transactionId);
    if (!snapshot) {
      throw new Error(`[JsonProvider] Transaction not found or already closed: ${transactionId}`);
    }
    saveDB(snapshot);
    this.activeTransactions.delete(transactionId);
  }

  public async rollback(transactionId: string): Promise<void> {
    if (!this.activeTransactions.has(transactionId)) {
      throw new Error(`[JsonProvider] Transaction not found or already closed: ${transactionId}`);
    }
    this.activeTransactions.delete(transactionId);
  }

  private matches(record: any, query?: Record<string, any>): boolean {
    if (!query) return true;
    for (const key of Object.keys(query)) {
      if (record[key] !== query[key]) {
        return false;
      }
    }
    return true;
  }

  public async find<T>(collection: string, query?: Record<string, any>): Promise<T[]> {
    const db = getDB();
    const target = db[collection as keyof DatabaseStructure];

    if (!target) {
      return [];
    }

    if (Array.isArray(target)) {
      const records = target.filter((record: any) => this.matches(record, query));
      return JSON.parse(JSON.stringify(records)) as T[];
    }

    // Single item collection fallback
    if (this.matches(target, query)) {
      return [JSON.parse(JSON.stringify(target))] as T[];
    }

    return [];
  }

  public async findOne<T>(collection: string, query: Record<string, any>): Promise<T | null> {
    const results = await this.find<T>(collection, query);
    return results.length > 0 ? results[0] : null;
  }

  public async insert<T>(collection: string, data: T): Promise<T> {
    const db = getDB();
    const target = db[collection as keyof DatabaseStructure];

    const record = JSON.parse(JSON.stringify(data));
    if (!record.id) {
      record.id = `ent_${Math.random().toString(36).substring(2, 11)}`;
    }

    if (Array.isArray(target)) {
      target.push(record);
    } else {
      (db as any)[collection] = record;
    }

    saveDB(db);
    return record as T;
  }

  public async update<T>(collection: string, query: Record<string, any>, data: Partial<T>): Promise<number> {
    const db = getDB();
    const target = db[collection as keyof DatabaseStructure];
    let updatedCount = 0;

    if (!target) {
      return 0;
    }

    if (Array.isArray(target)) {
      for (let i = 0; i < target.length; i++) {
        if (this.matches(target[i], query)) {
          target[i] = { ...target[i], ...data };
          updatedCount++;
        }
      }
    } else {
      if (this.matches(target, query)) {
        (db as any)[collection] = { ...target, ...data };
        updatedCount = 1;
      }
    }

    if (updatedCount > 0) {
      saveDB(db);
    }

    return updatedCount;
  }

  public async delete(collection: string, query: Record<string, any>): Promise<number> {
    const db = getDB();
    const target = db[collection as keyof DatabaseStructure];
    let deletedCount = 0;

    if (!target) {
      return 0;
    }

    if (Array.isArray(target)) {
      const originalLength = target.length;
      const filtered = target.filter((record: any) => {
        const isMatch = this.matches(record, query);
        if (isMatch) deletedCount++;
        return !isMatch;
      });

      if (deletedCount > 0) {
        (db as any)[collection] = filtered;
        saveDB(db);
      }
    } else {
      if (this.matches(target, query)) {
        delete (db as any)[collection];
        deletedCount = 1;
        saveDB(db);
      }
    }

    return deletedCount;
  }

  public async aggregate(collection: string, pipeline: any[]): Promise<any[]> {
    // Very simple fallback: find and return the records for simple metric summing in analytical layers
    const records = await this.find<any>(collection);
    return records;
  }

  public async backup(): Promise<string> {
    const db = getDB();
    return JSON.stringify(db, null, 2);
  }

  public async restore(backupData: string): Promise<void> {
    const parsed = JSON.parse(backupData) as DatabaseStructure;
    saveDB(parsed);
  }
}
