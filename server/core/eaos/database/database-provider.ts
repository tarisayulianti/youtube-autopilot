/**
 * @file database-provider.ts
 * @description Master Database Provider Abstraction for EAOS v2.
 * Declares the standard interface implemented by all persistent storage providers.
 *
 * @architecture Enterprise Abstract Persistence Layer
 * @cohesion High - Strictly focuses on abstract database operations.
 */

export interface DatabaseProvider {
  /**
   * Performs initial setup of database connections, drivers, or schemas.
   */
  initialize(): Promise<void>;

  /**
   * Opens active database connections or connection pools.
   */
  connect(): Promise<void>;

  /**
   * Closes active connections gracefully.
   */
  disconnect(): Promise<void>;

  /**
   * Evaluates the health and latency profile of the storage engine.
   */
  health(): Promise<{
    status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
    latencyMs: number;
    details?: Record<string, any>;
  }>;

  /**
   * Starts a transaction block and returns an identifier.
   */
  beginTransaction(): Promise<string>;

  /**
   * Commits updates executed within a transaction.
   */
  commit(transactionId: string): Promise<void>;

  /**
   * Rolls back updates executed within a transaction.
   */
  rollback(transactionId: string): Promise<void>;

  /**
   * Queries records matching a filter predicate.
   */
  find<T>(collection: string, query?: Record<string, any>): Promise<T[]>;

  /**
   * Retrieves a single record matching a filter predicate.
   */
  findOne<T>(collection: string, query: Record<string, any>): Promise<T | null>;

  /**
   * Inserts a record into the database.
   */
  insert<T>(collection: string, data: T): Promise<T>;

  /**
   * Updates existing records matching a filter predicate.
   */
  update<T>(collection: string, query: Record<string, any>, data: Partial<T>): Promise<number>;

  /**
   * Deletes records matching a filter predicate.
   */
  delete(collection: string, query: Record<string, any>): Promise<number>;

  /**
   * Runs an analytical aggregation pipeline against a collection.
   */
  aggregate(collection: string, pipeline: any[]): Promise<any[]>;

  /**
   * Creates a backup serialization string of current data.
   */
  backup(): Promise<string>;

  /**
   * Restores data from a backup serialization string.
   */
  restore(backupData: string): Promise<void>;
}
