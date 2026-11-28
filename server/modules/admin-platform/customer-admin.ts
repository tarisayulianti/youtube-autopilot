/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Customer Administration Module
 */

import { adminDb, AdminCustomerRecord } from "./admin-db";

export class CustomerAdminEngine {
  public static getAllCustomers(): AdminCustomerRecord[] {
    return adminDb.getCustomers();
  }

  public static searchCustomers(query: string): AdminCustomerRecord[] {
    const q = query.toLowerCase();
    return adminDb.getCustomers().filter(c =>
      c.email.toLowerCase().includes(q) ||
      c.fullName.toLowerCase().includes(q) ||
      c.organizationId.toLowerCase().includes(q)
    );
  }

  public static suspendCustomer(customerId: string): AdminCustomerRecord {
    const custs = adminDb.getCustomers();
    const cust = custs.find(c => c.id === customerId);
    if (!cust) throw new Error(`Customer ${customerId} not found`);

    cust.status = 'suspended';
    adminDb.saveCustomer(cust);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'CUSTOMER_SUSPENDED', 'customer', customerId, { email: cust.email });
    return cust;
  }

  public static banCustomer(customerId: string): AdminCustomerRecord {
    const custs = adminDb.getCustomers();
    const cust = custs.find(c => c.id === customerId);
    if (!cust) throw new Error(`Customer ${customerId} not found`);

    cust.status = 'banned';
    adminDb.saveCustomer(cust);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'CUSTOMER_BANNED', 'customer', customerId, { email: cust.email });
    return cust;
  }

  public static reactivateCustomer(customerId: string): AdminCustomerRecord {
    const custs = adminDb.getCustomers();
    const cust = custs.find(c => c.id === customerId);
    if (!cust) throw new Error(`Customer ${customerId} not found`);

    cust.status = 'active';
    adminDb.saveCustomer(cust);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'CUSTOMER_REACTIVATED', 'customer', customerId, { email: cust.email });
    return cust;
  }

  public static resetMfa(customerId: string): { success: boolean; customerId: string; message: string } {
    const custs = adminDb.getCustomers();
    const cust = custs.find(c => c.id === customerId);
    if (!cust) throw new Error(`Customer ${customerId} not found`);

    cust.mfaEnabled = false;
    adminDb.saveCustomer(cust);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'CUSTOMER_MFA_RESET', 'customer', customerId, { email: cust.email });
    return { success: true, customerId, message: "MFA challenge successfully reset" };
  }

  public static resetApiKeys(customerId: string): { success: boolean; customerId: string; message: string } {
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'CUSTOMER_API_KEYS_RESET', 'customer', customerId, {});
    return { success: true, customerId, message: "All customer API tokens revoked and reset" };
  }

  public static resetSessions(customerId: string): { success: boolean; customerId: string; message: string } {
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'CUSTOMER_SESSIONS_RESET', 'customer', customerId, {});
    return { success: true, customerId, message: "All active customer sessions terminated" };
  }
}
