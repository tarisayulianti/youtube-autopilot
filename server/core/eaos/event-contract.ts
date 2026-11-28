/**
 * @file event-contract.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Event Contract.
 * Defines the strict, single standard message payload schema for all event-driven communications.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Strict type representation of enterprise events.
 * @coupling Low - Zero dependencies on external networks.
 *
 * Purpose:
 *   Guarantees that all events within the system conform to a single structured contract, enabling transparent tracing, routing, replaying, and auditing.
 *
 * Responsibilities:
 *   - Define the EnterpriseEvent interface.
 *   - Provide verification and factory builders for standardized events.
 *
 * Dependencies:
 *   - None.
 *
 * Lifecycle:
 *   - Immutable once constructed. Transmitted over EventDispatcher.
 *
 * Integration Notes:
 *   - All systems (Runtimes, Agents, Kernel) must publish and subscribe to objects satisfying this contract.
 *
 * Future Extension Notes:
 *   - Easily serializable to JSON for Pub/Sub, Kafka, or RabbitMQ cluster topologies.
 */

export interface EnterpriseEvent<TPayload = any> {
  id: string;
  type: string;
  version: string;
  source: string;
  target: string;
  timestamp: Date;
  payload: TPayload;
  metadata: Record<string, any>;
  correlationId: string;
  causationId: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  retryCount: number;
}

export function createEnterpriseEvent<T = any>(params: {
  type: string;
  source: string;
  payload: T;
  target?: string;
  version?: string;
  correlationId?: string;
  causationId?: string;
  priority?: 'low' | 'normal' | 'high' | 'critical';
  metadata?: Record<string, any>;
  id?: string;
  timestamp?: Date;
  retryCount?: number;
}): EnterpriseEvent<T> {
  const id = params.id || `evt_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
  return {
    id,
    type: params.type,
    version: params.version || '1.0.0',
    source: params.source,
    target: params.target || '*',
    timestamp: params.timestamp || new Date(),
    payload: params.payload,
    metadata: params.metadata || {},
    correlationId: params.correlationId || id,
    causationId: params.causationId || id,
    priority: params.priority || 'normal',
    retryCount: params.retryCount || 0,
  };
}
