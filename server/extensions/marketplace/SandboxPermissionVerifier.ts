import * as path from 'path';
import { ExtensionPermission } from '../types';

export interface PermissionDecision {
  permission: string;
  category: 'filesystem' | 'network' | 'secret' | 'capability' | 'event' | 'unknown';
  allowed: boolean;
  reason: string;
  policyReference: string;
}

export class SandboxPermissionVerifier {
  private static instance: SandboxPermissionVerifier | null = null;

  // Platform policy constraints
  private static readonly APPROVED_SECRETS = new Set([
    'STRIPE_API_KEY',
    'YOUTUBE_API_KEY',
    'GEMINI_API_KEY',
    'DATABASE_URL',
    'SENDGRID_API_KEY'
  ]);

  private static readonly APPROVED_CAPABILITIES = new Set([
    'services',
    'logger',
    'events',
    'database',
    'hooks',
    'analytics',
    'auth'
  ]);

  private constructor() {}

  public static getInstance(): SandboxPermissionVerifier {
    if (!SandboxPermissionVerifier.instance) {
      SandboxPermissionVerifier.instance = new SandboxPermissionVerifier();
    }
    return SandboxPermissionVerifier.instance;
  }

  /**
   * Evaluates a requested permission and returns a deterministic decision.
   */
  public verifyPermission(permissionStr: string): PermissionDecision {
    if (!permissionStr || typeof permissionStr !== 'string') {
      return {
        permission: String(permissionStr),
        category: 'unknown',
        allowed: false,
        reason: 'Malformed permission string structure.',
        policyReference: 'EAOS-SEC-001'
      };
    }

    // 1. Filesystem Permissions (fs:)
    if (permissionStr.startsWith('fs:')) {
      const targetPath = permissionStr.substring(3).trim();
      return this.verifyFilesystemPermission(targetPath);
    }

    // 2. Network Permissions (network:)
    if (permissionStr.startsWith('network:')) {
      const targetDomain = permissionStr.substring(8).trim();
      return this.verifyNetworkPermission(targetDomain);
    }

    // 3. Secret Access Permissions (secret:)
    if (permissionStr.startsWith('secret:')) {
      const secretName = permissionStr.substring(7).trim();
      return this.verifySecretPermission(secretName);
    }

    // 4. Capability Permissions (capability:)
    if (permissionStr.startsWith('capability:')) {
      const capabilityName = permissionStr.substring(11).trim();
      return this.verifyCapabilityPermission(capabilityName);
    }

    // 5. Event Permissions (event:)
    if (permissionStr.startsWith('event:')) {
      const eventName = permissionStr.substring(6).trim();
      return {
        permission: permissionStr,
        category: 'event',
        allowed: true,
        reason: `Event access to "${eventName}" is permitted.`,
        policyReference: 'EAOS-SEC-006'
      };
    }

    // Fallback: Unknown Permission Type
    return {
      permission: permissionStr,
      category: 'unknown',
      allowed: false,
      reason: `Unknown permission prefix or format: "${permissionStr}"`,
      policyReference: 'EAOS-SEC-007'
    };
  }

  /**
   * Filesystem analysis
   */
  private verifyFilesystemPermission(targetPath: string): PermissionDecision {
    const rawPermission = `fs:${targetPath}`;

    if (targetPath === '*') {
      return {
        permission: rawPermission,
        category: 'filesystem',
        allowed: false,
        reason: 'Wildcard filesystem permission access is strictly prohibited.',
        policyReference: 'EAOS-SEC-FS-01'
      };
    }

    // Check path traversals & obvious bypass structures
    const normalized = path.normalize(targetPath);
    const lowerPath = targetPath.toLowerCase();

    const traversalPatterns = ['..', '../', '..\\'];
    if (traversalPatterns.some(pat => targetPath.includes(pat) || normalized.includes(pat))) {
      return {
        permission: rawPermission,
        category: 'filesystem',
        allowed: false,
        reason: 'Path traversal escape pattern detected.',
        policyReference: 'EAOS-SEC-FS-02'
      };
    }

    // Restricted system routes
    const restrictedDirs = ['/etc', '/root', '/proc', '/sys', '/dev', '/bin', '/sbin', '/usr', '/var'];
    if (restrictedDirs.some(dir => lowerPath.startsWith(dir) || normalized.startsWith(dir))) {
      return {
        permission: rawPermission,
        category: 'filesystem',
        allowed: false,
        reason: 'Access to critical system directories is strictly prohibited.',
        policyReference: 'EAOS-SEC-FS-03'
      };
    }

    // Allow path only if it belongs strictly within authorized data/ sandbox limits (unless specific override, which we reject by default)
    // For general testing, we allow paths starting with "data/" or relative paths inside the workspace that are safe.
    if (!targetPath.startsWith('data/') && !targetPath.startsWith('./data/') && !path.isAbsolute(targetPath)) {
      // Must target local data folder
      return {
        permission: rawPermission,
        category: 'filesystem',
        allowed: false,
        reason: `Path "${targetPath}" is outside authorized sandboxed directories. Filesystem access must reside inside "data/".`,
        policyReference: 'EAOS-SEC-FS-04'
      };
    }

    if (path.isAbsolute(targetPath)) {
      // Check absolute paths
      const resolvedWorkspace = path.resolve(process.cwd());
      const resolvedTarget = path.resolve(targetPath);
      if (!resolvedTarget.startsWith(resolvedWorkspace)) {
        return {
          permission: rawPermission,
          category: 'filesystem',
          allowed: false,
          reason: 'Absolute path points outside designated workspace directory.',
          policyReference: 'EAOS-SEC-FS-05'
        };
      }
    }

    return {
      permission: rawPermission,
      category: 'filesystem',
      allowed: true,
      reason: `Filesystem access within boundaries approved: "${targetPath}"`,
      policyReference: 'EAOS-SEC-FS-00'
    };
  }

