import { capitalAuthorityDB } from '../capital-authority/capital-authority-db.js';

export interface EconomicProposal {
  id: string;
  title: string;
  source: string;
  revenuePotentialUsd: number;
  cpmTarget: number;
  requestedCapitalUsd: number;
  status: 'PENDING_COUNCIL' | 'COUNCIL_APPROVED' | 'DOCTRINE_ALIGNED' | 'POLICY_COMPLIANT' | 'PORTFOLIO_ADMITTED' | 'EXECUTED' | 'REJECTED';
  lifecycleStage: string;
  createdAt: string;
}

// Memory-backed list of economic proposals for the bridge workflow
const economicProposals: EconomicProposal[] = [
  {
    id: "ep-001",
    title: "Dynamic High-CPM Ad Inventory Expansion Strategy",
    source: "revenue-ingestion-engine",
    revenuePotentialUsd: 18500,
    cpmTarget: 14.50,
    requestedCapitalUsd: 5000,
    status: "EXECUTED",
    lifecycleStage: "Memory Integration Approved & Recorded",
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString()
  },
  {
    id: "ep-002",
    title: "Audience Sponsorship Retaining Micro-Budget",
    source: "revenue-ingestion-engine",
    revenuePotentialUsd: 9100,
    cpmTarget: 18.20,
    requestedCapitalUsd: 2500,
    status: "PORTFOLIO_ADMITTED",
    lifecycleStage: "Admitted into Active Strategic Weight Matrix",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString()
  },
  {
    id: "ep-003",
    title: "AI SEO Content Grounding Injection Run C",
    source: "youtube-seo-ai",
    revenuePotentialUsd: 14300,
    cpmTarget: 15.10,
    requestedCapitalUsd: 4000,
    status: "COUNCIL_APPROVED",
    lifecycleStage: "Strategic Executive Council Consensus Acquired",
    createdAt: new Date(Date.now() - 1 * 3600000).toISOString()
  },
  {
    id: "ep-004",
    title: "Sponsor Conversion Optimality Pilot Project",
    source: "revenue-ingestion-engine",
    revenuePotentialUsd: 22000,
    cpmTarget: 21.00,
    requestedCapitalUsd: 6500,
    status: "PENDING_COUNCIL",
    lifecycleStage: "Submitted to Ingestion Ingress Nodes",
    createdAt: new Date().toISOString()
  }
];

export function getEconomicProposals(): EconomicProposal[] {
  return economicProposals;
}

export function createEconomicProposal(data: Partial<EconomicProposal>): EconomicProposal {
  const newProp: EconomicProposal = {
    id: `ep-00${economicProposals.length + 1}`,
    title: data.title || "Untitled Revenue Optimization Proposal",
    source: data.source || "revenue-ingestion-engine",
    revenuePotentialUsd: data.revenuePotentialUsd || 5000,
    cpmTarget: data.cpmTarget || 12.00,
    requestedCapitalUsd: data.requestedCapitalUsd || 1500,
    status: "PENDING_COUNCIL",
    lifecycleStage: "Submitted to Ingestion Ingress Nodes [Initial Gate]",
    createdAt: new Date().toISOString()
  };
  economicProposals.unshift(newProp);
  return newProp;
}

export function advanceProposalStage(id: string): EconomicProposal | undefined {
  const prop = economicProposals.find(p => p.id === id);
  if (!prop) return undefined;

  switch (prop.status) {
    case 'PENDING_COUNCIL':
      prop.status = 'COUNCIL_APPROVED';
      prop.lifecycleStage = "Consensus Board Audit Review Complete";
      break;
    case 'COUNCIL_APPROVED':
      prop.status = 'DOCTRINE_ALIGNED';
      prop.lifecycleStage = "Validated Against Category S Doctrine Matrix";
      break;
    case 'DOCTRINE_ALIGNED':
      prop.status = 'POLICY_COMPLIANT';
      prop.lifecycleStage = "Safety Policy Compliant (Risk Vector Pass)";
      break;
    case 'POLICY_COMPLIANT':
      prop.status = 'PORTFOLIO_ADMITTED';
      prop.lifecycleStage = "Granted Sub-Portfolio Admission Authority";
      break;
    case 'PORTFOLIO_ADMITTED':
      prop.status = 'EXECUTED';
      prop.lifecycleStage = "Executed into Active Memory Storage Chronicles";
      break;
    default:
      break;
  }
  return prop;
}
