/**
 * @file publishing-job.ts
 * @description Publishing Job Model, State Machine, Types, and State Transition Rules for EAOS v2 Publishing Pipeline.
 */

export type PublishingJobStatus =
  | "QUEUED"
  | "VALIDATING"
  | "SCHEDULED"
  | "READY"
  | "PUBLISHING"
  | "PUBLISHED"
  | "FAILED"
  | "RETRYING"
  | "CANCELLED";

export type PublishingContentType = "VIDEO" | "SHORT_VIDEO" | "IMAGE" | "TEXT";

export interface PublishingContentPayload {
  title: string;
  body?: string;
  mediaUrl?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  simulateError?: string;
  simulateRetryable?: boolean;
}

export interface PublishingErrorInfo {
  message?: string;
  code?: string;
  timestamp?: string;
}

export interface ProviderResultMetadata {
  publishId?: string;
  publishedUrl?: string;
  timestamp?: string;
  raw?: Record<string, any>;
}

export interface PublishingJobRecord {
  jobId: string;
  workspaceId: string;
  channelId: string;
  providerId: string;
  contentType: PublishingContentType;
  contentPayload: PublishingContentPayload;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
  attemptCount: number;
  maxAttempts: number;
  currentStatus: PublishingJobStatus;
  errorInfo: PublishingErrorInfo | null;
  providerResultMetadata: ProviderResultMetadata | null;
  idempotencyKey?: string;
}

export interface PublishingAuditRecord {
  auditId: string;
  jobId: string;
  workspaceId: string;
  channelId: string;
  fromStatus: PublishingJobStatus;
  toStatus: PublishingJobStatus;
  reason: string;
  timestamp: string;
  actor: string;
}

// Explicit State Machine Rules
const ALLOWED_TRANSITIONS: Record<PublishingJobStatus, PublishingJobStatus[]> = {
  QUEUED: ["VALIDATING", "SCHEDULED", "CANCELLED", "FAILED"],
  VALIDATING: ["SCHEDULED", "READY", "FAILED", "CANCELLED"],
  SCHEDULED: ["SCHEDULED", "READY", "CANCELLED", "FAILED"],
  READY: ["PUBLISHING", "SCHEDULED", "CANCELLED", "FAILED"],
  PUBLISHING: ["PUBLISHED", "RETRYING", "FAILED"],
  RETRYING: ["READY", "PUBLISHING", "FAILED", "CANCELLED"],
  PUBLISHED: [], // Terminal
  FAILED: ["QUEUED", "VALIDATING", "SCHEDULED"], // Can be retried or rescheduled
  CANCELLED: ["QUEUED", "SCHEDULED"] // Can be re-queued or rescheduled
};

/**
 * Validates if a state transition is legal according to the explicit state machine.
 */
export function isValidStateTransition(from: PublishingJobStatus, to: PublishingJobStatus): boolean {
  if (from === to) return true;
  const allowed = ALLOWED_TRANSITIONS[from];
  return allowed ? allowed.includes(to) : false;
}

/**
 * Redacts credential strings or secrets from errors and payloads before persistence or API response.
 */
export function redactSecretText(text: string): string {
  if (!text) return "";
  let result = text;
  // Redact potential tokens/keys/passwords/secrets
  result = result.replace(/(api[_-]?key|secret|password|bearer|token|access[_-]?token)=["']?[^"'\s&]+["']?/gi, "$1=[REDACTED]");
  result = result.replace(/(AIzaSy|sk_live_|ghp_|xoxb-)[A-Za-z0-9_-]+/g, "[REDACTED_KEY]");
  return result;
}
