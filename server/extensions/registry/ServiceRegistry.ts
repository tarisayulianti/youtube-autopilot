export class ServiceRegistry {
  private static instance: ServiceRegistry;
  private services: Map<string, { service: any; ownerExtensionId: string }> = new Map();

  private constructor() {}

  public static getInstance(): ServiceRegistry {
    if (!ServiceRegistry.instance) {
      ServiceRegistry.instance = new ServiceRegistry();
    }
    return ServiceRegistry.instance;
  }

  public register(extensionId: string, name: string, service: any): void {
    if (!name || typeof name !== 'string') {
      throw new Error('Service name must be a valid non-empty string');
    }
    if (!service) {
      throw new Error('Service implementation must be provided');
    }

    const key = `${extensionId}:${name}`;
    if (this.services.has(key)) {
      throw new Error(`Service "${name}" already registered by extension "${extensionId}"`);
    }

    this.services.set(key, { service, ownerExtensionId: extensionId });
  }

  public resolve<T = any>(extensionId: string, name: string): T | null {
    const key = `${extensionId}:${name}`;
    const record = this.services.get(key);
    return record ? (record.service as T) : null;
  }

  public resolveAny<T = any>(name: string): T | null {
    for (const [key, value] of this.services.entries()) {
      if (key.endsWith(`:${name}`)) {
        return value.service as T;
      }
    }
    return null;
  }

  public unregister(extensionId: string, name: string): void {
    const key = `${extensionId}:${name}`;
    this.services.delete(key);
  }

  public unregisterAll(extensionId: string): void {
    for (const key of this.services.keys()) {
      if (key.startsWith(`${extensionId}:`)) {
        this.services.delete(key);
      }
    }
  }

  public clear(): void {
    this.services.clear();
  }
}
