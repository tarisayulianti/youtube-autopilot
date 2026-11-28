/**
 * @file repository.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Data Abstraction Repository.
 * Decouples the application's business modules from direct file-system operations (JSON app_db.json),
 * exposing clean unified CRUD interfaces that allow future seamless pluggability of relational
 * (Cloud SQL / PostgreSQL) or cloud-hosted database systems.
 *
 * @architecture Repository Abstraction Pattern
 * @cohesion High - Governs database persistence mapping interfaces.
 * @coupling Low - Interfaces are abstract, concrete implementation wraps legacy getDB/saveDB.
 */

import { getDB, saveDB, DatabaseStructure } from "../../db";

export interface IRepository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<T>;
  delete(id: string): Promise<boolean>;
}

// Concrete Base Repository wrapping our legacy JSON app_db storage
export class JsonLegacyRepository<K extends keyof DatabaseStructure, T extends { id?: string; [key: string]: any }> 
  implements IRepository<T> {
  
  constructor(protected key: K) {}

  public async findById(id: string): Promise<T | null> {
    const db = getDB();
    const collection = db[this.key];
    if (Array.isArray(collection)) {
      const found = collection.find((item: any) => item.id === id);
      return found ? { ...found } as unknown as T : null;
    }
    // Handle single object properties (like 'channel')
    if (collection && (collection as any).id === id) {
      return { ...collection } as unknown as T;
    }
    return null;
  }

  public async findAll(): Promise<T[]> {
    const db = getDB();
    const collection = db[this.key];
    if (Array.isArray(collection)) {
      return [...collection] as unknown as T[];
    }
    return collection ? [collection as unknown as T] : [];
  }

  public async save(entity: T): Promise<T> {
    const db = getDB();
    const collection = db[this.key];

    // Auto-generate ID if missing and it's an array element
    if (Array.isArray(collection) && !entity.id) {
      entity.id = `ent_${Math.random().toString(36).substring(2, 11)}`;
    }

    if (Array.isArray(collection)) {
      const idx = collection.findIndex((item: any) => item.id === entity.id);
      if (idx !== -1) {
        collection[idx] = { ...collection[idx], ...entity };
      } else {
        collection.push(entity as any);
      }
    } else {
      // Single object property (like 'channel')
      db[this.key] = { ...collection, ...entity } as any;
    }

    saveDB(db);
    return entity;
  }

  public async delete(id: string): Promise<boolean> {
    const db = getDB();
    const collection = db[this.key];

    if (Array.isArray(collection)) {
      const origLength = collection.length;
      const filtered = collection.filter((item: any) => item.id !== id);
      if (filtered.length !== origLength) {
        db[this.key] = filtered as any;
        saveDB(db);
        return true;
      }
    }
    return false;
  }
}

// Specialized repositories for existing schema types to support type safety
export class ChannelRepository extends JsonLegacyRepository<'channel', DatabaseStructure['channel']> {
  constructor() {
    super('channel');
  }

  public async getActiveChannel(): Promise<DatabaseStructure['channel']> {
    const db = getDB();
    return db.channel;
  }
}

export class VideoRepository extends JsonLegacyRepository<'videos', DatabaseStructure['videos'][number]> {
  constructor() {
    super('videos');
  }
}

export class ScriptRepository extends JsonLegacyRepository<'scripts', DatabaseStructure['scripts'][number]> {
  constructor() {
    super('scripts');
  }
}

export class RecommendationRepository extends JsonLegacyRepository<'recommendations', DatabaseStructure['recommendations'][number]> {
  constructor() {
    super('recommendations');
  }
}
