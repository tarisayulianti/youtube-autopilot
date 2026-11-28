export enum ExtensionLifecycleState {
  UNINSTALLED = 'UNINSTALLED',
  INSTALLED = 'INSTALLED',
  CONFIGURED = 'CONFIGURED',
  ENABLED = 'ENABLED',
  DISABLED = 'DISABLED',
  ERROR = 'ERROR'
}

export interface ExtensionManifest {
  id: string;
  name: string;
  version: string;
  vendor: string;
  description: string;
  entry: string;
  permissions: string[];
  events: string[];
  healthChecks: string[];
  dependencies: Record<string, string>;
  compatibility: string;
  minimumEAOSVersion: string;
}

export interface ExtensionPermission {
  networkDomains?: string[];
  secrets?: string[];
  filesystemAccess?: string[];
  events?: string[];
  capabilities?: string[];
}

export interface ExtensionHealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  lastChecked: string;
  details?: string;
  error?: string;
}

export interface ExtensionConfiguration {
  [key: string]: any;
}

export interface ExtensionEvent {
  type: string;
  source: string;
  timestamp: string;
  payload: any;
}

export interface IExtensionLogger {
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, error?: any, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

export interface IExtensionContext {
  manifest: ExtensionManifest;
  logger: IExtensionLogger;
  config: ExtensionConfiguration;
  permissions: ExtensionPermission;
  emit(event: ExtensionEvent): void;
  reportHealth(status: ExtensionHealthStatus): void;
  getService<T = any>(serviceName: string): T | null;
  registerService(serviceName: string, service: any): void;
  registerHook(hookName: string, timing: 'before' | 'after' | 'around', callback: Function): void;
}

export interface IExtension {
  manifest: ExtensionManifest;
  context: IExtensionContext | null;
  state: ExtensionLifecycleState;
  
  install(): Promise<void>;
  uninstall(): Promise<void>;
  configure(config: ExtensionConfiguration): Promise<void>;
  enable(): Promise<void>;
  disable(): Promise<void>;
  reload(): Promise<void>;
  shutdown(): Promise<void>;
  getStatus(): ExtensionLifecycleState;
  getHealth(): Promise<ExtensionHealthStatus>;
}
