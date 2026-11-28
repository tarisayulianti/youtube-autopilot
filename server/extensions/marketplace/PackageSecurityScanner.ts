import * as fs from 'fs';
import * as path from 'path';
import { ExtensionManifest } from '../types';
import { SandboxPermissionVerifier, PermissionDecision } from './SandboxPermissionVerifier';
import { getDB, saveDB } from '../../db';

export interface SecurityScanResult {
  packageId: string;
  version: string;
  status: 'SAFE' | 'WARNING' | 'REJECTED';
  scannedAt: string;
  manifestDecision: 'APPROVED' | 'REJECTED';
  permissionDecisions: PermissionDecision[];
  filesystemIssues: string[];
  networkIssues: string[];
  secretIssues: string[];
  dependencyIssues: string[];
  sandboxIssues: string[];
  overallReason: string;
}

export class PackageSecurityScanner {
  private static instance: PackageSecurityScanner | null = null;
  
  // Simulated revoked/banned dependencies database
  private static readonly REVOKED_DEPENDENCIES = new Set([
    'malicious-logger',
    'com.attacker.backdoor',
    'easy-crypto-bypass',
    'banned-plugin-dep',
    'unsafe-evaluator'
  ]);

  private constructor() {}

  public static getInstance(): PackageSecurityScanner {
    if (!PackageSecurityScanner.instance) {
      PackageSecurityScanner.instance = new PackageSecurityScanner();
    }
    return PackageSecurityScanner.instance;
  }

  /**
   * Sequentially scans a staged marketplace package and evaluates security integrity.
   */
  public async scanPackage(manifest: ExtensionManifest, stagedPath: string): Promise<SecurityScanResult> {
    const packageId = manifest.id;
    const version = manifest.version;
    const scannedAt = new Date().toISOString();

    const result: SecurityScanResult = {
      packageId,
      version,
      status: 'SAFE',
      scannedAt,
      manifestDecision: 'APPROVED',
      permissionDecisions: [],
      filesystemIssues: [],
      networkIssues: [],
      secretIssues: [],
      dependencyIssues: [],
      sandboxIssues: [],
      overallReason: ''
    };

    try {
      // 1. MANIFEST SECURITY
      this.evaluateManifestSecurity(manifest, result);
      if (result.manifestDecision === 'REJECTED') {
        result.status = 'REJECTED';
        result.overallReason = 'Rejected due to critical manifest structure or metadata violation.';
        this.writeAuditRecord(result);
        return result;
      }

      // 2. PERMISSION EVALUATION (Filesystem, Network, Secrets, Capabilities, Events)
      this.evaluatePermissions(manifest, result);

      // If any individual permission was rejected, the entire scan is REJECTED
      const hasRejectedPermission = result.permissionDecisions.some(dec => !dec.allowed);
      if (hasRejectedPermission) {
        result.status = 'REJECTED';
        result.overallReason = 'Rejected due to unauthorized permission requested in manifest: ' +
          result.permissionDecisions
            .filter(dec => !dec.allowed)
            .map(dec => `[${dec.category}] ${dec.permission}: ${dec.reason}`)
            .join('; ');
        this.writeAuditRecord(result);
        return result;
      }

      // 3. FILESYSTEM CODE INTEGRITY SCANNING
      this.evaluateFilesystemSafety(stagedPath, manifest, result);

      // 4. NETWORK & DOMAIN PATTERN SCANNING
      this.evaluateNetworkSafety(stagedPath, manifest, result);

      // 5. SECRET PATTERN SCANNING
      this.evaluateSecretSafety(stagedPath, manifest, result);

      // 6. DEPENDENCY INTEGRITY SCANNING
      this.evaluateDependencySafety(manifest, result);

      // 7. SANDBOX COMPATIBILITY EVALUATION
      this.evaluateSandboxCompatibility(manifest, result);

      // Determine final state
      if (
        result.filesystemIssues.some(issue => issue.startsWith('REJECTED:')) ||
        result.networkIssues.some(issue => issue.startsWith('REJECTED:')) ||
        result.secretIssues.some(issue => issue.startsWith('REJECTED:')) ||
        result.dependencyIssues.some(issue => issue.startsWith('REJECTED:')) ||
        result.sandboxIssues.some(issue => issue.startsWith('REJECTED:'))
      ) {
        result.status = 'REJECTED';
        result.overallReason = 'Rejected due to active source code, dependency, or sandbox boundary violations.';
      } else if (
        result.filesystemIssues.length > 0 ||
        result.networkIssues.length > 0 ||
        result.secretIssues.length > 0 ||
        result.dependencyIssues.length > 0 ||
        result.sandboxIssues.length > 0 ||
        manifest.permissions.some(p => p.startsWith('secret:') || p.startsWith('network:'))
      ) {
        // Safe permissions but requests active network or secret resources
        result.status = 'WARNING';
        result.overallReason = 'Package is functional but contains sensitive operations. Audit diagnostics appended.';
      } else {
        result.status = 'SAFE';
        result.overallReason = 'Package cleared all scanning checks with zero safety warnings.';
      }

      this.writeAuditRecord(result);
      return result;

    } catch (err: any) {
      result.status = 'REJECTED';
      result.overallReason = `Critical scanning engine crash: ${err.message}`;
      this.writeAuditRecord(result);
      return result;
    }
  }

