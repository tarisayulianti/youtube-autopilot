/**
 * @file compliance-framework-manager.ts
 * @description Compliance Framework Manager for EAOS v2.
 * Supports framework mappings for ISO 27001, SOC2, NIST, GDPR, and HIPAA (future-ready).
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on compliance framework controls, status tracking, and compliance evidence mapping.
 */

export type ComplianceFrameworkCode = 'ISO_27001' | 'SOC2' | 'NIST' | 'GDPR' | 'HIPAA';

export interface FrameworkControl {
  controlId: string;
  framework: ComplianceFrameworkCode;
  title: string;
  status: 'COMPLIANT' | 'PARTIAL' | 'NON_COMPLIANT';
  automatedCheck: boolean;
}

export class ComplianceFrameworkManager {
  private static instance: ComplianceFrameworkManager;
  private controls: Map<string, FrameworkControl> = new Map();

  private constructor() {
    this.seedDefaultControls();
  }

  public static getInstance(): ComplianceFrameworkManager {
    if (!ComplianceFrameworkManager.instance) {
      ComplianceFrameworkManager.instance = new ComplianceFrameworkManager();
    }
    return ComplianceFrameworkManager.instance;
  }

  private seedDefaultControls(): void {
    const defaults: FrameworkControl[] = [
      { controlId: 'ISO-27001-A.9.1.1', framework: 'ISO_27001', title: 'Access Control Policy', status: 'COMPLIANT', automatedCheck: true },
      { controlId: 'SOC2-CC6.1', framework: 'SOC2', title: 'Logical Access Security', status: 'COMPLIANT', automatedCheck: true },
      { controlId: 'NIST-AC-2', framework: 'NIST', title: 'Account Management', status: 'COMPLIANT', automatedCheck: true },
      { controlId: 'GDPR-ART-32', framework: 'GDPR', title: 'Security of Processing', status: 'COMPLIANT', automatedCheck: true },
      { controlId: 'HIPAA-164.312', framework: 'HIPAA', title: 'Technical Safeguards', status: 'COMPLIANT', automatedCheck: true }
    ];

    for (const ctrl of defaults) {
      this.controls.set(ctrl.controlId, ctrl);
    }
  }

  public listControls(framework?: ComplianceFrameworkCode): FrameworkControl[] {
    const all = Array.from(this.controls.values());
    return framework ? all.filter(c => c.framework === framework) : all;
  }
}
