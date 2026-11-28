/**
 * @file brain-context.ts
 * @description Manages retrieval and modifications of the Global Company Context structure.
 */

import { brainDb, GlobalCompanyContext } from "./brain-db";

export class BrainContextService {
  public static getContext(): GlobalCompanyContext {
    return brainDb.globalContext;
  }

  public static updateContext(updates: Partial<GlobalCompanyContext>) {
    brainDb.globalContext = {
      ...brainDb.globalContext,
      ...updates,
    };
  }
}