  /**
   * Pipeline 1: Manifest Integrity
   */
  private evaluateManifestSecurity(manifest: ExtensionManifest, result: SecurityScanResult): void {
    if (!manifest.id || !manifest.version || !manifest.entry) {
      result.manifestDecision = 'REJECTED';
      return;
    }
    
    // Check for standard security exclusions: no raw script injection properties, etc.
    const illegalKeys = ['runScript', 'execCommand', 'preInstallScript', 'postInstallScript', 'bypassSandbox'];
    const manifestKeys = Object.keys(manifest);
    if (illegalKeys.some(key => manifestKeys.includes(key))) {
      result.manifestDecision = 'REJECTED';
      result.overallReason = 'Manifest includes forbidden lifecycle or execution hooks.';
    }
  }

  /**
   * Pipeline 2: Permissions Evaluation
   */
  private evaluatePermissions(manifest: ExtensionManifest, result: SecurityScanResult): void {
    const verifier = SandboxPermissionVerifier.getInstance();
    const permissions = manifest.permissions || [];

    for (const permission of permissions) {
      const decision = verifier.verifyPermission(permission);
      result.permissionDecisions.push(decision);
    }
  }

  /**
   * Pipeline 3: Filesystem Code Analysis
   */
  private evaluateFilesystemSafety(stagedPath: string, manifest: ExtensionManifest, result: SecurityScanResult): void {
    if (!fs.existsSync(stagedPath)) {
      result.filesystemIssues.push('REJECTED: Staged package directory does not exist.');
      return;
    }

    const files = this.getAllFilesRecursive(stagedPath);

    for (const file of files) {
      const relative = path.relative(stagedPath, file);
      
      // Prevent directory path traversal in file paths
      if (relative.includes('..') || path.isAbsolute(relative)) {
        result.filesystemIssues.push(`REJECTED: Directory path traversal attempt in file structure: "${relative}"`);
        continue;
      }

      // Read file content for dangerous calls
      const isCodeFile = /\.(ts|js|tsx|jsx)$/.test(file);
      if (isCodeFile) {
        try {
          const content = fs.readFileSync(file, 'utf-8');

          // Strict block on direct code executions
          const dangerousKeywords = [
            'child_process',
            'spawn(',
            'exec(',
            'execSync(',
            'eval(',
            'new Function(',
            'process.exit',
            'process.kill'
          ];

          for (const kw of dangerousKeywords) {
            if (content.includes(kw)) {
              result.filesystemIssues.push(`REJECTED: Code file "${relative}" contains unauthorized execution command "${kw}"`);
            }
          }

          // Warning on general process/environment dumping
          if (content.includes('process.env') && !manifest.permissions.some(p => p.startsWith('secret:'))) {
            result.filesystemIssues.push(`WARNING: Code file "${relative}" references "process.env" without explicit secret declarations.`);
          }

        } catch (e: any) {
          result.filesystemIssues.push(`WARNING: Unable to read file content for analysis: "${relative}". Reason: ${e.message}`);
        }
      }
    }
  }

