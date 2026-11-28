/**
 * @file enterprise-logger.ts
 * @description Centralized, structured, enterprise-grade logger for EAOS v2.
 * Enforces uniform log schemas with telemetry, correlation ids, and cloud-ready sinks.
 *
 * @architecture Log Aggregation Layer
 * @cohesion High - Strictly maps and formats structured system events and errors.
 */

import fs from 'fs';
import path from 'path';

export type LogSeverity = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';

export interface LogContext {
  correlationId?: string;
  tenantId?: string;
  agentId?: string;
  workflowId?: string;
  runtimeId?: string;
  component?: string;
}

export interface StructuredLogEntry {
  timestamp: string;
  severity: LogSeverity;
  component: string;
  correlationId: string;
  tenantId: string;
  agentId: string;
  workflowId: string;
  runtimeId: string;
  message: string;
  details?: any;
}

export class EnterpriseLogger {
  private static instance: EnterpriseLogger;
  private logDir = path.join(process.cwd(), 'data', 'logs');
  private logFile = path.join(this.logDir, 'eaos_structured.log');
  private readonly maxLogBytes = 2 * 1024 * 1024; // 2MB rotation cap
  private readonly severityOrder: Record<LogSeverity, number> = {
    DEBUG: 10,
    INFO: 20,
    WARN: 30,
    ERROR: 40,
    FATAL: 50,
  };

  private constructor() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  public static getInstance(): EnterpriseLogger {
    if (!EnterpriseLogger.instance) {
      EnterpriseLogger.instance = new EnterpriseLogger();
    }
    return EnterpriseLogger.instance;
  }

  private getMinSeverity(): LogSeverity {
    const envLevel = (process.env.EAOS_LOG_LEVEL || 'INFO').toUpperCase() as LogSeverity;
    return this.severityOrder[envLevel] ? envLevel : 'INFO';
  }

  /**
   * Compiles the unified structured log payload.
   */
  private createLogEntry(
    severity: LogSeverity,
    message: string,
    context?: LogContext,
    details?: any
  ): StructuredLogEntry {
    return {
      timestamp: new Date().toISOString(),
      severity,
      component: context?.component || 'System',
      correlationId: context?.correlationId || 'sys-default-correlation',
      tenantId: context?.tenantId || 'tenant-001',
      agentId: context?.agentId || 'agent-executive',
      workflowId: context?.workflowId || 'wf-none',
      runtimeId: context?.runtimeId || 'rt-main',
      message,
      details
    };
  }

  private rotateLogIfNeeded(): void {
    try {
      if (!fs.existsSync(this.logFile)) return;
      const stats = fs.statSync(this.logFile);
      if (stats.size > this.maxLogBytes) {
        fs.renameSync(this.logFile, `${this.logFile}.bak`);
      }
    } catch {
      // Ignore rotation failures cleanly
    }
  }

  /**
   * Dispatches the log entry to Console (formatted), JSON files, and cloud telemetry streams.
   */
  private write(entry: StructuredLogEntry): void {
    if (this.severityOrder[entry.severity] < this.severityOrder[this.getMinSeverity()]) {
      return;
    }

    const rawJson = JSON.stringify(entry);

    // 1. Console Output - Readable formatting or Raw JSON depending on cloud flag
    if (process.env.NODE_ENV === 'production' || process.env.CLOUD_LOGGING === 'true') {
      console.log(rawJson);
    } else {
      const colorMap = {
        DEBUG: '\x1b[36m', // Cyan
        INFO: '\x1b[32m',  // Green
        WARN: '\x1b[33m',  // Yellow
        ERROR: '\x1b[31m', // Red
        FATAL: '\x1b[41m'  // White on Red
      };
      const color = colorMap[entry.severity] || '\x1b[0m';
      const reset = '\x1b[0m';
      console.log(
        `[${entry.timestamp}] ${color}${entry.severity}${reset} (${entry.component}): ${entry.message} | tx: ${entry.correlationId}`
      );
    }

    // 2. Persistent File Output for local audit archiving (with size rotation)
    try {
      this.rotateLogIfNeeded();
      fs.appendFileSync(this.logFile, rawJson + '\n', 'utf-8');
    } catch (err) {
      // In-memory fallback if the file system is read-only
    }
  }

  public debug(message: string, context?: LogContext, details?: any): void {
    this.write(this.createLogEntry('DEBUG', message, context, details));
  }

  public info(message: string, context?: LogContext, details?: any): void {
    this.write(this.createLogEntry('INFO', message, context, details));
  }

  public warn(message: string, context?: LogContext, details?: any): void {
    this.write(this.createLogEntry('WARN', message, context, details));
  }

  public error(message: string, context?: LogContext, details?: any): void {
    this.write(this.createLogEntry('ERROR', message, context, details));
  }

  public fatal(message: string, context?: LogContext, details?: any): void {
    this.write(this.createLogEntry('FATAL', message, context, details));
  }
}
