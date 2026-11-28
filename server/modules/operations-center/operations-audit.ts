/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Immutable Operations Center Configuration Auditing
 */

import { operationsDb, GlobalOpsAudit } from './operations-db';

export class OperationsAudit {
  public logAudit(actor: string, action: string, details: string): GlobalOpsAudit {
    return operationsDb.logOpsAudit(actor, action, details);
  }

  public getAudits(): GlobalOpsAudit[] {
    return operationsDb.getOpsAudits();
  }
}

export const operationsAudit = new OperationsAudit();