  /**
   * Pipeline 4: Network domain inspection inside codebase
   */
  private evaluateNetworkSafety(stagedPath: string, manifest: ExtensionManifest, result: SecurityScanResult): void {
    const files = this.getAllFilesRecursive(stagedPath);
    const declaredDomains = (manifest.permissions || [])
      .filter(p => p.startsWith('network:'))
      .map(p => p.substring(8).trim());

    const hasNetworkWildcard = declaredDomains.includes('*');

    for (const file of files) {
      const relative = path.relative(stagedPath, file);
      if (!/\.(ts|js|tsx|jsx)$/.test(file)) continue;

      try {
        const content = fs.readFileSync(file, 'utf-8');
        
        // Match http/https URLs or domains
        const urlRegex = /https?:\/\/([a-zA-Z0-9-._]+)/g;
        let match;
        while ((match = urlRegex.exec(content)) !== null) {
          const extractedDomain = match[1];

          // Check if domain is private IP or localhost
          if (extractedDomain === 'localhost' || extractedDomain === '127.0.0.1' || extractedDomain.includes('169.254')) {
            result.networkIssues.push(`REJECTED: Hardcoded loopback or cloud-metadata URL detected: "${match[0]}" in "${relative}"`);
            continue;
          }

          // If extension performs outbound fetch, ensure the domain is explicitly declared
          if (content.includes('fetch(') || content.includes('safeFetch(')) {
            const isAuthorized = hasNetworkWildcard || declaredDomains.some(d => extractedDomain === d || extractedDomain.endsWith('.' + d));
            if (!isAuthorized) {
              result.networkIssues.push(`REJECTED: Extension invokes fetch to undeclared outbound domain "${extractedDomain}" in file "${relative}"`);
            }
          }
        }
      } catch (err: any) {
        // Silent or warn
      }
    }
  }

