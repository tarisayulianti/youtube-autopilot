import { CEOExecutiveDecision } from './executive-db.js';

export interface InitiativePriority {
  title: string;
  category: string;
  revenueImpact: number; // 0-100
  growthImpact: number; // 0-100
  executionCost: number; // 0-100
  strategicValue: number; // 0-100
  riskLevel: string;
  confidence: number;
  status: 'TOP_PRIORITY' | 'DEFERRED' | 'CANCELLED';
}

export function rankActiveInitiatives(): InitiativePriority[] {
  return [
    {
      title: 'Expand AI Workflow & B2B SaaS Video Production',
      category: 'CONTENT',
      revenueImpact: 95,
      growthImpact: 92,
      executionCost: 40,
      strategicValue: 98,
      riskLevel: 'LOW',
      confidence: 96,
      status: 'TOP_PRIORITY'
    },
    {
      title: 'Provision Parallel GPU Rendering Worker',
      category: 'RESOURCE',
      revenueImpact: 85,
      growthImpact: 88,
      executionCost: 35,
      strategicValue: 90,
      riskLevel: 'LOW',
      confidence: 94,
      status: 'TOP_PRIORITY'
    },
    {
      title: 'Automated YouTube Shorts Funnel Repurposing',
      category: 'FORMAT',
      revenueImpact: 78,
      growthImpact: 85,
      executionCost: 20,
      strategicValue: 88,
      riskLevel: 'LOW',
      confidence: 92,
      status: 'TOP_PRIORITY'
    },
    {
      title: 'Casual Gaming Walkthrough Expansion',
      category: 'CONTENT',
      revenueImpact: 15,
      growthImpact: 20,
      executionCost: 50,
      strategicValue: 10,
      riskLevel: 'HIGH',
      confidence: 98,
      status: 'CANCELLED'
    },
    {
      title: 'Multi-Language Audio Track Dubbing Phase 2',
      category: 'FORMAT',
      revenueImpact: 60,
      growthImpact: 70,
      executionCost: 65,
      strategicValue: 75,
      riskLevel: 'MEDIUM',
      confidence: 82,
      status: 'DEFERRED'
    }
  ];
}
