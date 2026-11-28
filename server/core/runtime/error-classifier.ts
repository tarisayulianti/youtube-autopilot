/**
 * Error Classification & Analysis Engine
 * Categorizes system errors across 10 enterprise domains.
 */

export type ErrorCategory = 
  | "OAuth"
  | "API"
  | "Telemetry"
  | "Validation"
  | "Network"
  | "AI"
  | "Database"
  | "Filesystem"
  | "Runtime"
  | "Unknown";

export interface SystemErrorRecord {
  id: string;
  category: ErrorCategory;
  message: string;
  source: string;
  timestamp: string;
  stack?: string;
  resolved: boolean;
}

export interface ErrorStatistics {
  totalErrors: number;
  byCategory: Record<ErrorCategory, number>;
  recentErrors: SystemErrorRecord[];
  resolutionRate: number;
}

class ErrorClassifier {
  private errors: SystemErrorRecord[] = [];
  private maxLogSize = 500;

  public classifyAndLog(error: Error | string, categoryHint?: ErrorCategory, source: string = "system"): SystemErrorRecord {
    const message = typeof error === "string" ? error : error.message;
    const stack = typeof error === "object" ? error.stack : undefined;
    const category = categoryHint || this.detectCategory(message, stack);

    const record: SystemErrorRecord = {
      id: `err_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      category,
      message,
      source,
      timestamp: new Date().toISOString(),
      stack,
      resolved: false,
    };

    this.errors.unshift(record);
    if (this.errors.length > this.maxLogSize) {
      this.errors.pop();
    }

    return record;
  }

  private detectCategory(message: string, stack?: string): ErrorCategory {
    const text = `${message} ${stack || ""}`.toLowerCase();
    if (text.includes("oauth") || text.includes("token") || text.includes("auth") || text.includes("credential")) return "OAuth";
    if (text.includes("telemetry") || text.includes("eventbus") || text.includes("ingest")) return "Telemetry";
    if (text.includes("validation") || text.includes("schema") || text.includes("invalid")) return "Validation";
    if (text.includes("network") || text.includes("fetch") || text.includes("econnrefused") || text.includes("socket")) return "Network";
    if (text.includes("ai") || text.includes("gemini") || text.includes("prompt") || text.includes("model")) return "AI";
    if (text.includes("db") || text.includes("database") || text.includes("sql") || text.includes("sqlite")) return "Database";
    if (text.includes("file") || text.includes("enoent") || text.includes("path")) return "Filesystem";
    if (text.includes("api") || text.includes("http") || text.includes("500") || text.includes("404")) return "API";
    if (text.includes("typeerror") || text.includes("rangeerror") || text.includes("runtime")) return "Runtime";
    return "Unknown";
  }

  public getStatistics(): ErrorStatistics {
    const categories: ErrorCategory[] = [
      "OAuth", "API", "Telemetry", "Validation", "Network", "AI", "Database", "Filesystem", "Runtime", "Unknown"
    ];

    const byCategory = categories.reduce((acc, cat) => {
      acc[cat] = 0;
      return acc;
    }, {} as Record<ErrorCategory, number>);

    this.errors.forEach((err) => {
      byCategory[err.category] = (byCategory[err.category] || 0) + 1;
    });

    const resolvedCount = this.errors.filter((e) => e.resolved).length;
    const total = this.errors.length;

    return {
      totalErrors: total,
      byCategory,
      recentErrors: this.errors.slice(0, 20),
      resolutionRate: total > 0 ? Math.round((resolvedCount / total) * 100) : 100,
    };
  }

  public resolveError(id: string): boolean {
    const err = this.errors.find((e) => e.id === id);
    if (err) {
      err.resolved = true;
      return true;
    }
    return false;
  }
}

export const errorClassifier = new ErrorClassifier();