  /**
   * Network domain analysis
   */
  private verifyNetworkPermission(domain: string): PermissionDecision {
    const rawPermission = `network:${domain}`;

    if (domain === '*') {
      return {
        permission: rawPermission,
        category: 'network',
        allowed: false,
        reason: 'Wildcard network permission access is strictly prohibited.',
        policyReference: 'EAOS-SEC-NET-01'
      };
    }

    const lowerDomain = domain.toLowerCase().trim();

    // Syntax validation
    const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-0][a-z0-9-]{0,61}[a-z0-9]$/i;
    if (!domainRegex.test(lowerDomain)) {
      return {
        permission: rawPermission,
        category: 'network',
        allowed: false,
        reason: `Syntactically invalid domain name: "${domain}"`,
        policyReference: 'EAOS-SEC-NET-02'
      };
    }

    // Localhost, private IPs and cloud metadata
    const privateTargets = [
      'localhost',
      '127.0.0.1',
      '::1',
      '169.254.169.254', // Metadata
      '0.0.0.0'
    ];

    if (privateTargets.some(tgt => lowerDomain.includes(tgt))) {
      return {
        permission: rawPermission,
        category: 'network',
        allowed: false,
        reason: 'Access to localhost, loopback, or cloud instance metadata targets is strictly prohibited.',
        policyReference: 'EAOS-SEC-NET-03'
      };
    }

    // Check private network IPs (e.g. 10.x, 192.168.x, 172.16.x)
    const privateIpRegex = /^(?:10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)$/;
    if (privateIpRegex.test(lowerDomain)) {
      return {
        permission: rawPermission,
        category: 'network',
        allowed: false,
        reason: 'Access to private local network IPs is strictly prohibited.',
        policyReference: 'EAOS-SEC-NET-04'
      };
    }

    return {
      permission: rawPermission,
      category: 'network',
      allowed: true,
      reason: `External network outbound domain "${domain}" is approved.`,
      policyReference: 'EAOS-SEC-NET-00'
    };
  }

  /**
   * Secret permission verification
   */
  private verifySecretPermission(secretName: string): PermissionDecision {
    const rawPermission = `secret:${secretName}`;

    if (secretName === '*') {
      return {
        permission: rawPermission,
        category: 'secret',
        allowed: false,
        reason: 'Wildcard secret permission access is strictly prohibited.',
        policyReference: 'EAOS-SEC-SEC-01'
      };
    }

    if (!SandboxPermissionVerifier.APPROVED_SECRETS.has(secretName)) {
      return {
        permission: rawPermission,
        category: 'secret',
        allowed: false,
        reason: `Requested secret "${secretName}" is not approved under platform whitelist declarations.`,
        policyReference: 'EAOS-SEC-SEC-02'
      };
    }

    return {
      permission: rawPermission,
      category: 'secret',
      allowed: true,
      reason: `Access to approved platform secret "${secretName}" is authorized.`,
      policyReference: 'EAOS-SEC-SEC-00'
    };
  }

  /**
   * Capability verification
   */
  private verifyCapabilityPermission(capabilityName: string): PermissionDecision {
    const rawPermission = `capability:${capabilityName}`;

    if (capabilityName === '*') {
      return {
        permission: rawPermission,
        category: 'capability',
        allowed: false,
        reason: 'Wildcard capability permissions are prohibited.',
        policyReference: 'EAOS-SEC-CAP-01'
      };
    }

    if (!SandboxPermissionVerifier.APPROVED_CAPABILITIES.has(capabilityName)) {
      return {
        permission: rawPermission,
        category: 'capability',
        allowed: false,
        reason: `Capability "${capabilityName}" is unknown/unsupported by the platform.`,
        policyReference: 'EAOS-SEC-CAP-02'
      };
    }

    return {
      permission: rawPermission,
      category: 'capability',
      allowed: true,
      reason: `Capability "${capabilityName}" is validated and sandbox-compatible.`,
      policyReference: 'EAOS-SEC-CAP-00'
    };
  }
}
