/**
 * @file payroll-manager.ts
 * @description Enterprise Payroll Manager for EAOS v2.
 * Administers employee compensation, base salaries, bonuses, allowances, tax deductions, benefits, and net salary disbursements.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on payroll cycles, tax withholdings, net pay calculations, and payroll disbursements.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  period: string; // e.g., '2026-07'
  baseSalary: number;
  bonus: number;
  allowances: number;
  taxDeduction: number;
  insuranceDeduction: number;
  netSalary: number;
  status: 'DRAFT' | 'APPROVED' | 'DISBURSED';
  processedAt?: Date;
}

export class PayrollManager {
  private static instance: PayrollManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private payrollRecords: Map<string, PayrollRecord> = new Map();

  private constructor() {
    this.seedDefaultPayroll();
  }

  public static getInstance(): PayrollManager {
    if (!PayrollManager.instance) {
      PayrollManager.instance = new PayrollManager();
    }
    return PayrollManager.instance;
  }

  private seedDefaultPayroll(): void {
    this.payrollRecords.set('pay-emp-101-2026-07', {
      id: 'pay-emp-101-2026-07',
      employeeId: 'emp-101',
      employeeName: 'Dr. Sarah Connor',
      period: '2026-07',
      baseSalary: 18000,
      bonus: 2500,
      allowances: 800,
      taxDeduction: 4200,
      insuranceDeduction: 600,
      netSalary: 16500,
      status: 'DISBURSED',
      processedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    });
  }

  /**
   * Generates payroll calculation for an employee.
   */
  public async generatePayroll(
    employeeId: string,
    employeeName: string,
    period: string,
    baseSalary: number,
    bonus = 0,
    allowances = 0,
    taxRatePct = 20.0,
    insuranceFlat = 500
  ): Promise<PayrollRecord> {
    const grossSalary = baseSalary + bonus + allowances;
    const taxDeduction = (grossSalary * taxRatePct) / 100;
    const insuranceDeduction = insuranceFlat;
    const netSalary = grossSalary - taxDeduction - insuranceDeduction;

    const record: PayrollRecord = {
      id: `pay-${employeeId}-${period}`,
      employeeId,
      employeeName,
      period,
      baseSalary,
      bonus,
      allowances,
      taxDeduction,
      insuranceDeduction,
      netSalary,
      status: 'DRAFT'
    };

    this.payrollRecords.set(record.id, record);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.payroll.generated',
        source: 'payroll-manager',
        payload: { payrollId: record.id, employeeId, period, netSalary }
      })
    );

    return record;
  }

  public getPayroll(id: string): PayrollRecord | null {
    return this.payrollRecords.get(id) || null;
  }

  public listPayrolls(): PayrollRecord[] {
    return Array.from(this.payrollRecords.values());
  }
}
