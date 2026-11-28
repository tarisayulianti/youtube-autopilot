/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * API Versioning Engine
 */

export interface ApiVersionSpec {
  version: 'v1' | 'v2' | 'latest';
  releaseDate: string;
  status: 'supported' | 'deprecated' | 'preview';
  deprecationNotice?: string;
  sunsetDate?: string;
}

export class ApiVersioningEngine {
  private static versions: Record<string, ApiVersionSpec> = {
    v1: {
      version: 'v1',
      releaseDate: '2026-01-15',
      status: 'supported'
    },
    v2: {
      version: 'v2',
      releaseDate: '2026-06-01',
      status: 'supported',
      deprecationNotice: 'v1 endpoints will remain supported. v2 introduces streaming GraphQL & gRPC bridges.'
    },
    latest: {
      version: 'latest',
      releaseDate: '2026-08-01',
      status: 'preview'
    }
  };

  public static getSupportedVersions(): ApiVersionSpec[] {
    return Object.values(this.versions);
  }

  public static getVersion(v: string): ApiVersionSpec {
    return this.versions[v] || this.versions['v1'];
  }

  public static normalizeVersionHeader(headerValue?: string): string {
    if (!headerValue) return 'v1';
    const clean = headerValue.trim().toLowerCase();
    if (clean === 'v2' || clean === '2') return 'v2';
    if (clean === 'latest') return 'latest';
    return 'v1';
  }

  public static buildVersionHeaders(v: string): Record<string, string> {
    const spec = this.getVersion(v);
    const headers: Record<string, string> = {
      'X-API-Version': spec.version,
      'X-API-Release-Date': spec.releaseDate,
      'X-API-Status': spec.status
    };

    if (spec.deprecationNotice) {
      headers['X-API-Deprecation-Warning'] = spec.deprecationNotice;
    }

    return headers;
  }
}
