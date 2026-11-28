/**
 * @file repository-router.ts
 * @description Dynamic Repository Router mapping persistence queries to the active DatabaseProvider.
 * Swaps providers dynamically entirely from configuration without hardcoded logic paths.
 *
 * @architecture Persistence Query Routing
 * @cohesion High - Strictly maps and delegates abstract persistence operations.
 */

import { DatabaseProvider } from './database-provider';
import { JsonDatabaseProvider } from './providers/json-provider';
import { FirestoreDatabaseProvider } from './providers/firestore-provider';
import { PostgresDatabaseProvider } from './providers/postgres-provider';
import { ConfigManager } from '../config/config-manager';

export class RepositoryRouter implements DatabaseProvider {
  private static instance: RepositoryRouter;

  private constructor() {}

  public static getInstance(): RepositoryRouter {
    if (!RepositoryRouter.instance) {
      RepositoryRouter.instance = new RepositoryRouter();
    }
    return RepositoryRouter.instance;
  }

  /**
   * Resolves the active persistence provider strictly using system configuration.
   */
  public getActiveProvider(): DatabaseProvider {
    const config = ConfigManager.getInstance();
    const providerName = config.get('DB_PROVIDER', 'json').toLowerCase();

    switch (providerName) {
      case 'firestore':
        return FirestoreDatabaseProvider.getInstance();
      case 'postgres':
      case 'postgresql':
        return PostgresDatabaseProvider.getInstance();
      case 'json':
      default:
        return JsonDatabaseProvider.getInstance();
    }
  }

  public async initialize(): Promise<void> {
    await this.getActiveProvider().initialize();
  }

  public async connect(): Promise<void> {
    await this.getActiveProvider().connect();
  }

  public async disconnect(): Promise<void> {
    await this.getActiveProvider().disconnect();
  }

  public async health(): Promise<{
    status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
    latencyMs: number;
    details?: Record<string, any>;
  }> {
    return this.getActiveProvider().health();
  }

  public async beginTransaction(): Promise<string> {
    return this.getActiveProvider().beginTransaction();
  }

  public async commit(transactionId: string): Promise<void> {
    await this.getActiveProvider().commit(transactionId);
  }

  public async rollback(transactionId: string): Promise<void> {
    await this.getActiveProvider().rollback(transactionId);
  }

  public async find<T>(collection: string, query?: Record<string, any>): Promise<T[]> {
    return this.getActiveProvider().find<T>(collection, query);
  }

  public async findOne<T>(collection: string, query: Record<string, any>): Promise<T | null> {
    return this.getActiveProvider().findOne<T>(collection, query);
  }

  public async insert<T>(collection: string, data: T): Promise<T> {
    return this.getActiveProvider().insert<T>(collection, data);
  }

  public async update<T>(collection: string, query: Record<string, any>, data: Partial<T>): Promise<number> {
    return this.getActiveProvider().update<T>(collection, query, data);
  }

  public async delete(collection: string, query: Record<string, any>): Promise<number> {
    return this.getActiveProvider().delete(collection, query);
  }

  public async aggregate(collection: string, pipeline: any[]): Promise<any[]> {
    return this.getActiveProvider().aggregate(collection, pipeline);
  }

  public async backup(): Promise<string> {
    return this.getActiveProvider().backup();
  }

  public async restore(backupData: string): Promise<void> {
    await this.getActiveProvider().restore(backupData);
  }
}
