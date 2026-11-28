export interface GovernanceNodeRelation {
  nodeId: string;
  sourceComponent: string;
  targetComponent: string;
  authorizationRequired: boolean;
  overrideAllowed: boolean;
  integrityRule: string;
}

export const OPTIMIZATION_GOVERNANCE_RELATIONS: GovernanceNodeRelation[] = [
  {
    nodeId: 'rel-scanner-memory',
    sourceComponent: '30A Optimization Candidate Scanner',
    targetComponent: 'Executive Memory Layer',
    authorizationRequired: false,
    overrideAllowed: false,
    integrityRule: 'Read-only access; can only observe historical proposal yield data.'
  },
  {
    nodeId: 'rel-optimizer-council',
    sourceComponent: '30C Governance Safe Optimizer',
    targetComponent: 'Board Executive Council',
    authorizationRequired: true,
    overrideAllowed: false,
    integrityRule: 'All proposed Tier B modifications must be queued as formally structured voter agendas.'
  },
  {
    nodeId: 'rel-weights-policy',
    sourceComponent: '30F Adaptive Weight Engine',
    targetComponent: 'Strategic Policy Guardrails',
    authorizationRequired: true,
    overrideAllowed: false,
    integrityRule: 'Weights can only oscillate inside limits defined strictly by the parent Policy rules.'
  },
  {
    nodeId: 'rel-watchdog-execution',
    sourceComponent: '30H Optimization Watchdog',
    targetComponent: 'Command Execution Engine',
    authorizationRequired: false,
    overrideAllowed: true, // Emergency lockout override is permitted!
    integrityRule: 'Can force real-time execution lockouts and parameter freezing of any autonomous engine.'
  }
];

export function auditGovernanceNodeRelations(): { 
  totalNodes: number; 
  secureNodes: number; 
  hasDanglingOverrides: boolean; 
  relations: GovernanceNodeRelation[];
} {
  const totalNodes = OPTIMIZATION_GOVERNANCE_RELATIONS.length;
  // A node is secure if overrides are disallowed OR if allowed, it is an emergency shutdown watchdog.
  const secureNodes = OPTIMIZATION_GOVERNANCE_RELATIONS.filter(node => {
    if (!node.overrideAllowed) return true;
    if (node.sourceComponent.includes('Watchdog')) return true;
    return false;
  }).length;

  return {
    totalNodes,
    secureNodes,
    hasDanglingOverrides: secureNodes !== totalNodes,
    relations: OPTIMIZATION_GOVERNANCE_RELATIONS
  };
}