  /**
   * Pipeline 5: Secret access pattern scanning
   */
  private evaluateSecretSafety(stagedPath: string, manifest: ExtensionManifest, result: SecurityScanResult): void {
    const files = this.getAllFilesRecursive(stagedPath);
    const declaredSecrets = (manifest.permissions || [])
      .filter(p => p.startsWith('secret:'))
      .map(p => p.substring(7).trim());

    const hasSecretsWildcard = declaredSecrets.includes('*');

    for (const file of files) {
      const relative = path.relative(stagedPath, file);
      if (!/\.(ts|js|tsx|jsx)$/.test(file)) continue;

      try {
        const content = fs.readFileSync(file, 'utf-8');
        
        // Scan for getSecret(..., 'SECRET_NAME') pattern
        const secretRegex = /getSecret\s*\(\s*[^,]+,\s*['"`]([a-zA-Z0-9_]+)['"`]\s*\)/g;
        let match;
        while ((match = secretRegex.exec(content)) !== null) {
          const secretName = match[1];
          const isApproved = hasSecretsWildcard || declaredSecrets.includes(secretName);

          if (!isApproved) {
            result.secretIssues.push(`REJECTED: Code file "${relative}" requests undeclared secret "${secretName}"`);
          }
        }

        // Check for general process.env accesses targeting known critical secrets not declared
        const envKeyRegex = /process\.env\.([a-zA-Z0-9_]+)/g;
        while ((match = envKeyRegex.exec(content)) !== null) {
          const envKey = match[1];
          if (['STRIPE_SECRET_KEY', 'DATABASE_URL', 'AWS_ACCESS_KEY_ID', 'GEMINI_API_KEY'].includes(envKey)) {
            const isApproved = hasSecretsWildcard || declaredSecrets.includes(envKey);
            if (!isApproved) {
              result.secretIssues.push(`REJECTED: Unauthorized direct access to highly sensitive environmental key "${envKey}" in file "${relative}"`);
            }
          }
        }
      } catch (err: any) {
        // Ignore read failures
      }
    }
  }

  /**
   * Pipeline 6: Dependency resolution and circularity safety
   */
  private evaluateDependencySafety(manifest: ExtensionManifest, result: SecurityScanResult): void {
    const deps = manifest.dependencies || {};
    const depNames = Object.keys(deps);

    // 1. Check for revoked packages
    for (const name of depNames) {
      if (PackageSecurityScanner.REVOKED_DEPENDENCIES.has(name)) {
        result.dependencyIssues.push(`REJECTED: Package depends on revoked or compromised dependency "${name}"`);
      }
    }

    // 2. Resolve dependency loop circularity
    try {
      this.checkCircularDependencies(manifest.id, deps);
    } catch (err: any) {
      result.dependencyIssues.push(`REJECTED: Dependency loop detected: ${err.message}`);
    }
  }

  /**
   * Pipeline 7: Sandbox Compatibility Checks
   */
  private evaluateSandboxCompatibility(manifest: ExtensionManifest, result: SecurityScanResult): void {
    const permissions = manifest.permissions || [];
    const hasWildcards = permissions.some(p => p.endsWith(':*') || p === '*');

    if (hasWildcards) {
      result.sandboxIssues.push('REJECTED: Wildcard permissions cannot be enforced safely by the ExtensionSandbox.');
    }

    // Verify capability sandbox integration
    const capabilities = permissions
      .filter(p => p.startsWith('capability:'))
      .map(p => p.substring(11).trim());

    for (const cap of capabilities) {
      if (cap === 'raw_execution' || cap === 'root') {
        result.sandboxIssues.push(`REJECTED: Capability "${cap}" is incompatible with ExtensionSandbox execution context rules.`);
      }
    }
  }

  /**
   * Helper to write audit records to persistent DB
   */
  private writeAuditRecord(result: SecurityScanResult): void {
    try {
      const db = getDB();
      if (!db.marketplaceInstallationHistory) {
        db.marketplaceInstallationHistory = [];
      }

      db.marketplaceInstallationHistory.push({
        id: `audit_sec_${result.packageId}_${Date.now()}`,
        packageId: result.packageId,
        version: result.version,
        eventType: 'SECURITY_SCAN',
        status: result.status,
        timestamp: result.scannedAt,
        details: result.overallReason,
        metadata: {
          manifestDecision: result.manifestDecision,
          permissionDecisions: result.permissionDecisions,
          filesystemIssues: result.filesystemIssues,
          networkIssues: result.networkIssues,
          secretIssues: result.secretIssues,
          dependencyIssues: result.dependencyIssues,
          sandboxIssues: result.sandboxIssues
        }
      });

      saveDB(db);
    } catch (e) {
      // In-memory or fallback
      console.warn('[PackageSecurityScanner] Failed to write security scan database audit log.', e);
    }
  }

  /**
   * Recursive utility to fetch all files inside a staged folder
   */
  private getAllFilesRecursive(dir: string): string[] {
    let results: string[] = [];
    const list = fs.readdirSync(dir);

    for (const file of list) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);

      if (stat && stat.isDirectory()) {
        results = results.concat(this.getAllFilesRecursive(fullPath));
      } else {
        results.push(fullPath);
      }
    }
    return results;
  }

  /**
   * Helper to resolve circular dependencies using depth-first search
   */
  private checkCircularDependencies(rootId: string, dependencies: Record<string, string>): void {
    const visited = new Set<string>();
    const stack = new Set<string>();

    const dfs = (nodeId: string, deps: Record<string, string>) => {
      visited.add(nodeId);
      stack.add(nodeId);

      for (const depId of Object.keys(deps)) {
        if (!visited.has(depId)) {
          // Resolve mock sub-dependencies if any exist in the database catalog
          let subDeps: Record<string, string> = {};
          try {
            const db = getDB();
            const catalog = db.marketplaceCatalog || [];
            const entry = catalog.find((c: any) => c.packageId === depId);
            if (entry && entry.manifest && entry.manifest.dependencies) {
              subDeps = entry.manifest.dependencies;
            }
          } catch {
            // Safe fallback
          }

          dfs(depId, subDeps);
        } else if (stack.has(depId)) {
          throw new Error(`Circular dependency chain detected: ${rootId} -> ... -> ${nodeId} -> ${depId}`);
        }
      }

      stack.delete(nodeId);
    };

    dfs(rootId, dependencies);
  }
}
