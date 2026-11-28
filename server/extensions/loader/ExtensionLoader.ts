import * as fs from 'fs';
import * as path from 'path';
import { IExtension, ExtensionManifest, ExtensionLifecycleState } from '../types';
import { ExtensionManifestValidator } from '../sdk/ExtensionManifest';
import { ServiceRegistry } from '../registry/ServiceRegistry';
import { HookRegistry } from '../registry/HookRegistry';
import { EventBridge } from '../events/EventBridge';

export class ExtensionLoader {
  private static instance: ExtensionLoader;
  private currentEAOSVersion: string = '2.0.0';
  private loadedExtensions: Map<string, IExtension> = new Map();
  private constructors: Map<string, new (manifest: ExtensionManifest) => IExtension> = new Map();

  private constructor() {}

  public static getInstance(): ExtensionLoader {
    if (!ExtensionLoader.instance) {
      ExtensionLoader.instance = new ExtensionLoader();
    }
    return ExtensionLoader.instance;
  }

  /**
   * Registers a plugin's class constructor in memory. 
   * Extremely useful for static/bundled or embedded extensions.
   */
  public registerConstructor(extensionId: string, ctor: new (manifest: ExtensionManifest) => IExtension): void {
    this.constructors.set(extensionId, ctor);
  }

  /**
   * Loads an extension programmatically from a manifest object and constructor.
   */
  public async loadProgrammaticExtension(rawManifest: any, ctor?: new (manifest: ExtensionManifest) => IExtension): Promise<IExtension> {
    const manifest = ExtensionManifestValidator.validate(rawManifest);

    // Validate EAOS Compatibility
    if (!ExtensionManifestValidator.isCompatibleWith(manifest, this.currentEAOSVersion)) {
      throw new Error(`Extension "${manifest.id}" is incompatible with current EAOS version ${this.currentEAOSVersion}. Requires at least ${manifest.minimumEAOSVersion}`);
    }

    // Check for duplicate loaded ID
    if (this.loadedExtensions.has(manifest.id)) {
      throw new Error(`Extension "${manifest.id}" is already loaded`);
    }

    // Resolve constructor
    const resolvedCtor = ctor || this.constructors.get(manifest.id);
    if (!resolvedCtor) {
      throw new Error(`No class constructor found for programmatic extension "${manifest.id}"`);
    }

    // Instantiate and install
    const instance = new resolvedCtor(manifest);
    await instance.install();
    
    this.loadedExtensions.set(manifest.id, instance);
    return instance;
  }

  /**
   * Simulates/Executes filesystem discovery of extensions.
   * Scans a target folder, validates each found manifest.json, 
   * resolves dependencies, and instantiates valid plugins.
   */
  public async discoverAndLoadExtensions(extensionsDir: string): Promise<IExtension[]> {
    const loaded: IExtension[] = [];

    if (!fs.existsSync(extensionsDir)) {
      return loaded;
    }

    const items = fs.readdirSync(extensionsDir);
    const manifestsToLoad: ExtensionManifest[] = [];

    for (const item of items) {
      const dirPath = path.join(extensionsDir, item);
      if (!fs.statSync(dirPath).isDirectory()) continue;

      const manifestPath = path.join(dirPath, 'manifest.json');
      if (!fs.existsSync(manifestPath)) continue;

      try {
        const rawContent = fs.readFileSync(manifestPath, 'utf-8');
        const rawManifest = JSON.parse(rawContent);
        const manifest = ExtensionManifestValidator.validate(rawManifest);
        manifestsToLoad.push(manifest);
      } catch (err: any) {
        console.error(`[ExtensionLoader] Failed to read manifest in "${dirPath}":`, err.message);
      }
    }

    // Resolve dependency topology before instantiating
    const sortedManifests = this.resolveDependencyOrder(manifestsToLoad);

    for (const manifest of sortedManifests) {
      try {
        const ctor = this.constructors.get(manifest.id);
        if (!ctor) {
          throw new Error(`Constructor not registered for discovered extension "${manifest.id}"`);
        }

        const instance = new ctor(manifest);
        await instance.install();
        this.loadedExtensions.set(manifest.id, instance);
        loaded.push(instance);
      } catch (err: any) {
        console.error(`[ExtensionLoader] Failed to load discovered extension "${manifest.id}":`, err.message);
      }
    }

    return loaded;
  }

  /**
   * Sorts the manifest list based on dependency graph topology.
   * Rejects loading if circular dependencies or missing requirements are found.
   */
  public resolveDependencyOrder(manifests: ExtensionManifest[]): ExtensionManifest[] {
    const visited: Record<string, 'visiting' | 'visited'> = {};
    const sorted: ExtensionManifest[] = [];
    const manifestMap = new Map<string, ExtensionManifest>(manifests.map(m => [m.id, m]));

    const visit = (id: string) => {
      if (visited[id] === 'visiting') {
        throw new Error(`Circular dependency detected involving extension "${id}"`);
      }
      if (visited[id] === 'visited') return;

      visited[id] = 'visiting';

      const manifest = manifestMap.get(id);
      if (manifest) {
        const deps = Object.keys(manifest.dependencies);
        for (const depId of deps) {
          // Verify dependency is in the manifest list or already loaded
          if (!manifestMap.has(depId) && !this.loadedExtensions.has(depId)) {
            throw new Error(`Missing dependency: Extension "${id}" requires "${depId}" which is not found`);
          }
          // If it's in the list to be loaded, visit it
          if (manifestMap.has(depId)) {
            visit(depId);
          }
        }
      }

      visited[id] = 'visited';
      if (manifest) sorted.push(manifest);
    };

    for (const m of manifests) {
      if (!visited[m.id]) {
        visit(m.id);
      }
    }

    return sorted;
  }

  /**
   * Unloads and destroys a loaded extension.
   */
  public async unloadExtension(extensionId: string): Promise<boolean> {
    const instance = this.loadedExtensions.get(extensionId);
    if (!instance) return false;

    // Gracefully shutdown
    await instance.shutdown();
    await instance.uninstall();

    // Clean registries
    ServiceRegistry.getInstance().unregisterAll(extensionId);
    HookRegistry.getInstance().unregisterAll(extensionId);

    this.loadedExtensions.delete(extensionId);
    return true;
  }

  public getLoadedExtensions(): IExtension[] {
    return Array.from(this.loadedExtensions.values());
  }

  public getExtension(id: string): IExtension | null {
    return this.loadedExtensions.get(id) || null;
  }

  public clear(): void {
    this.loadedExtensions.clear();
    this.constructors.clear();
  }
}
