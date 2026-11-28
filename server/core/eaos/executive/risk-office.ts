/**
 * @file risk-office.ts
 * @description Enterprise Risk Engine for EAOS v2.
 * Calculates risk index, evaluates operational and technical vulnerabilities, and compiles risk mitigation roadmaps.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Strictly focuses on risk evaluation, scoring mechanisms, and mitigation planners.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface RiskVector {
  category: 'OPERATIONAL' | 'TECHNICAL' | 'BUSINESS' | 'FINANCIAL' | 'COMPLIANCE';
  impactScore: number; // 1 to 10
  probabilityScore: number; // 1 to 10
  details: string;
}

export interface RiskReport {
  id: string;
  overallRiskScore: number; // Cumulative calculated score between 0 and 100
  vectors: RiskVector[];
  mitigationPlan: string[];
  status: 'STABLE' | 'ELEVATED' | 'CRITICAL';
  createdAt: Date;
}

export class RiskOffice {
  private static instance: RiskOffice;
  private eventDispatcher = EventDispatcher.getInstance();
  private historicalReports: Map<string, RiskReport> = new Map();
  private currentVectors: RiskVector[] = [];

  private constructor() {
    this.seedDefaultVectors();
  }

  public static getInstance(): RiskOffice {
    if (!RiskOffice.instance) {
      RiskOffice.instance = new RiskOffice();
    }
    return RiskOffice.instance;
  }

  private seedDefaultVectors(): void {
    this.currentVectors = [
      { category: 'OPERATIONAL', impactScore: 4, probabilityScore: 2, details: 'Dynamic memory leaks on edge task processing workers.' },
      { category: 'TECHNICAL', impactScore: 5, probabilityScore: 3, details: 'Dependency version discrepancies in uncompiled remote scripts.' },
      { category: 'FINANCIAL', impactScore: 3, probabilityScore: 1, details: 'Budget overruns on heavy server-side AI model invocation calls.' }
    ];
  }

  /**
   * Appends a new potential risk vector to the active tracking directory.
   */
  public addRiskVector(vector: RiskVector): void {
    this.currentVectors.push(vector);
  }

  /**
   * Evaluates all tracked risk vectors and generates a formal risk report and mitigation steps.
   */
  public async generateRiskReport(): Promise<RiskReport> {
    const reportId = `risk-rep-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`;
    
    // Formula: Sum(impact * prob) divided by max possible risk * 100
    let totalRiskPower = 0;
    for (const v of this.currentVectors) {
      totalRiskPower += v.impactScore * v.probabilityScore;
    }
    
    const maxPossiblePower = this.currentVectors.length * 100 || 100;
    const overallRiskScore = Math.round((totalRiskPower / maxPossiblePower) * 100);

    let status: RiskReport['status'] = 'STABLE';
    if (overallRiskScore > 70) status = 'CRITICAL';
    else if (overallRiskScore > 40) status = 'ELEVATED';

    const mitigationPlan: string[] = [];
    for (const v of this.currentVectors) {
      if (v.category === 'TECHNICAL' && v.impactScore > 4) {
        mitigationPlan.push(`Remediation technical task: Standardize compile validations via tsc and strict lint pipelines.`);
      }
      if (v.category === 'OPERATIONAL' && v.impactScore > 4) {
        mitigationPlan.push('Remediation operational task: Enable HighAvailabilityManager circuit breakers and garbage collections.');
      }
      if (v.category === 'FINANCIAL' && v.impactScore > 2) {
        mitigationPlan.push('Remediation financial task: Establish hard caps on high-cost AI execution route boundaries.');
      }
    }

    if (mitigationPlan.length === 0) {
      mitigationPlan.push('Maintain active monitoring and routine software baseline checks.');
    }

    const report: RiskReport = {
      id: reportId,
      overallRiskScore,
      vectors: [...this.currentVectors],
      mitigationPlan,
      status,
      createdAt: new Date()
    };

    this.historicalReports.set(reportId, report);

    // Emit event if risk is elevated or critical
    if (status !== 'STABLE') {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'executive.risk.detected',
          source: 'risk-office',
          payload: { reportId, riskScore: overallRiskScore, status, issuesCount: this.currentVectors.length }
        })
      );
    } else {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'executive.risk.mitigated',
          source: 'risk-office',
          payload: { reportId, riskScore: overallRiskScore, status }
        })
      );
    }

    return report;
  }

  /**
   * Clears or resolves a tracked risk category.
   */
  public async resolveRiskCategory(category: RiskVector['category']): Promise<void> {
    const priorCount = this.currentVectors.length;
    this.currentVectors = this.currentVectors.filter(v => v.category !== category);

    if (this.currentVectors.length < priorCount) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'executive.risk.mitigated',
          source: 'risk-office',
          payload: { action: 'RESOLVED_CATEGORY', category }
        })
      );
    }
  }

  public getActiveVectors(): RiskVector[] {
    return [...this.currentVectors];
  }

  public getReport(id: string): RiskReport | null {
    return this.historicalReports.get(id) || null;
  }

  public listAllReports(): RiskReport[] {
    return Array.from(this.historicalReports.values());
  }
}
