export interface HookRegistration {
  id: string;
  extensionId: string;
  hookName: string;
  timing: 'before' | 'after' | 'around';
  callback: Function;
}

export class HookRegistry {
  private static instance: HookRegistry;
  private hooks: Map<string, HookRegistration[]> = new Map();

  private constructor() {}

  public static getInstance(): HookRegistry {
    if (!HookRegistry.instance) {
      HookRegistry.instance = new HookRegistry();
    }
    return HookRegistry.instance;
  }

  public register(
    extensionId: string,
    hookName: string,
    timing: 'before' | 'after' | 'around',
    callback: Function
  ): string {
    if (!hookName) throw new Error('Hook name is required');
    if (!callback) throw new Error('Hook callback is required');

    const id = `${extensionId}:${hookName}:${timing}:${Math.random().toString(36).substr(2, 9)}`;
    const reg: HookRegistration = {
      id,
      extensionId,
      hookName,
      timing,
      callback
    };

    const list = this.hooks.get(hookName) || [];
    list.push(reg);
    this.hooks.set(hookName, list);

    return id;
  }

  public unregister(id: string): boolean {
    for (const [hookName, list] of this.hooks.entries()) {
      const filtered = list.filter(h => h.id !== id);
      if (filtered.length !== list.length) {
        if (filtered.length === 0) {
          this.hooks.delete(hookName);
        } else {
          this.hooks.set(hookName, filtered);
        }
        return true;
      }
    }
    return false;
  }

  public unregisterAll(extensionId: string): void {
    for (const [hookName, list] of this.hooks.entries()) {
      const filtered = list.filter(h => h.extensionId !== extensionId);
      if (filtered.length === 0) {
        this.hooks.delete(hookName);
      } else {
        this.hooks.set(hookName, filtered);
      }
    }
  }

  /**
   * Executes hooks with failure isolation.
   */
  public async executeBefore(hookName: string, context: any): Promise<void> {
    const list = this.hooks.get(hookName) || [];
    const beforeHooks = list.filter(h => h.timing === 'before');

    for (const hook of beforeHooks) {
      try {
        await Promise.resolve(hook.callback(context));
      } catch (err) {
        console.error(`[HookRegistry] Error in "before" hook "${hookName}" from extension "${hook.extensionId}":`, err);
      }
    }
  }

  public async executeAfter(hookName: string, context: any): Promise<void> {
    const list = this.hooks.get(hookName) || [];
    const afterHooks = list.filter(h => h.timing === 'after');

    for (const hook of afterHooks) {
      try {
        await Promise.resolve(hook.callback(context));
      } catch (err) {
        console.error(`[HookRegistry] Error in "after" hook "${hookName}" from extension "${hook.extensionId}":`, err);
      }
    }
  }

  public async executeAround<T>(hookName: string, context: any, targetFn: () => Promise<T>): Promise<T> {
    const list = this.hooks.get(hookName) || [];
    const aroundHooks = list.filter(h => h.timing === 'around');

    if (aroundHooks.length === 0) {
      return await targetFn();
    }

    // Chain hooks together. The last hook in list executes first, wrapping around targetFn.
    let currentExecution = targetFn;

    for (const hook of aroundHooks) {
      const nextFn = currentExecution;
      currentExecution = async () => {
        try {
          return await Promise.resolve(hook.callback(context, nextFn));
        } catch (err) {
          console.error(`[HookRegistry] Error in "around" hook "${hookName}" from extension "${hook.extensionId}":`, err);
          return await nextFn(); // fallback to continue chain if hook fails
        }
      };
    }

    return await currentExecution();
  }

  public clear(): void {
    this.hooks.clear();
  }
}
